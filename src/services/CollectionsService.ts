import { defineCategory } from "./category"

export default defineCategory({
    file: "collections",
    filters: [
        { prop: "crates", name: "Crate", from: "fromNestedProperty" },
        { prop: "contains", name: "Contains", from: "fromNestedProperty" }
    ]
})
