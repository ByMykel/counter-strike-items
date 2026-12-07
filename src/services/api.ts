import { cachedGet } from "../utils/apiCache"

/** CSGO-API (English) — every list and lookup reads from here. */
export const API_BASE =
    "https://raw.githubusercontent.com/ByMykel/CSGO-API/main/public/api/en"

export const apiUrl = (file: string) => `${API_BASE}/${file}.json`

/** Fetch one API file (cached, read-only result). */
export const fetchApiFile = <T>(file: string) => cachedGet<T>(apiUrl(file))
