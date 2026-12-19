<template>
    <RouterLink
        :to="{ name: 'item', params: { id: item.id } }"
        class="group relative flex flex-col overflow-hidden rounded-xl bg-card px-4 pt-4 aspect-[1/1.02] transition-colors duration-200 hover:bg-card-hover focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-ink"
    >
        <h3 class="truncate text-[13px] font-medium">
            {{ item.name }}
        </h3>
        <p class="mt-0.5 truncate text-xs text-mute">
            <template
                v-for="(part, index) in subParts"
                :key="index"
            >
                <span
                    v-if="index > 0"
                    class="mx-[5px] text-soft"
                >·</span>{{ part }}
            </template>
        </p>

        <div
            class="relative grid min-h-0 flex-1 place-items-center px-[10%] pb-[14%] pt-[8%]"
        >
            <ImageSpinner v-if="isLoading" />
            <img
                class="max-h-full max-w-full object-contain transition-opacity duration-300"
                :class="{
                    'opacity-0': isLoading,
                    'size-44': isSvg(item.image)
                }"
                :src="item.image"
                :alt="item.name"
                loading="lazy"
                @load="isLoading = false"
                @error="isLoading = false"
            >
        </div>

        <span
            v-if="tag"
            class="absolute bottom-3 right-3.5 text-xs text-mute transition-opacity duration-150 group-hover:opacity-0 group-focus-visible:opacity-0"
        >
            {{ tag }}
        </span>
        <div
            class="absolute bottom-3 left-4 right-4 flex justify-between text-xs text-mute opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
        >
            <span>{{ wearRange }}</span>
            <span class="flex items-center gap-1 text-ink">View<ArrowRightIcon class="size-3.5" /></span>
        </div>
    </RouterLink>
</template>

<script setup lang="ts">
import { computed, ref } from "vue"
import { RouterLink } from "vue-router"
import { ArrowRightIcon } from "@heroicons/vue/20/solid"
import { useDebug } from "../composables/useDebug"
import ImageSpinner from "./ImageSpinner.vue"
import { CSItem } from "../types"
import { isSvg } from "../utils/isSvg"

const WEAR_SHORT: Record<string, string> = {
    "Factory New": "FN",
    "Minimal Wear": "MW",
    "Field-Tested": "FT",
    "Well-Worn": "WW",
    "Battle-Scarred": "BS"
}

const props = defineProps<{
    item: CSItem
}>()

const { isDebugMode } = useDebug()

const isLoading = ref(true)

const subParts = computed(() => {
    const parts: string[] = []
    if (props.item.rarity?.name) parts.push(props.item.rarity.name)
    const collection = props.item.collections?.[0]?.name
    if (collection) parts.push(collection.replace(/^The /, ""))
    return parts
})

const tag = computed(() => {
    const item = props.item
    // Debug: image comes from the GitHub fallback, not Valve's CDN
    if (isDebugMode.value && item.image?.includes("githubusercontent"))
        return "GitHub image"
    if (item.phase) return item.phase
    if (item.stattrak) return "StatTrak™"
    if (item.souvenir) return "Souvenir"
    if (item.genuine) return "Genuine"
    return ""
})

const wearRange = computed(() => {
    const wears: { name: string }[] = props.item.wears ?? []
    const short = wears.map((w) => WEAR_SHORT[w.name]).filter(Boolean)
    if (short.length > 1) return `${short[0]} – ${short[short.length - 1]}`
    return short[0] ?? ""
})
</script>
