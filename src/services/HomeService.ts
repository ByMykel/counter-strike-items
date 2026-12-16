import { filterItems, shuffleArrayWithSeed } from "../utils/index"
import { getOrBuild } from "../utils/processedCache"
import { fetchApiFile } from "./api"
import { YES_NO } from "./category"
import type { CSItem, Filter, ListQuery, ListResult } from "../types"

// Search page: every item (all.json), with image-domain and marketable filters for debug.
async function build() {
    const all = await fetchApiFile<Record<string, CSItem>>("all")

    const items = Object.values(all).map((item): CSItem => ({
        ...item,
        image_domain: imageDomain(item.image),
        marketable: Boolean(item.market_hash_name)
    }))
    const domains = [
        ...new Set(items.map((item) => String(item.image_domain)))
    ].sort()
    const filters: Filter[] = [
        {
            prop: "image_domain",
            name: "Image domain",
            type: "multi-select",
            options: domains.map((domain) => ({ id: domain, name: domain }))
        },
        {
            prop: "marketable",
            name: "Marketable",
            type: "multi-select",
            options: YES_NO
        }
    ]
    return { items, filters }
}

function imageDomain(image?: string): string {
    if (!image) return "unknown"
    try {
        return new URL(image).hostname
    } catch {
        return image.match(/https?:\/\/([^/]+)/)?.[1] ?? "unknown"
    }
}

async function query({ search, filters }: ListQuery): Promise<ListResult> {
    const built = await getOrBuild("home", build)
    if (search || Object.keys(filters).length) {
        return {
            items: filterItems(built.items, search, filters),
            filters: built.filters
        }
    }
    // Nothing typed yet: a daily shuffle. Copy first — the shuffle mutates
    // and built.items is the shared cached array.
    const today = new Date().toISOString().slice(0, 10)
    return {
        items: shuffleArrayWithSeed([...built.items], today),
        filters: built.filters
    }
}

export default { query }
