import { defineCategory } from "./category"

export default defineCategory({
    file: "crates",
    filters: [
        { prop: "contains", name: "Contains", from: "fromNestedProperty" },
        {
            prop: "contains_rare",
            name: "Contains special",
            from: "fromNestedProperty"
        },
        { prop: "type", name: "Type", from: "fromProperty" }
    ]
})
