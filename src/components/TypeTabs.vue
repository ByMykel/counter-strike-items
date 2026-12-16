<template>
    <div
        class="flex flex-wrap gap-x-[18px] gap-y-0.5 text-[clamp(22px,2.3vw,32px)] leading-[1.25] tracking-[-0.025em]"
    >
        <button
            v-for="tab in tabs"
            :key="tab.id"
            type="button"
            class="transition-colors"
            :class="tab.id === active ? 'text-ink' : 'text-soft hover:text-dim'"
            @click="view.replaceFilters({ [prop]: tab.id ? [tab.id] : [] })"
        >
            {{ tab.name
            }}<sup
                class="relative -top-[0.2em] ml-[3px] align-super text-[11px] tracking-normal text-mute"
            >{{ tab.count }}</sup>
        </button>
    </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue"
import type { ItemListView } from "../composables/useItemListView"
import type { Category } from "../services/category"
import { CSItem } from "../types"

const props = withDefaults(
    defineProps<{
        view: Pick<ItemListView, "filtersValues" | "replaceFilters">
        service: Category
        prop: string
        otherName?: string
    }>(),
    { otherName: "Other" }
)

const catalog = ref<CSItem[]>([])
props.service.catalog().then((items) => (catalog.value = items))

type Tab = { id: string; name: string; count: number }

const tabs = computed<Tab[]>(() => {
    const map = new Map<string, Tab>()
    for (const item of catalog.value) {
        const value = (item as Record<string, unknown>)[props.prop]
        const id = value == null || value === "" ? "null" : String(value)
        const name = id === "null" ? props.otherName : id
        const entry = map.get(id) ?? { id, name, count: 0 }
        entry.count++
        map.set(id, entry)
    }
    const list = [...map.values()].sort((a, b) => {
        if (a.id === "null") return 1
        if (b.id === "null") return -1
        return b.count - a.count
    })
    return [{ id: "", name: "All", count: catalog.value.length }, ...list]
})

const active = computed(() => {
    const values = props.view.filtersValues.value[props.prop] ?? []
    return values.length === 1 ? values[0] : ""
})
</script>
