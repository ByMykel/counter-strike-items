<template>
    <div>
        <section class="px-4 pb-6 pt-14 sm:px-7">
            <div class="mb-2.5 text-mute">
                {{ isLatest ? "Latest update" : "Update" }}
            </div>
            <span
                v-if="!summary && !failed"
                class="inline-block h-10 w-80 animate-pulse rounded-sm bg-card"
            />
            <h1
                v-else-if="summary"
                class="text-[clamp(28px,3.2vw,44px)] font-normal leading-[1.15] tracking-[-0.03em]"
            >
                {{ formatDate(summary.date)
                }}<sup
                    class="relative top-[-0.2em] ml-[3px] align-super text-[11px] tracking-normal text-mute"
                >{{ total(summary) }}</sup>
            </h1>
            <p
                v-if="summary"
                class="mt-4 text-[15px] text-mute"
            >
                {{ describe(summary) }}
                <template v-if="summary.notes">
                    <span class="mx-1.5 text-soft">·</span>
                    <a
                        :href="summary.notes.url"
                        target="_blank"
                        rel="noopener"
                        class="text-ink underline decoration-line underline-offset-[3px] hover:decoration-ink"
                    >Patch notes</a>
                </template>
            </p>
            <p
                v-if="failed"
                class="text-[15px] text-mute"
            >
                {{
                    notFound
                        ? "No update with that id."
                        : "Couldn't load the updates."
                }}
                <RouterLink
                    to="/"
                    class="text-ink underline decoration-line underline-offset-[3px]"
                >See the latest</RouterLink>
            </p>

            <!-- Older / newer updates -->
            <nav
                v-if="summary"
                class="mt-6 flex items-center justify-between gap-4"
            >
                <RouterLink
                    v-if="older"
                    :to="linkTo(older)"
                    class="group flex flex-col"
                >
                    <span
                        class="flex items-center gap-1 text-mute group-hover:text-ink"
                    ><ArrowLeftIcon class="size-4" />Previous update</span>
                    <span class="text-soft">{{ formatDate(older.date) }}</span>
                </RouterLink>
                <span v-else />
                <RouterLink
                    v-if="newer"
                    :to="linkTo(newer)"
                    class="group flex flex-col text-right"
                >
                    <span
                        class="flex items-center justify-end gap-1 text-mute group-hover:text-ink"
                    >Next update<ArrowRightIcon class="size-4" /></span>
                    <span class="text-soft">{{ formatDate(newer.date) }}</span>
                </RouterLink>
            </nav>
        </section>

        <div
            v-if="!update && !failed"
            class="grid grid-cols-2 gap-2 border-t border-line p-2 md:grid-cols-3 xl:grid-cols-4"
        >
            <ItemsSkeleton :number-items="8" />
        </div>

        <section
            v-for="group in update?.groups ?? []"
            :key="`${update?.manifest}-${group.type}`"
            class="border-t border-line"
        >
            <h2
                class="px-4 pb-1 pt-8 text-[22px] font-medium tracking-[-0.02em] sm:px-7"
            >
                {{ group.label
                }}<sup
                    class="relative top-[-0.2em] ml-[3px] align-super text-[11px] font-normal tracking-normal text-mute"
                >{{ group.items.length }}</sup>
            </h2>
            <div
                class="grid grid-cols-2 gap-2 p-2 md:grid-cols-3 xl:grid-cols-4"
            >
                <ItemCard
                    v-for="item in group.items.slice(0, shown(group.type))"
                    :key="item.id"
                    :item="item"
                />
            </div>
            <button
                v-if="group.items.length > shown(group.type)"
                type="button"
                class="mx-2 mb-2 flex w-[calc(100%-16px)] items-center justify-between rounded-xl px-3 py-2.5 text-left hover:bg-tint"
                @click="more(group.type)"
            >
                <span>Show
                    {{ Math.min(STEP, group.items.length - shown(group.type)) }}
                    more</span>
                <span class="text-mute">{{ shown(group.type) }} of {{ group.items.length }}</span>
            </button>
        </section>
    </div>
</template>

<script setup lang="ts">
import { computed, ref, shallowRef, watch } from "vue"
import { RouterLink, useRoute } from "vue-router"
import { ArrowLeftIcon, ArrowRightIcon } from "@heroicons/vue/20/solid"
import ItemCard from "../components/ItemCard.vue"
import ItemsSkeleton from "../components/ItemsSkeleton.vue"
import {
    getUpdate,
    getUpdateIndex,
    type GameUpdate,
    type UpdateSummary
} from "../services/UpdatesService"
import { useTitle } from "../composables/useTitle"

const FIRST = 8 // two rows of four
const STEP = 16

const route = useRoute()

const index = shallowRef<UpdateSummary[]>([])
const update = shallowRef<GameUpdate | null>(null)
const failed = ref(false)
const notFound = ref(false)

// "/" is the newest update, "/updates/<manifest>" any other
const manifest = computed(() =>
    typeof route.params.manifest === "string" ? route.params.manifest : ""
)
const position = computed(() =>
    manifest.value
        ? index.value.findIndex((u) => u.manifest === manifest.value)
        : 0
)
const summary = computed(() => index.value[position.value])
const isLatest = computed(() => position.value === 0)
const older = computed(() => index.value[position.value + 1])
const newer = computed(() =>
    position.value > 0 ? index.value[position.value - 1] : undefined
)

// "Show more" per group, reset per update
const counts = ref<Record<string, number>>({})
const shown = (type: string) => counts.value[type] ?? FIRST
const more = (type: string) =>
    (counts.value = { ...counts.value, [type]: shown(type) + STEP })

const linkTo = (u: UpdateSummary) =>
    u === index.value[0] ? "/" : `/updates/${u.manifest}`

watch(
    manifest,
    async () => {
        failed.value = false
        notFound.value = false
        update.value = null
        counts.value = {}
        try {
            index.value = await getUpdateIndex()
            const target = summary.value
            if (!target) {
                failed.value = true
                notFound.value = true
                return
            }
            update.value = await getUpdate(target.manifest)
        } catch {
            failed.value = true
        }
    },
    { immediate: true }
)

const total = (u: UpdateSummary) =>
    u.counts.reduce((sum, group) => sum + group.count, 0)

// "773 stickers, 16 music kits …"
const describe = (u: UpdateSummary) =>
    u.counts.map((g) => `${g.count} ${g.label.toLowerCase()}`).join(", ")

const formatDate = (date: string) =>
    new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC"
    })

useTitle(
    computed(() =>
        summary.value && !isLatest.value
            ? `Update ${formatDate(summary.value.date)} · Counter-Strike items`
            : "Counter-Strike items"
    )
)
</script>
