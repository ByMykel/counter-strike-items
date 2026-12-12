<template>
    <div>
        <nav class="flex flex-wrap gap-2 px-4 py-[22px] text-mute sm:px-7">
            <RouterLink
                :to="section.path"
                class="hover:text-ink"
            >
                {{ section.name }}
            </RouterLink>
            <template v-if="raw.weapon?.name">
                <span>/</span>
                <RouterLink
                    :to="{ path: '/skins', query: { weapon: raw.weapon.id } }"
                    class="hover:text-ink"
                >
                    {{ raw.weapon.name.replace(/^★\s*/, "") }}
                </RouterLink>
            </template>
            <template v-if="store.selected">
                <span>/</span>
                <span class="text-ink">{{ store.selected.name }}</span>
            </template>
        </nav>

        <div class="p-2">
            <ItemDetailContent
                v-if="store.selected"
                :selected="store.selected"
                :raw="store.raw"
                layout="page"
            />
            <div
                v-else-if="store.loading"
                class="grid gap-2 lg:grid-cols-[minmax(0,1.5fr)_minmax(320px,1fr)]"
            >
                <div class="aspect-[4/3] animate-pulse rounded-xl bg-card" />
            </div>
            <p
                v-else
                class="px-5 py-16 text-[15px] text-mute"
            >
                Item not found.
            </p>
        </div>

        <section v-if="more.length">
            <div
                class="flex items-baseline justify-between px-4 pb-6 pt-10 sm:px-7"
            >
                <h2 class="m-0 text-[22px] font-medium tracking-[-0.02em]">
                    More {{ raw.weapon?.name?.replace(/^★\s*/, "") }} skins
                </h2>
                <RouterLink
                    :to="{ path: '/skins', query: { weapon: raw.weapon?.id } }"
                    class="flex items-center gap-1 text-mute hover:text-ink"
                >
                    See all<ArrowRightIcon class="size-4" />
                </RouterLink>
            </div>
            <div
                class="grid grid-cols-2 gap-2 p-2 md:grid-cols-3 xl:grid-cols-4"
            >
                <ItemCard
                    v-for="item in more"
                    :key="item.id"
                    :item="item"
                />
            </div>
        </section>
    </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue"
import { RouterLink, useRoute } from "vue-router"
import { ArrowRightIcon } from "@heroicons/vue/20/solid"
import ItemDetailContent from "../components/ItemDetailContent.vue"
import ItemCard from "../components/ItemCard.vue"
import { useItemDetailStore } from "../stores/ItemDetail"
import { useTitle } from "../composables/useTitle"
import SkinService from "../services/SkinService"
import { CSItem } from "../types"

const SECTIONS: [string, string, string][] = [
    ["skin-", "Skins", "/skins"],
    ["sticker_slab-", "Sticker slabs", "/sticker-slabs"],
    ["sticker-", "Stickers", "/stickers"],
    ["keychain-", "Charms", "/charms"],
    ["patch-", "Patches", "/patches"],
    ["graffiti-", "Graffiti", "/graffiti"],
    ["crate-", "Cases", "/crates"],
    ["collection-", "Collections", "/collections"],
    ["key-", "Keys", "/keys"],
    ["agent-", "Agents", "/agents"],
    ["music_kit-", "Music kits", "/music-kits"],
    ["collectible-", "Collectibles", "/collectibles"],
    ["pet-", "Pets", "/pets"],
    ["tool-", "Tools", "/tools"],
    ["highlight-", "Highlights", "/highlights"]
]

const store = useItemDetailStore()
const route = useRoute()

// Full page only (the panel never renders this view): moving to another
// item, e.g. from "More … skins", starts at the top like a new page.
watch(
    () => route.params.id,
    (id, previous) => {
        if (previous && id !== previous) window.scrollTo({ top: 0 })
    }
)

const raw = computed(() => store.raw)

const section = computed(() => {
    const id = store.selected?.id ?? ""
    const match = SECTIONS.find(([prefix]) => id.startsWith(prefix))
    return match
        ? { name: match[1], path: match[2] }
        : { name: "Search", path: "/search" }
})

useTitle(
    computed(() =>
        store.selected
            ? `${store.selected.name} · Counter-Strike items`
            : "Counter-Strike items"
    )
)

// Other skins for the same weapon
const more = ref<CSItem[]>([])
watch(
    () => raw.value.weapon?.id as string | undefined,
    async (weaponId) => {
        more.value = []
        if (!weaponId || !store.selected?.id.startsWith("skin-")) return
        const { items } = await SkinService.query({
            search: "",
            filters: { weapon: [weaponId] }
        })
        const groupId = store.selected?.id.split("_")[0]
        more.value = items.filter((item) => item.id !== groupId).slice(0, 12)
    },
    { immediate: true }
)
</script>
