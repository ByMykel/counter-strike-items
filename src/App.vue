<template>
    <TopBar />
    <div
        class="mx-auto min-h-[calc(100vh-64px)] max-w-frame border-x border-line"
    >
        <!-- While an item is open as a panel, keep rendering the list it
             was opened from underneath. -->
        <RouterView :route="background ?? undefined" />
    </div>
    <SiteFooter />
    <ItemPanel
        :open="!!background && route.name === 'item'"
        @close="closePanel"
    />

    <!-- Debug Mode Label -->
    <Transition
        name="debug-slide"
        enter-active-class="transition-transform duration-300 ease-out"
        leave-active-class="transition-transform duration-300 ease-in"
        enter-from-class="transform translate-y-full"
        enter-to-class="transform translate-y-0"
        leave-from-class="transform translate-y-0"
        leave-to-class="transform translate-y-full"
    >
        <div
            v-if="isDebugMode"
            class="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-full border border-line bg-page py-1.5 pl-3.5 pr-1.5 text-[13px] shadow-[0_8px_24px_rgba(0,0,0,0.08)] dark:shadow-[0_8px_24px_rgba(0,0,0,0.5)]"
        >
            <span>Debug mode</span>
            <button
                type="button"
                class="h-7 rounded-full bg-card px-3 text-mute transition-colors hover:bg-press hover:text-ink"
                @click="isDebugMode = false"
            >
                Turn off
            </button>
        </div>
    </Transition>
</template>

<script setup lang="ts">
import { shallowRef } from "vue"
import {
    RouterView,
    useRoute,
    useRouter,
    type RouteLocationNormalizedLoaded
} from "vue-router"
import TopBar from "./components/TopBar.vue"
import ItemPanel from "./components/ItemPanel.vue"
import SiteFooter from "./components/SiteFooter.vue"
import { useDebug } from "./composables/useDebug"

const route = useRoute()
const router = useRouter()

// Initialize debug mode globally
const { isDebugMode } = useDebug()

/*
 * Item panel.
 * /item/:id is a real page (shared links open it full size). When it is
 * reached from a list inside the app, the list stays rendered as the
 * "background" route and the item shows in a side panel on top.
 */
const background = shallowRef<RouteLocationNormalizedLoaded | null>(null)

// Keep the list mounted before the route switches to the item...
router.beforeEach((to, from) => {
    if (to.name !== "item" || background.value) return
    if (from.name && from.name !== "item") {
        background.value = from as RouteLocationNormalizedLoaded
    }
})
// ...and only drop it once leaving the item has actually completed.
// Clearing it earlier briefly renders the full item page, which unmounts
// the list, whose cleanup navigation then cancels the way back.
router.afterEach((to, _from, failure) => {
    if (!failure && to.name !== "item") background.value = null
})

function closePanel() {
    const list = background.value
    if (!list) return
    // Step back to the list entry when it is the previous one (keeps the
    // back button sensible); otherwise swap the item entry for the list.
    if (window.history.state?.back === list.fullPath) router.back()
    else router.replace(list.fullPath)
}
</script>
