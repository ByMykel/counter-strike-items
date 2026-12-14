import { fetchApiFile } from "./api"
import type { CSItem, SpecialNote } from "../types"

export interface TriviaStory extends SpecialNote {
    items: CSItem[]
}

export const getTrivia = () => fetchApiFile<TriviaStory[]>("trivia")
