import { getManifestId } from "./manifestId"

/*
 * One download per API file per session. The same file is often wanted by
 * two places at once (e.g. skins.json by the Skins list and the item
 * lookup), so the promise is shared and the multi-MB JSON is parsed once.
 * Results are shared references: treat them as read-only.
 */
const cache = new Map<string, Promise<unknown>>()

export function cachedGet<T = unknown>(url: string): Promise<T> {
    let request = cache.get(url)
    if (!request) {
        // version param busts the browser cache when data/images change
        const version = getManifestId()
        request = fetch(version ? `${url}?v=${version}` : url).then((res) => {
            if (!res.ok)
                throw new Error(`${res.status} ${res.statusText}: ${url}`)
            return res.json()
        })
        // Failed requests can be retried
        request.catch(() => cache.delete(url))
        cache.set(url, request)
    }
    return request as Promise<T>
}

export function clearApiCache() {
    cache.clear()
}
