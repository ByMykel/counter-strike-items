// Builds the "latest updates" register the home page reads:
//   public/updates/index.json        every update: date, patch notes, counts
//   public/updates/<manifest>.json   the items one update added
//
// History starts Nov 2025, when CSGO-API began committing the generated
// files. Reads a local clone of CSGO-API (git is much faster than downloading every
// version of 18 MB files). CSGO-API commits each game update as one or more
// commits mentioning "manifest <id>"; this compares the API files from before
// the first of those commits with the last one and keeps the new items.
//
// npm run add-update                      new updates, and the newest one again
// npm run add-update -- --all             rebuild from the whole history
// npm run add-update -- --manifest <id>   (re)build one update
// npm run add-update -- --repo <path>     CSGO-API clone (default ../CSGO-API)
import fs from "node:fs"
import path from "node:path"
import { execFileSync } from "node:child_process"

const OUT_DIR = new URL("../public/updates/", import.meta.url)
// Shared prefix of most item images; the app adds it back (keeps files small)
const STEAM_IMAGE = "https://community.akamai.steamstatic.com/economy/image/"

// API file → label shown on the page, in display order. Sticker slabs are
// left out: every new sticker also gets a slab, so they would repeat.
const FILES = {
    crates: "Cases & capsules",
    skins: "Skins",
    stickers: "Stickers",
    keychains: "Charms",
    highlights: "Souvenir charms",
    music_kits: "Music kits",
    agents: "Agents",
    patches: "Patches",
    graffiti: "Graffiti",
    collectibles: "Collectibles",
    collections: "Collections",
    keys: "Keys",
    pets: "Pets"
}

const args = process.argv.slice(2)
const arg = (name) => {
    const i = args.indexOf(`--${name}`)
    return i >= 0 ? args[i + 1] : undefined
}
const repo = path.resolve(
    arg("repo") ?? process.env.CSGO_API_DIR ?? "../CSGO-API"
)

const git = (...gitArgs) =>
    execFileSync("git", ["-C", repo, ...gitArgs], {
        encoding: "utf8",
        maxBuffer: 1024 * 1024 * 1024,
        stdio: ["ignore", "pipe", "ignore"]
    })

const apiPath = (file) => `public/api/en/${file}.json`

function readAt(ref, file) {
    try {
        const data = JSON.parse(git("show", `${ref}:${apiPath(file)}`))
        return Array.isArray(data) ? data : Object.values(data)
    } catch {
        return []
    }
}

// Data commits on origin/main grouped by manifest id, oldest first
function manifests() {
    const log = git(
        "log",
        "--first-parent",
        "--format=%H%x09%P%x09%cI%x09%s",
        "origin/main"
    )
    const groups = new Map()
    for (const line of log.trim().split("\n").reverse()) {
        const [sha, parents, date, subject] = line.split("\t")
        const id = subject.match(/manifest (\d+)/)?.[1]
        if (!id) continue
        if (!groups.has(id))
            groups.set(id, {
                id,
                first: { sha, parent: parents.split(" ")[0], date },
                last: null
            })
        groups.get(id).last = { sha, date }
    }
    return [...groups.values()]
}

// Steam announcements, newest first, back to `since`
async function steamNews(since) {
    const items = []
    let end = Math.floor(Date.now() / 1000)
    for (let i = 0; i < 30; i++) {
        const url = `https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/?appid=730&count=100&maxlength=1&feeds=steam_community_announcements&enddate=${end}`
        const res = await fetch(url)
        if (!res.ok) break
        const page = (await res.json()).appnews?.newsitems ?? []
        if (!page.length) break
        items.push(...page)
        end = page[page.length - 1].date - 1
        if (end < since) break
    }
    return items
}

function patchNotes(news, date) {
    const at = new Date(date).getTime() / 1000
    const near = news
        .filter((n) => n.date <= at + 86400 && n.date >= at - 7 * 86400)
        .sort((a, b) => Math.abs(a.date - at) - Math.abs(b.date - at))[0]
    return near ? { title: near.title, url: near.url } : null
}

// ---------------------------------------------------------------------------

console.log(`Reading ${repo}`)
git("fetch", "--quiet", "origin")

fs.mkdirSync(OUT_DIR, { recursive: true })
const indexFile = new URL("index.json", OUT_DIR)
let index = fs.existsSync(indexFile)
    ? JSON.parse(fs.readFileSync(indexFile, "utf8"))
    : []

const all = manifests()
let todo
if (arg("manifest")) {
    todo = all.filter((m) => m.id === arg("manifest"))
    if (!todo.length) throw new Error(`Manifest ${arg("manifest")} not found`)
} else if (args.includes("--all")) {
    todo = all
    index = []
} else {
    const newest = index[0]?.date ?? ""
    // >= because an update can get more commits after it was registered
    todo = all.filter((m) => m.first.date.slice(0, 10) >= newest)
}
console.log(`${todo.length} update(s) to check`)

// Items as they are in the API today (current names and image URLs)
const today = {}
const current = (file) =>
    (today[file] ??= new Map(
        readAt("origin/main", file).map((item) => [item.id, item])
    ))

const news = todo.length
    ? await steamNews(new Date(todo[0].first.date).getTime() / 1000 - 8 * 86400)
    : []

for (const update of todo) {
    const from = update.first.parent
    const to = update.last.sha
    const changed = new Set(
        git("diff", "--name-only", from, to, "--", "public/api/en/")
            .trim()
            .split("\n")
    )

    const groups = []
    for (const [file, label] of Object.entries(FILES)) {
        if (!changed.has(apiPath(file))) continue
        const before = readAt(from, file)
        if (!before.length) continue // file didn't exist yet: everything would look new
        // New = id and name both unseen before. Some updates re-generate the
        // ids of existing items (e.g. knife finishes); the name check skips those.
        const knownIds = new Set(before.map((item) => item.id))
        const knownNames = new Set(before.map((item) => item.name))
        const items = readAt(to, file)
            .filter(
                (item) => !knownIds.has(item.id) && !knownNames.has(item.name)
            )
            .map((item) => current(file).get(item.id) ?? item)
            .map((item) => ({
                id: item.id,
                name: item.name,
                image: (item.image ?? "").replace(STEAM_IMAGE, ""),
                ...(item.rarity
                    ? {
                          rarity: {
                              name: item.rarity.name,
                              color: item.rarity.color
                          }
                      }
                    : {})
            }))
        if (items.length) groups.push({ type: file, label, items })
    }

    const date = update.first.date.slice(0, 10)
    const previous = index.find((u) => u.manifest === update.id)
    index = index.filter((u) => u.manifest !== update.id)
    if (!groups.length) continue

    const notes =
        patchNotes(news, update.first.date) ?? previous?.notes ?? null
    fs.writeFileSync(
        new URL(`${update.id}.json`, OUT_DIR),
        JSON.stringify({ manifest: update.id, date, notes, groups })
    )
    index.push({
        manifest: update.id,
        date,
        notes,
        counts: groups.map((g) => ({
            type: g.type,
            label: g.label,
            count: g.items.length
        }))
    })
    console.log(
        `  ${date} ${update.id}: ${groups.map((g) => `${g.items.length} ${g.label.toLowerCase()}`).join(", ")}`
    )
}

index.sort(
    (a, b) =>
        b.date.localeCompare(a.date) || b.manifest.localeCompare(a.manifest)
)
fs.writeFileSync(indexFile, JSON.stringify(index))
console.log(`Register: ${index.length} update(s)`)
