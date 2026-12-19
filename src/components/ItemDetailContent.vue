<template>
    <div>
        <div
            :class="
                layout === 'page'
                    ? 'grid items-start gap-2 lg:grid-cols-[minmax(0,1.5fr)_minmax(320px,1fr)]'
                    : ''
            "
        >
            <!-- Image -->
            <div
                class="relative grid aspect-4/3 place-items-center rounded-xl bg-card p-[8%]"
                :class="{ 'lg:sticky lg:top-[73px]': layout === 'page' }"
            >
                <ImageSpinner v-if="imageLoading" />
                <img
                    :key="selected.id"
                    class="max-h-full max-w-full object-contain"
                    :class="{
                        'opacity-0': imageLoading,
                        'size-44': isSvg(selected.image)
                    }"
                    :src="selected.image"
                    :alt="selected.name"
                    @load="imageLoading = false"
                    @error="imageLoading = false"
                >
            </div>

            <!-- Info -->
            <div
                :class="
                    layout === 'page'
                        ? 'px-2 pb-6 pt-5 lg:px-7 lg:pt-2'
                        : 'px-1 pt-6'
                "
            >
                <h1
                    class="m-0 font-medium leading-[1.05] tracking-[-0.03em]"
                    :class="layout === 'page' ? 'text-4xl' : 'text-[30px]'"
                >
                    {{ selected.name }}
                </h1>
                <p
                    class="mt-2 flex flex-wrap items-center text-[15px] text-mute"
                >
                    <template v-if="raw.rarity">
                        <span
                            class="mr-[7px] inline-block size-[7px] rounded-full"
                            :style="{ background: raw.rarity.color }"
                        />
                        {{ raw.rarity.name }}
                    </template>
                    <template
                        v-if="
                            !isCollection &&
                                !selected.market_hash_name &&
                                !selected.market_search
                        "
                    >
                        <span
                            v-if="raw.rarity"
                            class="mx-[5px] text-soft"
                        >·</span>Not marketable
                    </template>
                </p>

                <!-- eslint-disable vue/no-v-html -->
                <p
                    v-if="description"
                    class="mt-5 max-w-[48ch] text-sm leading-[1.55] text-body [&_i]:text-mute"
                    v-html="description"
                />
                <!--eslint-enable-->

                <aside
                    v-for="(note, index) of selected.specialNotes"
                    :key="`special-note-${index}`"
                    class="mt-6 rounded-xl bg-card px-4 py-3.5"
                >
                    <h4
                        class="flex items-center gap-1.5 text-[13px] font-medium"
                    >
                        <LightBulbIcon
                            class="size-4 text-amber-500"
                            aria-hidden="true"
                        />
                        Trivia
                    </h4>
                    <p class="mt-1.5 text-sm leading-[1.55] text-body">
                        {{ note.text }}
                    </p>
                    <SourceLink
                        v-if="note.source"
                        :url="note.source"
                        class="mt-2.5"
                    />
                </aside>

                <!-- Wears this skin can have (read-only) -->
                <div
                    v-if="selected.wears?.length"
                    class="mt-8"
                >
                    <h4
                        class="mb-2.5 flex justify-between text-[13px] font-normal text-mute"
                    >
                        <span>Wear</span>
                        <span v-if="floatRange">{{ floatRange }}</span>
                    </h4>
                    <ol class="grid grid-cols-5 gap-1">
                        <li
                            v-for="wear in WEARS"
                            :key="wear.name"
                            class="rounded-lg px-2.5 py-2 text-xs leading-4"
                            :class="
                                availableWears.has(wear.name)
                                    ? 'bg-card text-mute'
                                    : 'text-soft shadow-[inset_0_0_0_1px_rgb(var(--line))]'
                            "
                            :title="wear.name"
                        >
                            <b
                                class="block text-[13px] font-medium"
                                :class="{
                                    'text-ink': availableWears.has(wear.name)
                                }"
                            >{{ wear.short }}</b>
                            {{ wear.min.toFixed(2) }}
                        </li>
                    </ol>
                </div>

                <!-- Levels (Chicken Feed) -->
                <div
                    v-if="raw.levels?.length"
                    class="mt-8"
                >
                    <h4 class="mb-2.5 text-[13px] font-normal text-mute">
                        Levels
                    </h4>
                    <ol class="grid grid-cols-3 gap-1">
                        <li
                            v-for="{ level, image } in raw.levels"
                            :key="level"
                            class="rounded-lg bg-card px-2.5 py-2 text-xs text-mute"
                        >
                            Level {{ level }}
                            <img
                                :src="image"
                                :alt="`${selected.name}, level ${level}`"
                                class="mt-1 aspect-4/3 w-full object-contain"
                                loading="lazy"
                            >
                        </li>
                    </ol>
                </div>

                <!-- Specs -->
                <div
                    v-if="specs.length"
                    class="mt-8 border-t border-line"
                >
                    <div
                        v-for="row of specs"
                        :key="row.label"
                        class="flex justify-between gap-4 border-b border-line py-2.5"
                    >
                        <span class="shrink-0 text-mute">{{ row.label }}</span>
                        <a
                            v-if="row.link"
                            :href="row.link"
                            target="_blank"
                            rel="noopener"
                            class="text-right underline decoration-line underline-offset-[3px] hover:decoration-ink"
                        >{{ row.value }}</a>
                        <span
                            v-else
                            class="text-right"
                        >{{ row.value }}</span>
                    </div>
                </div>

                <!-- Marketplaces -->
                <div
                    v-if="selected.market_hash_name || selected.market_search"
                    class="mt-8"
                >
                    <h4 class="mb-2.5 text-[13px] font-normal text-mute">
                        View on
                    </h4>
                    <div class="grid grid-cols-2 gap-2 sm:grid-cols-4">
                        <a
                            v-for="market in markets"
                            :key="market.name"
                            :href="market.url"
                            target="_blank"
                            rel="noopener"
                            class="flex h-10 items-center gap-2 rounded-full bg-card pl-2 pr-4 font-medium transition-colors hover:bg-press"
                        >
                            <img
                                :src="market.icon"
                                alt=""
                                class="size-6 rounded-full"
                            >
                            {{ market.name }}
                        </a>
                    </div>
                </div>

                <DebugPanel
                    :selected="selected"
                    :raw-item-data="raw"
                />

                <!-- Related (panel: inside the column, as rows) -->
                <div
                    v-if="layout === 'panel'"
                    class="mt-8 flex flex-col gap-8"
                >
                    <ItemDetailList
                        v-for="list in relatedLists"
                        :key="list.title"
                        v-bind="list"
                    />
                </div>
            </div>
        </div>

        <!-- Related (page: full width below, as a card grid) -->
        <div
            v-if="layout === 'page'"
            class="mt-10 flex flex-col gap-10"
        >
            <ItemDetailList
                v-for="list in relatedLists"
                :key="list.title"
                v-bind="list"
                variant="grid"
            />
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue"
import { LightBulbIcon } from "@heroicons/vue/20/solid"
import ItemDetailList from "./ItemDetailList.vue"
import ImageSpinner from "./ImageSpinner.vue"
import DebugPanel from "./DebugPanel.vue"
import SourceLink from "./SourceLink.vue"
import steamIcon from "../assets/markets/steam.png"
import skinportIcon from "../assets/markets/skinport.png"
import buffIcon from "../assets/markets/buff163.png"
import csfloatIcon from "../assets/markets/csfloat.png"
import type { CSItem, ItemDetail } from "../types"
import { isSvg } from "../utils/isSvg"

