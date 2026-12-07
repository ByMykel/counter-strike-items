import { ref, computed, ComputedRef } from "vue"
import { createListStore } from "../stores/list"
import { useTitle } from "../composable/useTitle"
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

interface UseItemListViewOptions {
    query: QueryFunction
    storeId: string
    title: string
    filterTransform?: (filters: Filter[]) => Filter[]
}

export function useItemListView(options: UseItemListViewOptions) {
    const { query, storeId, title, filterTransform } = options

    const listStore = createListStore({ query })(storeId)()

    const showFilters = ref<boolean>(false)

    // Apply filter transform if provided, otherwise use filters directly
    const visibleFilters: ComputedRef<Filter[]> = computed(() => {
        if (filterTransform) {
            return filterTransform(listStore.filters)
        }
        return listStore.filters
    })

    function openFilters() {
        showFilters.value = true
    }

    function closeFilters() {
        showFilters.value = false
    }

    function setFilters({ prop, value }: { prop: string; value: string[] }) {
        listStore.setFilters({ prop, value })
        listStore.fetch()
    }

    // Set several filters at once with a single fetch.
    function replaceFilters(values: { [prop: string]: string[] }) {
        Object.entries(values).forEach(([prop, value]) =>
            listStore.setFilters({ prop, value })
        )
        listStore.fetch()
    }

    function removeFilters() {
        listStore.removeFilters()
        listStore.fetch()
    }

    function removeFilter({ prop, value }: { prop: string; value: string }) {
        const currentValues = listStore.filtersValues[prop] ?? []
        const newValues = currentValues.filter((v) => v !== value)
        listStore.setFilters({ prop, value: newValues })
        listStore.fetch()
    }

    useTitle(title)

    return {
        // Store state
        items: computed(() => listStore.items),
        itemsCount: computed(() => listStore.itemsCount),
        loading: computed(() => listStore.loading),
        search: computed(() => listStore.search),
        filters: visibleFilters,
        filtersValues: computed(() => listStore.filtersValues),
        hasFilters: computed(() => visibleFilters.value.length > 0),
        hasSelectedFilters: computed(
            () => Object.keys(listStore.filtersValues).length > 0
        ),

        // UI state
        showFilters,

        // Methods
        setSearch: listStore.setSearch,
        openFilters,
        closeFilters,
        setFilters,
        replaceFilters,
        removeFilters,
        removeFilter
    }
}
