<template>
    <Teleport to="body">
        <Transition
            appear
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
            appear
            enter-active-class="transition-transform duration-300 ease-[cubic-bezier(.2,.75,.25,1)]"
            leave-active-class="transition-transform duration-200 ease-in"
            enter-from-class="translate-x-full"
            leave-to-class="translate-x-full"
        >
            <aside
                v-if="open"
                ref="scroller"
                class="fixed inset-y-0 right-0 z-[31] w-full max-w-[560px] overflow-y-auto bg-page shadow-[-1px_0_0_rgb(var(--line))]"
                aria-label="Item details"
                @scroll="onScroll"
            >
                <div
                    class="sticky top-0 z-[2] flex h-14 items-center justify-between gap-4 border-b bg-page/90 px-5 backdrop-blur-md transition-colors duration-200"
                    :class="scrolled ? 'border-line' : 'border-transparent'"
                >
                    <span
                        class="truncate font-medium transition-opacity duration-200"
                        :class="scrolled ? 'opacity-100' : 'opacity-0'"
                    >
                        {{ store.selected?.name }}
                    </span>
                    <button
                        type="button"
                        class="grid size-8 shrink-0 place-items-center rounded-full text-mute hover:bg-card hover:text-ink"
                        aria-label="Close"
                        @click="$emit('close')"
                    >
                        ✕
                    </button>
                </div>

                <div class="px-5 pb-10">
                    <ItemDetailContent
                        v-if="store.selected"
                        :selected="store.selected"
                        :raw="store.raw"
                        layout="panel"
                    />
                    <div
                        v-else-if="store.loading"
                        class="aspect-[4/3] animate-pulse rounded-xl bg-card"
                    />
                    <p
                        v-else
                        class="py-16 text-mute"
                    >
                        Item not found.
                    </p>
                </div>
            </aside>
        </Transition>
    </Teleport>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from "vue"
import ItemDetailContent from "./ItemDetailContent.vue"
import { useItemDetailStore } from "../stores/ItemDetail"

const props = defineProps<{ open: boolean }>()
const emit = defineEmits(["close"])

const store = useItemDetailStore()
const scroller = ref<HTMLElement | null>(null)

// Header gets a bottom line (and the item name) once the panel scrolls.
// Tracked by hand: the panel element is recreated on every open, and a
// stale value would leave the line showing at the top.
const scrolled = ref(false)
function onScroll() {
    scrolled.value = (scroller.value?.scrollTop ?? 0) > 4
}

// New item while open: back to the top. Not on close, or the panel
// would visibly jump up while it slides out.
watch(
    () => [store.selected?.id, props.open] as const,
    ([, open]) => {
        if (!open) return
        scroller.value?.scrollTo({ top: 0 })
        scrolled.value = false
    }
)

// Lock page scroll while the panel is open.
watch(
    () => props.open,
    (open) => document.body.classList.toggle("overflow-hidden", open),
    { immediate: true }
)

function onKey(e: KeyboardEvent) {
    if (!props.open) return
    if (e.key === "Escape") emit("close")
}
onMounted(() => window.addEventListener("keydown", onKey))
onUnmounted(() => {
    window.removeEventListener("keydown", onKey)
    document.body.classList.remove("overflow-hidden")
})
</script>
