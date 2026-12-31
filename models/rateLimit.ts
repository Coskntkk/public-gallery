import { Schema, model, models } from 'mongoose';
import type { Model } from 'mongoose';

export type RateLimitDoc = {
    /** Hashed client address plus time window. Never the address itself. */
    key: string;
    count: number;
    expiresAt: Date;
};

const rateLimitSchema = new Schema<RateLimitDoc>({
    key: { type: String, required: true, unique: true },
    count: { type: Number, default: 0 },
    // MongoDB deletes the document once this moment has passed.
    expiresAt: { type: Date, required: true, expires: 0 },
});

const RateLimit: Model<RateLimitDoc> = models.RateLimit || model<RateLimitDoc>('RateLimit', rateLimitSchema);

export default RateLimit;
