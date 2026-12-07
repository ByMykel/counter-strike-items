import { defineCategory } from "./category"

export default defineCategory({
    file: "keychains",
    filters: [
        { prop: "rarity", name: "Rarity", from: "fromNestedSingleProperty" },
        { prop: "collections", name: "Collections", from: "fromNestedProperty" }
    ]
})
