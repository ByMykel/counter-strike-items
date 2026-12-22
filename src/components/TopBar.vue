<template>
    <header class="sticky top-0 z-20 bg-page/90 backdrop-blur-md">
        <div
            class="relative mx-auto flex h-16 max-w-frame items-center justify-between border-x border-b px-4 transition-colors duration-200 sm:px-7"
            :class="
                scrolled
                    ? 'border-b-line border-x-line'
                    : 'border-b-transparent border-x-line'
            "
        >
            <nav class="flex h-full items-center gap-6">
                <div class="relative flex h-full shrink-0 items-center">
                    <button
                        ref="siteButton"
                        type="button"
                        class="-ml-1 inline-flex h-full items-center gap-1 px-1 outline-hidden"
                        :aria-expanded="siteMenuOpen"
                        aria-haspopup="true"
                        aria-label="Switch site"
                        @click.stop="siteMenuOpen = !siteMenuOpen"
                    >
                        <img
                            :src="currentSite.icon"
                            alt=""
                            class="size-7"
                        >
                        <ChevronUpDownIcon class="size-3.5 text-mute" />
                    </button>
                    <Transition
                        enter-active-class="transition duration-150"
                        leave-active-class="transition duration-150"
                        enter-from-class="-translate-y-1 opacity-0"
                        leave-to-class="-translate-y-1 opacity-0"
                    >
                        <div
                            v-if="siteMenuOpen"
                            ref="siteMenu"
                            class="absolute left-0 top-14 w-72 border border-line bg-page p-1.5 shadow-[0_12px_32px_rgba(0,0,0,0.06)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.5)]"
                        >
                            <a
                                v-for="site in sites"
                                :key="site.name"
                                :href="site.url"
                                class="flex items-center gap-3 px-3 py-2.5 hover:bg-card"
                                :aria-current="
                                    site.current ? 'page' : undefined
                                "
                            >
                                <img
                                    :src="site.icon"
                                    alt=""
                                    class="size-7"
                                >
                                <span class="flex-1">
                                    <span
                                        class="block text-sm font-medium text-ink"
                                    >{{ site.name }}</span>
                                    <span class="block text-[13px] text-mute">{{
                                        site.game
                                    }}</span>
                                </span>
                                <CheckIcon
                                    v-if="site.current"
                                    class="size-4 text-ink"
                                />
                            </a>
                        </div>
                    </Transition>
                </div>
                <button
                    ref="browseButton"
                    type="button"
                    class="inline-flex h-full items-center gap-1 outline-hidden transition-colors hover:text-ink focus-visible:text-ink focus-visible:underline focus-visible:underline-offset-4"
                    :class="menuOpen ? 'text-ink' : 'text-mute'"
                    :aria-expanded="menuOpen"
                    aria-haspopup="true"
                    @click.stop="menuOpen = !menuOpen"
                >
                    Browse
                    <ChevronDownIcon
                        class="size-3.5 transition-transform duration-200"
                        :class="{ 'rotate-180': menuOpen }"
                    />
                </button>
                <RouterLink
                    v-for="link in quickLinks"
                    :key="link.path"
                    :to="link.path"
                    class="hidden h-full items-center whitespace-nowrap text-mute transition-colors hover:text-ink sm:inline-flex"
                    active-class="text-ink!"
                >
                    {{ link.name }}
                </RouterLink>
            </nav>

            <div class="flex shrink-0 items-center gap-5">
                <RouterLink
                    to="/search"
                    class="grid place-items-center text-mute hover:text-ink"
                    active-class="text-ink!"
                    aria-label="Search"
                >
                    <MagnifyingGlassIcon class="size-[18px]" />
                </RouterLink>
                <button
                    type="button"
                    class="grid place-items-center text-mute hover:text-ink"
                    :aria-label="
                        isDark ? 'Switch to light mode' : 'Switch to dark mode'
                    "
                    :title="isDark ? 'Light mode' : 'Dark mode'"
                    @click="toggleDark()"
                >
                    <SunIcon
                        v-if="isDark"
                        class="size-[18px]"
                    />
                    <MoonIcon
                        v-else
                        class="size-[17px]"
                    />
                </button>
                <a
                    href="https://github.com/ByMykel/counter-strike-items"
                    target="_blank"
                    rel="noopener"
                    class="grid place-items-center text-mute hover:text-ink"
                    aria-label="GitHub repository"
                >
                    <svg
                        width="17"
                        height="17"
                        viewBox="0 0 16 16"
                        fill="currentColor"
                        aria-hidden="true"
                    >
                        <path
                            d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"
                        />
                    </svg>
                </a>
            </div>

            <!-- Browse menu -->
            <Transition
                enter-active-class="transition duration-150"
                leave-active-class="transition duration-150"
                enter-from-class="-translate-y-1 opacity-0"
                leave-to-class="-translate-y-1 opacity-0"
            >
                <div
                    v-if="menuOpen"
                    ref="menu"
                    class="absolute inset-x-0 top-full h-[calc(100dvh-64px)] overflow-y-auto overscroll-contain border-t border-line bg-page sm:inset-x-auto sm:left-4 sm:top-14 sm:h-auto sm:w-[min(820px,calc(100vw-32px))] sm:overflow-visible sm:border shadow-[0_12px_32px_rgba(0,0,0,0.06)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.5)] sm:left-4"
                >
                    <!-- Phones: the header quick links are hidden -->
                    <RouterLink
                        to="/"
                        class="flex items-baseline justify-between border-b border-line px-4 py-4 sm:hidden"
                        @click="menuOpen = false"
                    >
                        <span class="text-sm font-medium">Latest update</span>
                        <span class="text-[13px] text-mute">New items</span>
                    </RouterLink>
                    <div class="grid sm:grid-cols-3">
                        <div
                            v-for="(group, index) in groups"
                            :key="group.label"
                            class="px-4 pb-1 pt-5 sm:px-6 sm:pb-2.5 sm:pt-[22px]"
                            :class="{
                                'border-t border-line sm:border-l sm:border-t-0':
                                    index > 0
                            }"
                        >
                            <h5
                                class="mb-3 text-[13px] font-normal text-mute sm:mb-[18px]"
                            >
                                {{ group.label }}
                            </h5>
                            <div class="grid grid-cols-2 gap-x-4 sm:block">
                                <RouterLink
                                    v-for="link in group.items"
                                    :key="link.path"
                                    :to="link.path"
                                    class="group mb-4 block sm:mb-[18px]"
                                    @click="menuOpen = false"
                                >
                                    <span
                                        class="block text-sm font-medium decoration-1 underline-offset-[3px] group-hover:underline"
                                    >{{ link.name }}</span>
                                    <span
                                        class="hidden text-[13px] text-mute sm:inline"
                                    >{{ link.description }}</span>
                                </RouterLink>
                            </div>
                        </div>
                    </div>
                    <!-- Phones: "Other" as a regular group -->
                    <div class="border-t border-line px-4 pb-1 pt-5 sm:hidden">
                        <h5 class="mb-3 text-[13px] font-normal text-mute">
                            Other
                        </h5>
                        <div class="grid grid-cols-2 gap-x-4">
                            <RouterLink
                                v-for="link in others"
                                :key="link.path"
                                :to="link.path"
                                class="mb-4 block text-sm font-medium"
                                @click="menuOpen = false"
                            >
                                {{ link.name }}
                            </RouterLink>
                        </div>
                    </div>
                    <div
                        class="hidden flex-wrap items-baseline gap-x-2.5 gap-y-1.5 border-t border-line bg-tint px-6 py-3.5 sm:flex"
                    >
                        <span class="mr-1 font-medium">Other</span>
                        <template
                            v-for="(link, index) in others"
                            :key="link.path"
                        >
                            <span
                                v-if="index > 0"
                                class="text-soft"
                            >·</span>
                            <RouterLink
                                :to="link.path"
                                class="text-mute hover:text-ink"
                                @click="menuOpen = false"
                            >
                                {{ link.name }}
                            </RouterLink>
                        </template>
                    </div>
                </div>
            </Transition>
        </div>
    </header>
