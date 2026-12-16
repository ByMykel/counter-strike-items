<template>
    <Teleport to="body">
        <Transition
            enter-active-class="transition-opacity duration-200"
            leave-active-class="transition-opacity duration-200"
            enter-from-class="opacity-0"
            leave-to-class="opacity-0"
        >
            <div
                v-if="open"
                class="fixed inset-0 z-30 bg-scrim/15 dark:bg-scrim/60"
                @click="$emit('close')"
            />
        </Transition>
        <Transition
            enter-active-class="transition-transform duration-300 ease-[cubic-bezier(.2,.75,.25,1)]"
            leave-active-class="transition-transform duration-200 ease-in"
            enter-from-class="translate-x-full"
            leave-to-class="translate-x-full"
        >
            <aside
                v-if="open"
                class="fixed inset-y-0 right-0 z-[31] flex w-full max-w-[420px] flex-col bg-page shadow-[-1px_0_0_rgb(var(--line))]"
                aria-label="Filters"
            >
                <div
                    class="flex h-14 shrink-0 items-center justify-between border-b px-5 transition-colors duration-200"
                    :class="scrolled ? 'border-line' : 'border-transparent'"
                >
                    <span class="text-[15px] font-medium">Filters</span>
                    <div class="flex items-center gap-1">
                        <button
                            v-if="Object.keys(filtersValues).length"
                            type="button"
                            class="h-8 rounded-full px-3 text-mute hover:bg-card hover:text-ink"
                            @click="$emit('remove-filters')"
                        >
                            Clear all
                        </button>
                        <button
                            type="button"
                            class="grid size-8 place-items-center rounded-full text-mute hover:bg-card hover:text-ink"
                            aria-label="Close filters"
                            @click="$emit('close')"
                        >
                            <XMarkIcon class="size-5" />
                        </button>
                    </div>
                </div>

                <div
                    class="flex-1 overflow-y-auto overscroll-contain px-5 pb-10 [scrollbar-width:thin]"
                    @scroll="onScroll"
                >
                    <div
                        v-for="filter in filters"
                        :key="filter.prop"
                        class="border-t border-line first:border-t-0"
                    >
                        <button
                            type="button"
                            class="flex w-full items-center justify-between py-3.5"
                            @click="show[filter.prop] = !show[filter.prop]"
                        >
                            <span>
                                {{ filter.name }}
                                <span class="ml-1 text-mute">{{
                                    filtersValues[filter.prop]?.length
                                        ? `${filtersValues[filter.prop].length} of ${filter.options.length}`
                                        : filter.options.length
                                }}</span>
                            </span>
                            <ChevronDownIcon
                                class="size-4 text-mute transition-transform duration-200"
                                :class="{ 'rotate-180': show[filter.prop] }"
                            />
                        </button>

                        <div
                            v-if="show[filter.prop]"
                            class="pb-4"
                        >
                            <MultiSelectFilter
                                :options="filter.options"
                                :values="filtersValues[filter.prop] ?? []"
                                @update:values="
                                    $emit('set-filters', {
                                        prop: filter.prop,
                                        value: $event
                                    })
                                "
                            />
                        </div>
                    </div>
                </div>
            </aside>
        </Transition>
    </Teleport>
</template>

<script setup lang="ts">
import { ref, watch, onUnmounted } from "vue"
import { XMarkIcon, ChevronDownIcon } from "@heroicons/vue/20/solid"
import MultiSelectFilter from "./MultiSelectFilter.vue"
import { Filter, FilterValues } from "../types"

const props = defineProps<{
    open: boolean
    filters: Filter[]
    filtersValues: FilterValues
}>()

defineEmits(["close", "set-filters", "remove-filters"])

const show = ref<{ [prop: string]: boolean }>({})

const scrolled = ref(false)
function onScroll(e: Event) {
    scrolled.value = (e.target as HTMLElement).scrollTop > 4
}

// Only the panel scrolls while it is open.
watch(
    () => props.open,
    (open) => {
        document.body.classList.toggle("overflow-hidden", open)
        if (open) scrolled.value = false
    }
)
onUnmounted(() => document.body.classList.remove("overflow-hidden"))
</script>
