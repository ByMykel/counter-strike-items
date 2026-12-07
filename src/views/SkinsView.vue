<template>
    <BaseItemListView
        :query="query"
        store-id="skins"
        title="Skins - Counter-Strike items"
        label="Skins"
    >
        <template #heading="{ view }">
            <div
                class="flex flex-wrap gap-x-[18px] gap-y-0.5 text-[clamp(22px,2.3vw,32px)] leading-[1.25] tracking-[-0.025em]"
            >
                <button
                    v-for="cat in categories"
                    :key="cat.id"
                    type="button"
                    class="transition-colors"
                    :class="
                        cat.id === activeCategory(view)
                            ? 'text-ink'
                            : 'text-soft hover:text-dim'
                    "
                    @click="
                        view.replaceFilters({
                            category: cat.id ? [cat.id] : [],
                            weapon: []
                        })
                    "
                >
                    {{ cat.name
                    }}<sup
                        class="relative -top-[0.2em] ml-[3px] align-super text-[11px] tracking-normal text-mute"
                    >{{ cat.count }}</sup>
                </button>
            </div>

            <div
                v-if="activeCategory(view)"
                class="mt-[18px] flex flex-wrap gap-x-4 gap-y-1 text-[15px] tracking-[-0.01em]"
            >
                <button
                    type="button"
                    :class="
                        !activeWeapon(view)
                            ? 'text-ink'
                            : 'text-soft hover:text-dim'
                    "
                    @click="view.replaceFilters({ weapon: [] })"
                >
                    All
                </button>
                <button
                    v-for="weapon in weaponsFor(activeCategory(view))"
                    :key="weapon.id"
                    type="button"
                    :class="
                        weapon.id === activeWeapon(view)
                            ? 'text-ink'
                            : 'text-soft hover:text-dim'
                    "
                    @click="view.replaceFilters({ weapon: [weapon.id] })"
                >
                    {{ weapon.name
                    }}<sup
                        class="relative -top-[0.2em] ml-[3px] align-super text-[10px] text-mute"
                    >{{ weapon.count }}</sup>
                </button>
            </div>
        </template>
    </BaseItemListView>
</template>

<script setup lang="ts">
import { computed, ref } from "vue"
import BaseItemListView from "../components/BaseItemListView.vue"
import SkinService from "../services/SkinService"
import { CSItem } from "../types"

const CATEGORY_ORDER = [
    "Rifles",
    "Pistols",
    "SMGs",
    "Heavy",
    "Knives",
    "Gloves"
]

const service = new SkinService()
const query = service.query.bind(service)

const catalog = ref<CSItem[]>([])
service.catalog().then((items) => (catalog.value = items))

type Option = { id: string; name: string; count: number }

const categories = computed<Option[]>(() => {
    const map = new Map<string, Option>()
    for (const skin of catalog.value) {
        const c = skin.category
        if (!c?.id) continue
        const entry = map.get(c.id) ?? { id: c.id, name: c.name, count: 0 }
        entry.count++
        map.set(c.id, entry)
    }
    const rank = (name: string) => {
        const i = CATEGORY_ORDER.indexOf(name)
        return i === -1 ? 99 : i
    }
    const list = [...map.values()].sort((a, b) => rank(a.name) - rank(b.name))
    return [{ id: "", name: "All", count: catalog.value.length }, ...list]
})

function weaponsFor(categoryId: string): Option[] {
    const map = new Map<string, Option>()
    for (const skin of catalog.value) {
        if (skin.category?.id !== categoryId || !skin.weapon?.id) continue
        const w = skin.weapon
        const entry = map.get(w.id) ?? {
            id: w.id,
            name: String(w.name).replace(/^★\s*/, ""),
            count: 0
        }
        entry.count++
        map.set(w.id, entry)
    }
    return [...map.values()].sort((a, b) => a.name.localeCompare(b.name))
}

type View = { filtersValues: { value: { [prop: string]: string[] } } }

function activeCategory(view: View): string {
    const values = view.filtersValues.value.category ?? []
    return values.length === 1 ? values[0] : ""
}

function activeWeapon(view: View): string {
    const values = view.filtersValues.value.weapon ?? []
    return values.length === 1 ? values[0] : ""
}
</script>
