/**
 * Steam economy images accept a size suffix (`…/economy/image/<hash>/62fx62f`)
 * and return a scaled-down copy. Only those URLs are resized; CDN icon PNGs
 * and GitHub fallbacks are returned unchanged.
 */
const ECONOMY_IMAGE = /\/economy\/image\/[^/?#]+$/

export function steamImage(url: string | undefined, size: number): string {
    if (!url) return ""
    return ECONOMY_IMAGE.test(url) ? `${url}/${size}fx${size}f` : url
}
