import { Schema, model, models } from 'mongoose';
import type { Model } from 'mongoose';

export type ArtifactDoc = {
    name: string;
    createdAt: Date;
    author: string;
    description: string;
    /** Pixels per side. Missing on works that have not been migrated yet. */
    size?: number;
    /** Pixel data, see lib/pixels.ts. Missing on works that have not been migrated yet. */
    pixels?: string;
    /** Legacy: Imgur screenshot of the drawing. Empty on works created after the remaster. */
    url?: string;
};

const artifactSchema = new Schema<ArtifactDoc>({
    name: { type: String },
    createdAt: { type: Date, default: Date.now },
    author: { type: String },
    description: { type: String },
    size: { type: Number },
    pixels: { type: String },
    url: { type: String },
});

const Artifact: Model<ArtifactDoc> = models.Artifact || model<ArtifactDoc>('Artifact', artifactSchema);

export default Artifact;
