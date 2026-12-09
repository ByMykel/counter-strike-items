export function isSvg(url: string | undefined): boolean {
    return /\.svg(?:[?#]|$)/i.test(url ?? "")
}
