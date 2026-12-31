import mongoose from 'mongoose';

// One connection per server instance, reused across requests and hot reloads.
const cache = globalThis as unknown as { __mongoose?: Promise<typeof mongoose> };

export default function connectMongo(): Promise<typeof mongoose> {
    const uri = process.env.MONGO_URI;
    if (!uri) throw new Error('MONGO_URI is not set');
    if (!cache.__mongoose) {
        cache.__mongoose = mongoose.connect(uri).catch((error) => {
            cache.__mongoose = undefined;
            throw error;
        });
    }
    return cache.__mongoose;
}