const props = withDefaults(
    defineProps<{
        selected: ItemDetail
        raw: CSItem
        layout?: "panel" | "page"
    }>(),
    { layout: "panel" }
)

const imageLoading = ref(true)
watch(
    () => props.selected.image,
    () => (imageLoading.value = true)
)

const raw = computed(() => props.raw)

// A group of items, not something you can own or sell
const isCollection = computed(() => props.selected.id.startsWith("collection-"))

// Same marketplaces as cratesmove
const markets = computed(() => {
    const exact = props.selected.market_hash_name
    const name = encodeURIComponent(exact || props.selected.market_search || "")
    return [
        {
            name: "Steam",
            icon: steamIcon,
            url: exact
                ? `https://steamcommunity.com/market/listings/730/${name}?l=english`
                : `https://steamcommunity.com/market/search?q=${name}`
        },
        {
            name: "Skinport",
            icon: skinportIcon,
            url: `https://skinport.com/market?search=${name}`
        },
        {
            name: "Buff163",
            icon: buffIcon,
            url: `https://buff.163.com/market/csgo#tab=selling&page_num=1&search=${name}`
        },
        {
            name: "CSFloat",
            icon: csfloatIcon,
            url: exact
                ? `https://csfloat.com/search?market_hash_name=${name}`
                : `https://csfloat.com/search?search=${name}`
        }
    ]
})

