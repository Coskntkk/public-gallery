// Browser-side: saves a drawing as a PNG file without involving the server.
import { pngFileName } from './filename';

/**
 * Draws the pixels at about `width` pixels wide (every artwork pixel becomes a
 * whole number of screen pixels, so edges stay sharp) and hands the file to the
 * browser's download. Resolves false when the browser could not make the picture.
 */
export async function downloadPng(colors: string[], size: number, name: string, width = 1024): Promise<boolean> {
    const scale = Math.max(1, Math.round(width / size));
    const canvas = document.createElement('canvas');
    canvas.width = size * scale;
    canvas.height = size * scale;
    const context = canvas.getContext('2d');
    if (!context) return false;
    colors.forEach((color, index) => {
        context.fillStyle = color;
        context.fillRect((index % size) * scale, Math.floor(index / size) * scale, scale, scale);
    });
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!blob) return false;

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = pngFileName(name);
    document.body.appendChild(link);
    link.click();
    link.remove();
    // Give the browser a moment to start the download before the address goes away.
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    return true;
}
