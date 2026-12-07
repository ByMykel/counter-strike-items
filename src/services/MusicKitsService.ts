import { defineCategory, yesNo } from "./category"

export default defineCategory({
    file: "music_kits",
    filters: [yesNo("exclusive", "Exclusive")]
})
