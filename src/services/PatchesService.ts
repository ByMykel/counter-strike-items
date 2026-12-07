import { defineCategory } from "./category"

export default defineCategory({
    file: "patches",
    filters: [
        { prop: "rarity", name: "Rarity", from: "fromNestedSingleProperty" }
    ]
})
