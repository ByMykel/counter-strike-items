import { defineCategory, yesNo } from "./category"

// Knives and gloves: the "rare special items" of a case.
const RARE_CATEGORIES = [
    "sfui_invpanel_filter_melee",
    "sfui_invpanel_filter_gloves"
]

// One entry per skin (grouped skins.json). Wear / StatTrak / Souvenir
// variants are shown in the detail view instead of as separate cards.
export default defineCategory({
    file: "skins",
    transform: (items) =>
        items.map((item) => ({
            ...item,
            rare: RARE_CATEGORIES.includes(item.category?.id ?? "")
        })),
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
