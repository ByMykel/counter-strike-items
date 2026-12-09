import { defineCategory, yesNo } from "./category"
import type { CSItem } from "../types"

// Knives and gloves: the "rare special items" of a case.
const RARE_CATEGORIES = [
    "sfui_invpanel_filter_melee",
    "sfui_invpanel_filter_gloves"
]

const VANILLA_PREFIX = "skin-vanilla-"

function normalizeVanillaWeapon(item: CSItem): CSItem["weapon"] {
    const weapon = item.weapon
    if (!weapon || !item.id.startsWith(VANILLA_PREFIX)) return weapon
    return { ...weapon, id: item.id.slice(VANILLA_PREFIX.length) }
}

function vanillaFirst(items: CSItem[]): CSItem[] {
    const vanillaByWeapon = new Map<string, CSItem>()
    for (const item of items) {
        if (item.id.startsWith(VANILLA_PREFIX) && item.weapon?.id) {
            vanillaByWeapon.set(item.weapon.id, item)
        }
    }

    const result: CSItem[] = []
    for (const item of items) {
        if (item.id.startsWith(VANILLA_PREFIX) && item.weapon?.id) {
            if (!vanillaByWeapon.has(item.weapon.id)) continue
        }
        const vanilla = item.weapon?.id && vanillaByWeapon.get(item.weapon.id)
        if (vanilla) {
            result.push(vanilla)
            vanillaByWeapon.delete(item.weapon!.id)
        }
        if (item !== vanilla) result.push(item)
    }
    return result
}

// One entry per skin (grouped skins.json). Wear / StatTrak / Souvenir
// variants are shown in the detail view instead of as separate cards.
export default defineCategory({
    file: "skins",
    transform: (items) =>
        vanillaFirst(
            items.map((item) => ({
                ...item,
                weapon: normalizeVanillaWeapon(item),
                rare: RARE_CATEGORIES.includes(item.category?.id ?? "")
            }))
        ),
    filters: [
        { prop: "crates", name: "Crates", from: "fromNestedProperty" },
        {
            prop: "collections",
            name: "Collections",
            from: "fromNestedProperty"
        },
        { prop: "rarity", name: "Rarity", from: "fromNestedSingleProperty" },
        { prop: "pattern", name: "Pattern", from: "fromNestedSingleProperty" },
        { prop: "weapon", name: "Weapon", from: "fromNestedSingleProperty" },
        { prop: "wears", name: "Wear", from: "fromNestedProperty" },
        {
            prop: "category",
            name: "Category",
            from: "fromNestedSingleProperty"
        },
        { prop: "paint_index", name: "Paint index", from: "fromProperty" },
        yesNo("souvenir", "Souvenir"),
        { prop: "phase", name: "Phase", from: "fromProperty" },
        yesNo("stattrak", "StatTrak™"),
        { prop: "team", name: "Team", from: "fromNestedSingleProperty" },
        yesNo("legacy_model", "Legacy model")
    ]
})
