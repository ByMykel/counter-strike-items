import { defineCategory } from "./category"

export default defineCategory({
    file: "agents",
    filters: [
        { prop: "rarity", name: "Rarity", from: "fromNestedSingleProperty" },
        { prop: "team", name: "Team", from: "fromNestedSingleProperty" }
    ]
})
