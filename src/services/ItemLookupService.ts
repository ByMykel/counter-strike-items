import { apiUrl, fetchApiFile } from "./api"
import { CSItem, ItemDetail } from "../types"

/*
 * Detail lookup without all.json: an item id's prefix says which (much
 * smaller) API file it lives in, e.g. "crate-4017" → crates.json.
 *
 * Skins come from the grouped skins.json. Wear / StatTrak / Souvenir / Genuine
 * variants are addressed as "<skin id>_<wear index>[_st|_so|_ge]" (the same
 * ids skins_not_grouped.json uses) and are derived here instead of loaded.
 */

const FILE_BY_PREFIX: Record<string, string> = {
    skin: "skins",
    sticker: "stickers",
    sticker_slab: "sticker_slabs",
    keychain: "keychains",
    patch: "patches",
    graffiti: "graffiti",
    crate: "crates",
    collection: "collections",
    key: "keys",
    agent: "agents",
    music_kit: "music_kits",
    collectible: "collectibles",
    pet: "pets",
    tool: "tools",
    highlight: "highlights",
    base_weapon: "base_weapons"
}

// Raw API file an item id comes from (used by debug mode).
export function apiFileUrl(id: string): string | null {
    const file = FILE_BY_PREFIX[id.split("-")[0]]
    return file ? apiUrl(file) : null
}

const indexes = new Map<string, Promise<Map<string, CSItem>>>()

export function clearLookupCache() {
    indexes.clear()
}

function loadIndex(file: string): Promise<Map<string, CSItem>> {
    let index = indexes.get(file)
    if (!index) {
        index = fetchApiFile<CSItem[]>(file).then(
            (list) => new Map(list.map((item) => [item.id, item]))
        )
        index.catch(() => indexes.delete(file))
        indexes.set(file, index)
    }
    return index
}

interface ItemLookup {
    selected: ItemDetail
    raw: CSItem
}

export async function lookupItem(id: string): Promise<ItemLookup | null> {
    const prefix = id.split("-")[0]
    const file = FILE_BY_PREFIX[prefix]
    if (!file) return null

    const index = await loadIndex(file)

    if (prefix === "skin") return lookupSkin(id, index)

    const item = index.get(id)
    if (!item) return null

    const related_collectibles =
        prefix === "collectible"
            ? relatedCollectibles(item, index).map((x) => ({
                  id: x.id,
                  name: x.name,
                  image: x.image ?? ""
              }))
            : []

    return {
        raw: item,
        selected: toDetail(item, {
            variants: variantsOf(item, prefix, index),
            related_collectibles
        })
    }
}

const VARIANT_LABELS = {
    st: "StatTrak™",
    so: "Souvenir",
    ge: "Genuine"
} as const

function lookupSkin(id: string, index: Map<string, CSItem>): ItemLookup | null {
    let skin = index.get(id)
    let wearIndex: number | null = null
    let type: "" | keyof typeof VARIANT_LABELS = ""

    if (!skin) {
        // Variant id from an old link, e.g. "skin-xxx_2_st"
        const match = id.match(/^(.*?)(?:_(\d+))?(?:_(st|so|ge))?$/)
        if (!match) return null
        skin = index.get(match[1])
        if (!skin) return null
        wearIndex = match[2] != null ? Number(match[2]) : null
        type = (match[3] as keyof typeof VARIANT_LABELS | undefined) ?? ""
    }

    const wear = wearIndex != null ? skin.wears?.[wearIndex] : undefined
    if (wearIndex != null && !wear) return null

    // "★ StatTrak™ Karambit | Fade (Factory New)"
    const star = skin.name.startsWith("★ ")
    const baseName = star ? skin.name.slice(2) : skin.name
    const label = type ? `${VARIANT_LABELS[type]} ` : ""
    const name = `${star ? "★ " : ""}${label}${baseName}${wear ? ` (${wear.name})` : ""}`

    const variantId =
        wearIndex != null
            ? `${skin.id}_${wearIndex}${type ? `_${type}` : ""}`
            : `${skin.id}${type ? `_${type}` : ""}`

    const raw: CSItem = {
        ...skin,
        wear,
        stattrak: type === "st",
        souvenir: type === "so",
        genuine: type === "ge"
    }

    return {
        raw,
        selected: {
            ...toDetail(skin, {}),
            id: variantId,
            name,
            // A skin as a whole has no single listing; search by its name.
            market_hash_name:
                type !== "ge" && (wear || !skin.wears?.length) ? name : "",
            market_search: type === "ge" ? "" : skin.name,
            skin_stattrak: !!skin.stattrak,
            skin_souvenir: !!skin.souvenir,
            skin_genuine: !!skin.genuine,
            wears: skin.wears ?? []
        }
    }
}

function toDetail(item: CSItem, extra: Partial<ItemDetail>): ItemDetail {
    return {
        id: item.id,
        name: item.name,
        description: (item.description ?? " ")
            .split("\\n")
            .join("")
            .split('\\"')
            .join('"'),
        crates: item.crates ?? [],
        collections: item.collections ?? [],
        contains: item.contains ?? [],
        containsRare: item.contains_rare ?? [],
        specialNotes: item.special_notes ?? [],
        wears: [],
        image: item.image ?? "",
        skin_stattrak: false,
        skin_souvenir: false,
        skin_genuine: false,
        market_hash_name: item.market_hash_name ?? "",
        variants: [],
        related_collectibles: [],
        style: item.style ?? null,
        image_inventory: item.original?.image_inventory ?? "",
        ...extra
    }
}

// Graffiti colours and pet styles are separate items of the same thing.
function variantsOf(item: CSItem, prefix: string, index: Map<string, CSItem>) {
    let list: CSItem[] = []
    if (prefix === "graffiti" && item.id.includes("_")) {
        const base = `${item.id.split("_")[0]}_`
        list = [...index.values()].filter((x) => x.id.startsWith(base))
    }
    if (prefix === "pet" && item.breed) {
        list = [...index.values()].filter((x) => x.breed === item.breed)
    }
    return list.map((x) => ({ id: x.id, name: x.name, image: x.image ?? "" }))
}

// Coins / trophies / medals that belong to the same tournament, operation,
// level or season.
const COLLECTIBLE_GROUPS: Record<string, string> = {
    "Tournament Finalist Trophy": "#CSGO_CollectibleCoin_",
    "Old Pick'Em Trophy": "#CSGO_CollectibleCoin_",
    "Fantasy Trophy": "#CSGO_CollectibleCoin_",
    "Operation Coin": "#CSGO_Collectible_",
    "Service Medal": "#CSGO_Collectible_",
    "Pick'Em Coin": "#CSGO_TournamentJournal_",
    "Premier Season Coin": "#CSGO_Collectible_"
}

function collectibleGroupKey(item: CSItem): string | null {
    const prefix = item.type ? COLLECTIBLE_GROUPS[item.type] : undefined
    if (!prefix) return null
    const key = item.original?.item_name?.split(prefix)?.[1]?.split("_")?.[0]
    return key ? `${item.type}:${key}` : null
}

function relatedCollectibles(item: CSItem, index: Map<string, CSItem>) {
    const key = collectibleGroupKey(item)
    if (!key) return []
    return [...index.values()].filter((x) => collectibleGroupKey(x) === key)
}