</template>

<script setup lang="ts">
import { ref, watch } from "vue"
import { RouterLink, useRoute } from "vue-router"
import {
    onClickOutside,
    useWindowScroll,
    onKeyStroke,
    useDark,
    useToggle
} from "@vueuse/core"
import {
    CheckIcon,
    ChevronDownIcon,
    ChevronUpDownIcon,
    MagnifyingGlassIcon,
    MoonIcon,
    SunIcon
} from "@heroicons/vue/20/solid"

// Follows the system until the user picks; choice kept in localStorage
// (index.html applies it before first paint to avoid a flash).
const isDark = useDark({ storageKey: "theme" })
const toggleDark = useToggle(isDark)
watch(
    isDark,
    (dark) =>
        document
            .querySelector('meta[name="theme-color"]')
            ?.setAttribute("content", dark ? "#18181a" : "#ffffff"),
    { immediate: true }
)

const quickLinks = [
    { name: "Latest", path: "/" },
    { name: "Skins", path: "/skins" },
    { name: "Stickers", path: "/stickers" },
    { name: "Cases", path: "/crates" },
    { name: "Collectibles", path: "/collectibles" }
]

const groups = [
    {
        label: "Weapons",
        items: [
            {
                name: "Skins",
                path: "/skins",
                description: "Every finish for every gun, knife and glove"
            },
            {
                name: "Charms",
                path: "/charms",
                description: "Keychains that hang off your weapon"
            },
            {
                name: "Souvenir charms",
                path: "/souvenir-charm",
                description: "Major highlight charms"
            },
            {
                name: "Sticker slabs",
                path: "/sticker-slabs",
                description: "Stickers sealed into a charm"
            }
        ]
    },
    {
        label: "Cosmetics",
        items: [
            {
                name: "Stickers",
                path: "/stickers",
                description: "Tournament, team and player autographs"
            },
            {
                name: "Patches",
                path: "/patches",
                description: "Applied to agents’ gear"
            },
            {
                name: "Graffiti",
                path: "/graffiti",
                description: "Sprays, one entry per colour"
            }
        ]
    },
    {
        label: "Containers",
        items: [
            {
                name: "Cases & capsules",
                path: "/crates",
                description: "What drops, and the rare special items"
            },
            {
                name: "Collections",
                path: "/collections",
                description: "Map and operation sets"
            },
            { name: "Keys", path: "/keys", description: "What opens what" }
        ]
    }
]

