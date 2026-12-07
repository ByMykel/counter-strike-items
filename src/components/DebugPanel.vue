<template>
    <section
        v-if="isDebugMode"
        class="mt-8"
    >
        <h4
            class="mb-2.5 flex justify-between text-[13px] font-normal text-mute"
        >
            <span>Debug</span>
            <span class="flex gap-4">
                <a
                    :href="selected.image"
                    target="_blank"
                    rel="noopener"
                    class="hover:text-ink"
                >Image</a>
                <a
                    v-if="apiUrl"
                    :href="apiUrl"
                    target="_blank"
                    rel="noopener"
                    class="hover:text-ink"
                >API file</a>
            </span>
        </h4>

        <!-- Same rows as the specs; click a value to copy it -->
        <div class="border-t border-line">
            <div
                v-for="fact in facts"
                :key="fact.label"
                class="flex justify-between gap-4 border-b border-line py-2.5"
            >
                <span class="shrink-0 text-mute">{{ fact.label }}</span>
                <button
                    type="button"
                    class="min-w-0 truncate text-right font-mono text-xs hover:text-mute"
                    :title="`Copy ${fact.value}`"
                    @click="copy(fact.value, fact.label)"
                >
                    {{ copied === fact.label ? "copied" : fact.value }}
                </button>
            </div>

            <!-- Raw data -->
            <div class="flex items-center gap-4 border-b border-line py-2.5">
                <span class="text-mute">Raw data</span>
                <span class="ml-auto flex gap-4">
                    <button
                        v-for="mode in MODES"
                        :key="mode"
                        type="button"
                        :class="
                            view === mode
                                ? 'text-ink'
                                : 'text-mute hover:text-ink'
                        "
                        @click="view = view === mode ? null : mode"
                    >
                        {{ mode }}
                    </button>
                    <button
                        v-if="view === 'JSON'"
                        type="button"
                        class="text-mute hover:text-ink"
                        @click="copy(json, 'json')"
                    >
                        {{ copied === "json" ? "Copied" : "Copy" }}
                    </button>
                </span>
            </div>
        </div>

        <pre
            v-if="view === 'JSON'"
            class="max-h-[420px] overflow-auto border-b border-line py-3 font-mono text-[11.5px] leading-[1.6] text-mute"
        >{{ json }}</pre>
        <div
            v-else-if="view === 'Table'"
            class="max-h-[420px] overflow-auto border-b border-line py-3 text-xs"
        >
            <RawDataTable :value="rawItemData" />
        </div>
    </section>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue"
import { useClipboard } from "@vueuse/core"
import { useDebug } from "../composables/useDebug"
import { apiFileUrl } from "../services/ItemLookupService"
import RawDataTable from "./RawDataTable.vue"
import type { CSItem, ItemDetail } from "../types"

const MODES = ["JSON", "Table"] as const

const props = defineProps<{
    selected: ItemDetail
    rawItemData: CSItem
}>()

const { isDebugMode } = useDebug()
const view = ref<(typeof MODES)[number] | null>(null)

const apiUrl = computed(() => apiFileUrl(props.selected.id))

const facts = computed(() => {
    const r = props.rawItemData
    const fromGithub = String(props.selected.image ?? "").includes(
        "githubusercontent"
    )
    const rows: { label: string; value: string }[] = [
        { label: "id", value: props.selected.id }
    ]
    if (r.def_index != null)
        rows.push({ label: "def_index", value: String(r.def_index) })
    if (r.paint_index != null)
        rows.push({ label: "paint_index", value: String(r.paint_index) })
    if (props.selected.market_hash_name)
        rows.push({
            label: "market_hash_name",
            value: props.selected.market_hash_name
        })
    rows.push({
        label: "image_inventory",
        value: props.selected.image_inventory || "—"
    })
    rows.push({
        label: "image source",
        value: fromGithub ? "GitHub (fallback)" : "Valve CDN"
    })
    return rows
})

// Copy with a short confirmation in place
const { copy: writeClipboard } = useClipboard({ legacy: true })
const copied = ref<string | null>(null)
let timer: ReturnType<typeof setTimeout> | undefined
async function copy(text: string, key: string) {
    await writeClipboard(text)
    copied.value = key
    clearTimeout(timer)
    timer = setTimeout(() => (copied.value = null), 1200)
}
watch(
    () => props.selected.id,
    () => (copied.value = null)
)

const json = computed(() => JSON.stringify(props.rawItemData, null, 2))
</script>
