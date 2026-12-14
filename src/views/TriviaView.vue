<template>
    <div>
        <section class="px-4 pb-10 pt-14 sm:px-7">
            <h1
                class="text-[clamp(22px,2.3vw,32px)] font-normal leading-tight tracking-[-0.025em]"
            >
                Trivia
            </h1>
            <p class="mt-2.5 text-[15px] text-mute">
                {{
                    failed
                        ? "Couldn't load the trivia."
                        : "Items with a story behind them."
                }}
            </p>
        </section>

        <div
            v-if="!stories && !failed"
            class="grid grid-cols-2 gap-2 border-t border-line p-2 md:grid-cols-3 xl:grid-cols-4"
        >
            <ItemsSkeleton :number-items="8" />
        </div>

        <section
            v-for="story in stories ?? []"
            :key="story.text"
            class="grid border-t border-line lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]"
        >
            <div class="px-4 pb-3 pt-6 sm:px-7 lg:pb-6">
                <p class="max-w-[60ch] text-[15px] leading-[1.55] text-body">
                    {{ story.text }}
                </p>
                <SourceLink
                    v-if="story.source"
                    :url="story.source"
                    class="mt-3"
                />
            </div>
            <div
                class="grid grid-cols-2 content-start gap-2 p-2 md:grid-cols-3"
            >
                <ItemCard
                    v-for="item in withoutSlabs(story.items)"
                    :key="item.id"
                    :item="item"
                />
            </div>
        </section>
    </div>
</template>

<script setup lang="ts">
import { ref, shallowRef } from "vue"
import ItemCard from "../components/ItemCard.vue"
import ItemsSkeleton from "../components/ItemsSkeleton.vue"
import SourceLink from "../components/SourceLink.vue"
import { getTrivia, type TriviaStory } from "../services/TriviaService"
import { useTitle } from "../composables/useTitle"
import type { CSItem } from "../types"

useTitle("Trivia · Counter-Strike items")

const stories = shallowRef<TriviaStory[] | null>(null)
const failed = ref(false)

const withoutSlabs = (items: CSItem[]) =>
    items.filter((item) => !item.id.startsWith("sticker_slab-"))

getTrivia()
    .then((result) => (stories.value = result))
    .catch(() => (failed.value = true))
</script>
