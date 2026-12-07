import { defineCategory, type FilterSpec } from "./category"

// Shared with sticker slabs (same item shape)
export const STICKER_FILTERS: FilterSpec[] = [
    { prop: "rarity", name: "Rarity", from: "fromNestedSingleProperty" },
    { prop: "crates", name: "Crate", from: "fromNestedProperty" },
    { prop: "collections", name: "Collections", from: "fromNestedProperty" },
    { prop: "type", name: "Type", from: "fromProperty" },
    { prop: "effect", name: "Effect", from: "fromProperty" },
    {
        prop: "tournament",
        name: "Tournament",
        from: "fromNestedSingleProperty"
    },
    { prop: "team", name: "Team", from: "fromNestedSingleProperty" },
    { prop: "player", name: "Player", from: "fromNestedSingleProperty" }
]

export default defineCategory({ file: "stickers", filters: STICKER_FILTERS })
