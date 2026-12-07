import { defineCategory } from "./category"

export default defineCategory({
    file: "graffiti",
    filters: [
        { prop: "rarity", name: "Rarity", from: "fromNestedSingleProperty" },
        { prop: "crates", name: "Crate", from: "fromNestedProperty" }
    ]
})
