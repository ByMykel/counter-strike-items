import { filterItems, generateOptionsBatch, type OptionConfig } from "../utils"
import { getOrBuild } from "../utils/processedCache"
import { fetchApiFile } from "./api"
import type {
    CSItem,
    Filter,
    FilterOption,
    ListQuery,
    ListResult
} from "../types"

/**
 * How one filter gets its options:
 * - `from`: collected from the items (`OptionConfig["type"]`), optionally
 *   followed by `extra` options;
 * - `options`: a fixed list (e.g. yes/no).
 */
export type FilterSpec = { prop: string; name: string } & (
    | { from: OptionConfig["type"]; extra?: FilterOption[]; options?: never }
    | { options: FilterOption[]; from?: never; extra?: never }
)

export const YES_NO: FilterOption[] = [
    { id: "true", name: "Yes" },
    { id: "false", name: "No" }
]

export const yesNo = (prop: string, name: string): FilterSpec => ({
    prop,
    name,
    options: YES_NO
})

export interface CategoryConfig {
    /** Cache key; defaults to `file`. */
    key?: string
    /** API file name without `.json`, e.g. "stickers". */
    file: string
    filters: FilterSpec[]
    /** Post-process the raw API list once (add derived fields, …). */
    transform?: (items: CSItem[]) => CSItem[]
}

export interface Category {
    query: (query: ListQuery) => Promise<ListResult>
    /** Every item of the category, unfiltered. */
    catalog: () => Promise<CSItem[]>
}

function buildFilters(items: CSItem[], specs: FilterSpec[]): Filter[] {
    const dynamic = specs.filter((spec) => spec.from)
    const generated = generateOptionsBatch(
        items,
        dynamic.map((spec) => ({ type: spec.from!, property: spec.prop }))
    )
    return specs.map((spec) => ({
        prop: spec.prop,
        name: spec.name,
        type: "multi-select",
        options: spec.options ?? [
            ...generated[dynamic.indexOf(spec)],
            ...(spec.extra ?? [])
        ]
    }))
}

/**
 * A list page's data source: fetches the API file once, builds its filter
 * options once (memoized for the session) and filters/searches in memory.
 */
export function defineCategory(config: CategoryConfig): Category {
    const key = config.key ?? config.file

    const built = () =>
        getOrBuild(key, async () => {
            const raw = await fetchApiFile<CSItem[]>(config.file)
            const items = config.transform ? config.transform(raw) : raw
            return { items, filters: buildFilters(items, config.filters) }
        })

    return {
        async query({ search, filters }) {
            const { items, filters: options } = await built()
            return {
                items: filterItems(items, search, filters),
                filters: options
            }
        },
        async catalog() {
            return (await built()).items
        }
    }
}