// Related items; the panel shows them as rows, the page as a card grid.
const relatedLists = computed(() => {
    const s = props.selected
    return [
        { title: "Collection", items: s.collections ?? [] },
        { title: "Found in", items: s.crates ?? [], limit: 4 },
        {
            title: "Contains",
            items: s.contains ?? [],
            limit: 12,
            showAllUpTo: 20
        },
        { title: "Rare special items", items: s.containsRare ?? [] },
        {
            title: "Variants",
            items: s.variants ?? [],
            selectedItemId: s.id,
            limit: 12
        },
        {
            title: "Related",
            items: s.related_collectibles ?? [],
            selectedItemId: s.id
        }
    ]
})

const description = computed(() => (props.selected.description ?? "").trim())

// Specifications built from the raw item data.
const specs = computed(() => {
    const r = raw.value
    const rows: { label: string; value: string; link?: string | null }[] = []

    if (r.weapon?.name) rows.push({ label: "Weapon", value: r.weapon.name })
    if (r.wear?.name) rows.push({ label: "Wear", value: r.wear.name })
    const variants = [
        props.selected.skin_stattrak && "StatTrak™",
        props.selected.skin_souvenir && "Souvenir",
        props.selected.skin_genuine && "Genuine"
    ].filter(Boolean)
    if (props.selected.id.startsWith("skin-"))
        rows.push({
            label: "Variants",
            value: variants.join(", ") || "Normal only"
        })
    if (r.style?.name)
        rows.push({
            label: "Finish style",
            value: r.style.name,
            link: r.style.url || null
        })
    if (r.team?.name) rows.push({ label: "Team", value: r.team.name })
    if (r.paint_index != null)
        rows.push({ label: "Paint index", value: String(r.paint_index) })
    if (r.pattern?.id)
        rows.push({ label: "Pattern ID", value: String(r.pattern.id) })
    if (r.phase) rows.push({ label: "Phase", value: String(r.phase) })
    if (r.legacy_model) rows.push({ label: "Model", value: "Legacy" })
    if (r.type) rows.push({ label: "Type", value: String(r.type) })
    if (r.tournament?.name)
        rows.push({ label: "Tournament", value: r.tournament.name })
    if (r.first_sale_date)
        rows.push({ label: "First sold", value: String(r.first_sale_date) })
    if (r.def_index != null)
        rows.push({ label: "Def index", value: String(r.def_index) })

    return rows
})

const WEARS = [
    { name: "Factory New", short: "FN", min: 0 },
    { name: "Minimal Wear", short: "MW", min: 0.07 },
    { name: "Field-Tested", short: "FT", min: 0.15 },
    { name: "Well-Worn", short: "WW", min: 0.38 },
    { name: "Battle-Scarred", short: "BS", min: 0.45 }
]

const availableWears = computed(
    () => new Set((props.selected.wears ?? []).map((w) => w.name))
)

const floatRange = computed(() => {
    const { min_float: min, max_float: max } = raw.value
    if (min == null || max == null) return ""
    return `${Number(min).toFixed(2)} – ${Number(max).toFixed(2)}`
})
</script>
