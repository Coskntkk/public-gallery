import { createHash } from 'node:crypto';
import connectMongo from './db';
import RateLimit from '../models/rateLimit';

const WINDOW_MS = 10 * 60 * 1000;
const MAX_POSTS_PER_WINDOW = 10;

function clientAddress(request: Request): string {
    const forwarded = request.headers.get('x-forwarded-for');
    return forwarded?.split(',')[0]?.trim() || request.headers.get('x-real-ip') || 'unknown';
}

/**
 * Counts one post for the caller and says whether it is still within the limit
 * (10 posts per 10 minutes per address). Only a salted hash of the address is
 * stored, and MongoDB deletes it when the window ends.
 */
export async function allowPost(request: Request): Promise<boolean> {
    await connectMongo();
    const now = Date.now();
    const window = Math.floor(now / WINDOW_MS);
    const salt = process.env.RATE_LIMIT_SALT || process.env.MONGO_URI || '';
    const key = createHash('sha256').update(`${salt}:${clientAddress(request)}:${window}`).digest('hex');
    const update = {
        $inc: { count: 1 },
        $setOnInsert: { expiresAt: new Date((window + 1) * WINDOW_MS) },
    };
    const options = { upsert: true, returnDocument: 'after' } as const;

    let entry;
    try {
        entry = await RateLimit.findOneAndUpdate({ key }, update, options).lean();
    } catch (error) {
        // Two first posts in the same instant can both try to insert; the second one retries as an update.
        if ((error as { code?: number }).code !== 11000) throw error;
        entry = await RateLimit.findOneAndUpdate({ key }, update, options).lean();
    }
    return (entry?.count ?? 1) <= MAX_POSTS_PER_WINDOW;
}
