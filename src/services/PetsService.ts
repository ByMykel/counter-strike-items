import { defineCategory } from "./category"

export default defineCategory({
    file: "pets",
    filters: [{ prop: "breed", name: "Breed", from: "fromProperty" }]
})
