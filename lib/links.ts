/** Address of a gallery page, leaving out whatever is at its default. */
export function galleryHref(page: number, keyword = ''): string {
    const query = new URLSearchParams();
    if (keyword) query.set('q', keyword);
    if (page > 1) query.set('page', String(page));
    const text = query.toString();
    return text ? `/gallery?${text}` : '/gallery';
}
