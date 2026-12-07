import { defineCategory, yesNo } from "./category"

export default defineCategory({
    file: "collectibles",
    filters: [
        { prop: "rarity", name: "Rarity", from: "fromNestedSingleProperty" },
        {
            prop: "type",
            name: "Type",
            from: "fromProperty",
            extra: [{ id: "null", name: "Other" }]
        },
        yesNo("genuine", "Genuine")
    ]
})
