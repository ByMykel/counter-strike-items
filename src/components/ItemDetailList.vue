<template>
    <div v-if="items.length">
        <h4
            class="mb-2.5 flex justify-between text-[13px] font-normal text-mute"
        >
            <span>{{ title }}</span>
            <span v-if="items.length > 1">{{ items.length }}</span>
        </h4>
        <!-- Card grid (full page) -->
        <div
            v-if="variant === 'grid'"
            class="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5"
        >
            <RouterLink
                v-for="item of shown"
                :key="item.id"
                :to="{ name: 'item', params: { id: item.id } }"
                class="group flex flex-col rounded-xl p-3 transition-colors"
                :class="
                    item.id === selectedItemId
                        ? 'bg-card-hover shadow-[inset_0_0_0_1px_rgb(var(--line))]'
                        : 'bg-card hover:bg-card-hover'
                "
            >
                <span class="relative grid aspect-[4/3] place-items-center">
                    <ImageSpinner
                        v-if="!loaded.has(item.id)"
                        small
                    />
                    <img
                        :src="item.image"
                        :alt="item.name"
                        loading="lazy"
                        class="max-h-full max-w-[85%] object-contain transition-opacity"
                        :class="
                            loaded.has(item.id) ? 'opacity-100' : 'opacity-0'
                        "
                        @load="markLoaded(item.id)"
                        @error="markLoaded(item.id)"
                    >
                </span>
                <span class="mt-2 truncate font-medium">{{ item.name }}</span>
                <span
                    v-if="item.rarity"
                    class="mt-0.5 flex items-center gap-1.5 truncate text-xs text-mute"
                >
                    <span
                        class="size-1.5 shrink-0 rounded-full"
                        :style="{ background: item.rarity.color }"
                    />
                    {{ item.rarity.name }}
                </span>
            </RouterLink>
        </div>

        <!-- Rows (panel) -->
        <div
            v-else
            class="border-t border-line"
        >
            <RouterLink
                v-for="item of shown"
                :key="item.id"
                :to="{ name: 'item', params: { id: item.id } }"
                class="group flex items-center gap-3 border-b border-line py-2"
                :class="{ 'bg-tint': item.id === selectedItemId }"
            >
                <ItemDetailImage
                    :src="item.image"
                    :alt="item.name"
                />
                <span
                    class="min-w-0 flex-1 truncate group-hover:underline group-hover:decoration-1 group-hover:underline-offset-[3px]"
                >
                    {{ item.name }}
                </span>
                <span
                    v-if="item.rarity"
                    class="flex shrink-0 items-center gap-1.5 text-xs text-mute"
                >
                    <span
                        class="size-1.5 rounded-full"
                        :style="{ background: item.rarity.color }"
                    />
                    {{ item.rarity.name }}
                </span>
            </RouterLink>
        </div>
        <button
            v-if="remaining > 0"
            type="button"
            class="flex w-full items-center justify-between py-2.5 text-left hover:bg-tint"
            :class="
                variant === 'grid'
                    ? 'mt-2 rounded-xl px-3'
                    : 'border-b border-line'
            "
            @click="count += step"
        >
            <span>Show {{ Math.min(step, remaining) }} more</span>
            <span class="text-mute">{{ shown.length }} of {{ items.length }}</span>
        </button>
    </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue"
import { RouterLink } from "vue-router"
import ItemDetailImage from "./ItemDetailImage.vue"
import ImageSpinner from "./ImageSpinner.vue"

const props = withDefaults(
    defineProps<{
        title: string
        items: {
            id: string
            name: string
            image: string
            rarity?: {
                name: string
                color: string
            }
        }[]
        selectedItemId?: string
        limit?: number
        // show everything when the list is this short
        showAllUpTo?: number
        variant?: "list" | "grid"
    }>(),
    { selectedItemId: "", limit: 6, showAllUpTo: 0, variant: "list" }
)

// Reveal long lists a page at a time. The grid rounds to full rows of 5.
const step = computed(() => (props.variant === "grid" ? 10 : 12))
const initialCount = () =>
    props.items.length <= props.showAllUpTo
        ? props.items.length
        : props.variant === "grid"
          ? Math.max(5, Math.ceil(props.limit / 5) * 5)
          : props.limit

const loaded = ref(new Set<string>())
function markLoaded(id: string) {
    loaded.value = new Set(loaded.value).add(id)
}
const count = ref(initialCount())
const shown = computed(() => props.items.slice(0, count.value))
const remaining = computed(() => props.items.length - shown.value.length)
watch(
    () => props.items,
    () => (count.value = initialCount())
)
</script>
