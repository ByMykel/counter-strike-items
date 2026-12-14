import { createRouter, createWebHashHistory } from "vue-router"

const CHUNK_ERROR_KEY = "chunk_reload"

const router = createRouter({
    history: createWebHashHistory("/counter-strike-items/"),
    scrollBehavior(to, from, saved) {
        // Opening/closing the item panel must not move the list underneath.
        if (to.name === "item" || from.name === "item") return false
        return saved ?? { top: 0 }
    },
    routes: [
        {
            // Items added by the latest game updates
            path: "/",
            name: "home",
            component: () => import("../views/UpdatesView.vue")
        },
        {
            // Any earlier update in the register
            path: "/updates/:manifest",
            name: "update",
            component: () => import("../views/UpdatesView.vue")
        },
        {
            // The old "All" page now only serves search across every item.
            path: "/search",
            name: "search",
            component: () => import("../views/HomeView.vue")
        },
        {
            // Shareable item page. Opened from a list it renders as a side
            // panel over that list instead (see App.vue).
            path: "/item/:id",
            name: "item",
            component: () => import("../views/ItemView.vue")
        },
        {
            path: "/skins",
            name: "skins",
            component: () => import("../views/SkinsView.vue")
        },
        {
            path: "/stickers",
            name: "stickers",
            component: () => import("../views/StickersView.vue")
        },
        {
            path: "/sticker-slabs",
            name: "sticker-slabs",
            component: () => import("../views/StickerSlabsView.vue")
        },
        {
            path: "/collections",
            name: "collections",
            component: () => import("../views/CollectionsView.vue")
        },
        {
            path: "/crates",
            name: "crates",
            component: () => import("../views/CratesView.vue")
        },
        {
            path: "/collectibles",
            name: "collectibles",
            component: () => import("../views/CollectiblesView.vue")
        },
        {
            path: "/keys",
            name: "keys",
            component: () => import("../views/KeysView.vue")
        },
        {
            path: "/agents",
            name: "agents",
            component: () => import("../views/AgentsView.vue")
        },
        {
            path: "/patches",
            name: "patches",
            component: () => import("../views/PatchesView.vue")
        },
        {
            path: "/graffiti",
            name: "graffiti",
            component: () => import("../views/GraffitiView.vue")
        },
        {
            path: "/music-kits",
            name: "music-kits",
            component: () => import("../views/MusicKitsView.vue")
        },
        {
            path: "/pets",
            name: "pets",
            component: () => import("../views/PetsView.vue")
        },
        {
            path: "/tools",
            name: "tools",
            component: () => import("../views/ToolsView.vue")
        },
        {
            path: "/charms",
            name: "charms",
            component: () => import("../views/CharmsView.vue")
        },
        {
            path: "/souvenir-charm",
            name: "souvenir-charm",
            component: () => import("../views/SouvenirCharmView.vue")
        },
        {
            path: "/base-weapons",
            name: "base-weapons",
            component: () => import("../views/BaseWeaponsView.vue")
        },
        {
            path: "/highlights",
            name: "highlights",
            component: () => import("../views/HighlightsView.vue")
        },
        {
            path: "/trivia",
            name: "trivia",
            component: () => import("../views/TriviaView.vue")
        }
    ]
})

router.onError((error) => {
    const isChunkError =
        error.message.includes("Failed to fetch dynamically imported module") ||
        error.message.includes("Importing a module script failed") ||
        error.message.includes("error loading dynamically imported module")

    if (isChunkError) {
        const alreadyReloaded = sessionStorage.getItem(CHUNK_ERROR_KEY)
        if (!alreadyReloaded) {
            sessionStorage.setItem(CHUNK_ERROR_KEY, "1")
            window.location.reload()
        }
    }
})

router.afterEach(() => {
    sessionStorage.removeItem(CHUNK_ERROR_KEY)
})

export default router
