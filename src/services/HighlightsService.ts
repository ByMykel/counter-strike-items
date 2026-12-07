import { defineCategory, type FilterSpec } from "./category"

export const HIGHLIGHT_FILTERS: FilterSpec[] = [
    { prop: "tournament_event", name: "Tournament", from: "fromProperty" },
    { prop: "tournament_player", name: "Player", from: "fromProperty" },
    { prop: "map", name: "Map", from: "fromProperty" },
    { prop: "stage", name: "Stage", from: "fromProperty" },
    { prop: "team0", name: "Team 0", from: "fromProperty" },
    { prop: "team1", name: "Team 1", from: "fromProperty" }
]

export default defineCategory({
    file: "highlights",
    filters: HIGHLIGHT_FILTERS
})
