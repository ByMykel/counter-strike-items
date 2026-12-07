import { defineCategory, yesNo } from "./category"

export default defineCategory({
    file: "keys",
    filters: [
        { prop: "crates", name: "Crate", from: "fromNestedProperty" },
        yesNo("marketable", "Marketable")
    ]
})
