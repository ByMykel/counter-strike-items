<template>
    <footer class="border-t border-line text-sm">
        <div class="mx-auto max-w-frame border-x border-line">
            <div
                class="flex flex-col gap-10 px-4 py-12 sm:px-7 lg:flex-row lg:justify-between lg:py-16"
            >
                <RouterLink
                    to="/"
                    class="flex items-center gap-5 self-start"
                >
                    <img
                        :src="currentSite.icon"
                        alt=""
                        class="size-24"
                    >
                    <span>
                        <span class="block text-lg font-medium text-ink">{{
                            currentSite.name
                        }}</span>
                        <span class="block text-mute">Unofficial {{ currentSite.game }} item database</span>
                    </span>
                </RouterLink>
                <nav
                    aria-label="Footer"
                    class="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-4 lg:gap-x-16"
                >
                    <div
                        v-for="column in columns"
                        :key="column.title"
                    >
                        <h2 class="mb-4 font-medium text-ink">
                            {{ column.title }}
                        </h2>
                        <ul class="space-y-3 text-mute">
                            <li
                                v-for="link in column.links"
                                :key="link.name"
                            >
                                <RouterLink
                                    v-if="'path' in link"
                                    :to="link.path"
                                    class="transition-colors hover:text-ink"
                                >
                                    {{ link.name }}
                                </RouterLink>
                                <a
                                    v-else
                                    :href="link.url"
                                    class="transition-colors hover:text-ink"
                                >
                                    {{ link.name }}
                                </a>
                            </li>
                        </ul>
                    </div>
                </nav>
            </div>
            <p
                class="border-t border-line px-4 py-6 text-[13px] text-mute sm:px-7"
            >
                Not affiliated with Valve. Counter-Strike is a trademark of Valve Corporation. All game content, including names, images and data, belongs to Valve or its respective owners.
            </p>
        </div>
    </footer>
</template>

<script setup lang="ts">
import { RouterLink } from "vue-router"
import { currentSite, quickLinks, sites } from "../services/links"

type Link = { name: string; path: string } | { name: string; url: string }

const columns: { title: string; links: Link[] }[] = [
    { title: "Browse", links: quickLinks },
    {
        title: "Other games",
        links: sites
            .filter((site) => !site.current)
            .map((site) => ({ name: site.game, url: site.url }))
    },
    {
        title: "Data",
        links: [
            { name: "API", url: "https://bymykel.com/CSGO-API/" },
            { name: "Game files", url: "https://bymykel.com/counter-strike-file-tracker/" },
            { name: "Images", url: "https://bymykel.com/counter-strike-image-tracker/" }
        ]
    },
    {
        title: "More",
        links: [
            { name: "GitHub", url: "https://github.com/ByMykel/counter-strike-items" },
            { name: "Privacy", url: "https://bymykel.com/privacy/" }
        ]
    }
]
</script>