const others = [
    { name: "Agents", path: "/agents" },
    { name: "Music kits", path: "/music-kits" },
    { name: "Collectibles", path: "/collectibles" },
    { name: "Pets", path: "/pets" },
    { name: "Tools", path: "/tools" },
    { name: "Highlights", path: "/highlights" },
    { name: "Trivia", path: "/trivia" }
]

const menuOpen = ref(false)
// Full-screen sheet on phones: keep the page behind from scrolling.
watch(menuOpen, (open) =>
    document.body.classList.toggle("max-sm:overflow-hidden", open)
)
const menu = ref<HTMLElement | null>(null)
const browseButton = ref<HTMLElement | null>(null)
onClickOutside(menu, () => (menuOpen.value = false), { ignore: [browseButton] })
onKeyStroke("Escape", () => (menuOpen.value = false))

const sites = [
    {
        name: "Counter-Strike Items",
        game: "Counter-Strike 2",
        url: "https://bymykel.com/counter-strike-items/",
        icon: `${import.meta.env.BASE_URL}favicon.svg`,
        current: true
    },
    {
        name: "Team Fortress Items",
        game: "Team Fortress 2",
        url: "https://bymykel.com/team-fortress-items/",
        icon: "https://bymykel.com/team-fortress-items/favicon.svg",
        current: false
    },
    {
        name: "Dota Items",
        game: "Dota 2",
        url: "https://bymykel.com/dota-items/",
        icon: "https://bymykel.com/dota-items/favicon.svg",
        current: false
    }
]
const currentSite = sites.find((site) => site.current) ?? sites[0]
const siteMenuOpen = ref(false)
const siteMenu = ref<HTMLElement | null>(null)
const siteButton = ref<HTMLElement | null>(null)
onClickOutside(siteMenu, () => (siteMenuOpen.value = false), {
    ignore: [siteButton]
})
onKeyStroke("Escape", () => (siteMenuOpen.value = false))

const route = useRoute()
watch(
    () => route.fullPath,
    () => (menuOpen.value = false)
)

// The line under the header only appears once the page scrolls.
const { y } = useWindowScroll()
const scrolled = ref(false)
watch(y, (value) => (scrolled.value = value > 4), { immediate: true })
</script>
