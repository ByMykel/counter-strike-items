/** Selected values per filter prop, e.g. `{ weapon: ["weapon_ak47"] }`. */
export type FilterValues = Record<string, string[]>

export interface FilterOption {
    id: string | null
    name: string
}

export interface Filter {
    prop: string
    name: string
    type: "multi-select"
    options: FilterOption[]
}

export interface ListQuery {
    search: string
    filters: FilterValues
}

export interface ListResult {
    items: CSItem[]
    filters: Filter[]
}

export type QueryFunction = (query: ListQuery) => Promise<ListResult>

/** `{ id, name }` reference to another entity (weapon, team, crate, …). */
export interface Ref {
    id: string
    name: string
}

/** Reference that also has an image (crate, collection, skin, …). */
export interface ImageRef extends Ref {
    image: string
}

export interface Rarity extends Ref {
    color: string
}

export interface RelatedItem extends ImageRef {
    rarity?: Rarity
}

/**
 * A CS item from the CSGO-API. The API returns many item shapes (skins,
 * stickers, agents, crates, …); the fields the UI reads are typed here.
 * Anything else stays `unknown` and must be narrowed before use — the
 * generic filter code reads arbitrary props by name.
 */
export interface CSItem {
    id: string
    name: string
    description?: string | null
    image?: string
    market_hash_name?: string | null
    rarity?: Rarity | null
    souvenir?: boolean
    stattrak?: boolean
    genuine?: boolean
    phase?: string | null
    type?: string | null
    // Skins
    weapon?: Ref | null
    category?: Ref | null
    pattern?: Ref | null
    wears?: Ref[]
    wear?: Ref
    min_float?: number | null
    max_float?: number | null
    paint_index?: string | number | null
    legacy_model?: boolean
    style?: Style | null
    team?: Ref | null
    // Containers / relations
    crates?: ImageRef[]
    collections?: ImageRef[]
    contains?: RelatedItem[]
    contains_rare?: RelatedItem[]
    special_notes?: SpecialNote[]
    // Stickers / collectibles / pets
    tournament?: Ref | null
    breed?: string | null
    first_sale_date?: string | null
    def_index?: string | number | null
    original?: { item_name?: string; image_inventory?: string } | null
    // Tools (Chicken Feed)
    levels?: { level: number; image: string }[]
    // Highlight / video items
    video?: string
    thumbnail?: string
    [key: string]: unknown
}

export interface SpecialNote {
    text: string
    source: string
}

export interface Style extends Ref {
    url?: string
}

/** What the detail view renders, built from a CSItem. */
export interface ItemDetail {
    id: string
    name: string
    description: string
    crates?: ImageRef[]
    collections?: ImageRef[]
    contains?: RelatedItem[]
    containsRare?: RelatedItem[]
    specialNotes?: SpecialNote[]
    wears?: Ref[]
    skin_stattrak?: boolean
    skin_souvenir?: boolean
    skin_genuine?: boolean
    image: string
    market_hash_name: string
    // Name to search marketplaces with when there is no exact listing name
    // (a skin as a whole, not one wear).
    market_search?: string
    variants?: ImageRef[]
    style?: Style | null
    related_collectibles?: ImageRef[]
    image_inventory: string
}
