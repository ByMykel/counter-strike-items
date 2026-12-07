<template>
    <div>
        <ItemsList
            :items="view.items.value"
            :items-count="view.itemsCount.value"
            :loading="view.loading.value"
            :search="view.search.value"
            :label="label"
            :heading="heading"
            :has-filters="view.hasFilters.value"
            :has-selected-filters="view.hasSelectedFilters.value"
            :filters="view.filters.value"
            :filters-values="view.filtersValues.value"
            :is-video="isVideo"
            :has-search="hasSearch"
            @set-query="view.setSearch($event)"
            @open-filters="view.openFilters()"
            @remove-filter="view.removeFilter"
        >
            <template
                v-if="$slots.heading"
                #heading
            >
                <slot
                    name="heading"
                    :view="view"
                />
            </template>
        </ItemsList>
        <FiltersPanel
            :open="view.showFilters.value"
            :filters="view.filters.value"
            :filters-values="view.filtersValues.value"
            @set-filters="view.setFilters"
            @remove-filters="view.removeFilters"
            @close="view.closeFilters()"
        />
    </div>
</template>

<script setup lang="ts">
import { computed } from "vue"
import ItemsList from "./ItemsList.vue"
import FiltersPanel from "./FiltersPanel.vue"
import { useItemListView } from "../composables/useItemListView"
import { CSItem, Filter } from "../types"

type QueryFunction = ({
    search,
    filters
}: {
    search: string
    filters: { [prop: string]: string[] }
}) => Promise<{
    items: CSItem[]
    filters?: Filter[]
}>

interface Props {
    query: QueryFunction
    storeId: string
    title: string
    label?: string
    filterTransform?: (filters: Filter[]) => Filter[]
    isVideo?: boolean
    hasSearch?: boolean
}

const props = withDefaults(defineProps<Props>(), {
    label: "",
    filterTransform: undefined,
    isVideo: false,
    hasSearch: true
})

// "Stickers - Counter-Strike items" → "Stickers"
const heading = computed(() => props.title.split(" - ")[0])

const view = useItemListView({
    query: props.query,
    storeId: props.storeId,
    title: props.title,
    filterTransform: props.filterTransform
})
</script>
