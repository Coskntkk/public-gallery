/** A safe file name for an artwork's picture: "Şeftali" -> "seftali.png". */
export function pngFileName(name: string): string {
    const base = name
        .replace(/ı/g, 'i') // the one Turkish letter that has no accent to strip
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-zA-Z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .toLowerCase()
        .slice(0, 60);
    return `${base || 'pixel-art'}.png`;
}
