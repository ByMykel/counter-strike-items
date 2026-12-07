import { cachedGet } from "../utils/apiCache"
import { filterItems, shuffleArrayWithSeed } from "../utils/index"
import { getOrBuild, BuiltCategory } from "../utils/processedCache"
import { CSItem } from "../types"

async function build(): Promise<BuiltCategory> {
    const rawData = await cachedGet<Record<string, CSItem>>(
        `https://raw.githubusercontent.com/ByMykel/CSGO-API/main/public/api/en/all.json`
    )

    const items = Object.values(rawData).map((item): CSItem => {
        let imageDomain = "unknown"
        if (item.image) {
            try {
                const url = new URL(item.image)
                imageDomain = url.hostname
            } catch {
                // If URL parsing fails, try to extract domain from string
                const match = item.image.match(/https?:\/\/([^\/]+)/)
                if (match) {
                    imageDomain = match[1]
                }
            }
        }
        return {
            ...item,
            image_domain: imageDomain
        }
    })

    // Get unique domains from all items
    const uniqueDomains = Array.from(
        new Set(
            items
                .map((item) => item.image_domain)
                .filter((domain): domain is string => Boolean(domain))
        )
    ).sort()

    return {
        items,
        filters: [
            {
                prop: "image_domain",
                name: "Image domain",
                type: "multi-select",
                options: uniqueDomains.map((domain) => ({
                    id: domain,
                    name: domain
                }))
            }
        ]
    }
}

export default class HomeService {
    async query({
        search,
        filters
    }: {
        search: string
        filters: { [prop: string]: string[] }
    }) {
        const built = await getOrBuild("home", build)

        let filteredItems
        if (Object.keys(filters).length > 0) {
            filteredItems = filterItems(built.items, search, filters)
        } else if (search) {
            filteredItems = filterItems(built.items, search)
        } else {
            // Copy before shuffling — shuffleArrayWithSeed mutates in place and
            // built.items is the shared cached array.
            filteredItems = shuffleArrayWithSeed(
                [...built.items],
                new Date().toISOString().slice(0, 10)
            )
        }

        return {
            items: filteredItems,
            filters: built.filters
        }
    }
}
