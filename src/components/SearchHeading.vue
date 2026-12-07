<template>
    <div>
        <div class="flex items-center gap-4">
            <input
                ref="input"
                v-model="text"
                type="search"
                placeholder="AK-47 Redline, Katowice 2014, Dreams & Nightmares…"
                autocomplete="off"
                class="min-w-0 flex-1 border-0 bg-transparent p-0 text-[clamp(28px,3.4vw,44px)] tracking-[-0.03em] placeholder:text-soft focus:ring-0 [&::-webkit-search-cancel-button]:appearance-none"
            >
            <button
                v-if="text"
                type="button"
                class="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-card px-3 text-mute transition-colors hover:bg-press hover:text-ink"
                @click="clear"
            >
                Clear
                <span class="text-xs">✕</span>
            </button>
        </div>
        <div
            v-if="!text"
            class="mt-5 flex flex-wrap gap-x-[18px] gap-y-1.5 text-[15px] text-mute"
        >
            <button
                v-for="hint in hints"
                :key="hint"
                type="button"
                class="hover:text-ink"
                @click="text = hint"
            >
                {{ hint }}
            </button>
        </div>
    </div>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from "vue"
import { watchDebounced } from "@vueuse/core"

const props = defineProps<{ value: string }>()
const emit = defineEmits<{ search: [value: string] }>()

const hints = [
    "Karambit Fade",
    "Howl",
    "Katowice 2014",
    "Dreams & Nightmares",
    "Sir Bloody",
    "Kilowatt"
]

const input = ref<HTMLInputElement | null>(null)
const text = ref(props.value)

watch(
    () => props.value,
    (value) => {
        if (value !== text.value) text.value = value
    }
)
watchDebounced(
    text,
    (value) => {
        if (value !== props.value) emit("search", value)
    },
    { debounce: 250 }
)

function clear() {
    text.value = ""
    input.value?.focus()
}

onMounted(() => input.value?.focus())
</script>
