import type { CSItem } from "../types"

/*
 * Register of game updates and the items each one added, prepared by
 * scripts/add-update.mjs into public/updates/ (small files, so the home page
 * doesn't need the big API files):
 *   index.json         every update, newest first
 *   <manifest>.json    one update's items
 */

export interface UpdateSummary {
    manifest: string
    date: string
    notes: { title: string; url: string } | null
    counts: { type: string; label: string; count: number }[]
}

export interface UpdateGroup {
    type: string
    label: string
    items: CSItem[]
}

export interface GameUpdate extends Omit<UpdateSummary, "counts"> {
    groups: UpdateGroup[]
}

// The script strips this shared prefix to keep the files small
const STEAM_IMAGE = "https://community.akamai.steamstatic.com/economy/image/"

const base = `${import.meta.env.BASE_URL}updates/`
const requests = new Map<string, Promise<unknown>>()

function load<T>(file: string): Promise<T> {
    let request = requests.get(file)
    if (!request) {
        request = fetch(base + file).then((res) => {
            if (!res.ok) throw new Error(`${res.status} ${file}`)
            return res.json()
        })
        request.catch(() => requests.delete(file))
        requests.set(file, request)
    }
    return request as Promise<T>
}

export const getUpdateIndex = () => load<UpdateSummary[]>("index.json")

export async function getUpdate(manifest: string): Promise<GameUpdate> {
    const update = await load<GameUpdate>(`${manifest}.json`)
    return {
        ...update,
        groups: update.groups.map((group) => ({
            ...group,
            items: group.items.map((item) => ({
                ...item,
                image:
                    item.image && !item.image.startsWith("http")
                        ? STEAM_IMAGE + item.image
                        : item.image
            }))
        }))
    }
}
