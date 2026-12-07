import { ref, shallowRef, computed, onMounted } from "vue"
import { useRoute, useRouter, type LocationQuery } from "vue-router"
import { useTitle } from "../composable/useTitle"
import type { CSItem, Filter, FilterValues, QueryFunction } from "../types"

interface UseItemListViewOptions {
    query: QueryFunction
    title: string
    filterTransform?: (filters: Filter[]) => Filter[]
}

/** Search text and filters from the URL (`?q=…&weapon=a&weapon=b`). */
function readQuery(query: LocationQuery) {
    const search = typeof query.q === "string" ? query.q : ""
    const filters: FilterValues = {}
    for (const [key, value] of Object.entries(query)) {
        if (key === "q" || !value) continue
        const values = (Array.isArray(value) ? value : value.split(",")).filter(
            (v): v is string => typeof v === "string" && v !== ""
        )
        if (values.length) filters[key] = values
    }
    return { search, filters }
}

/**
 * State of one list page (search, filters, results), kept in sync with the
 * URL so a filtered list can be shared. Lives and dies with the page.
 */
export function useItemListView({
    query,
    title,
    filterTransform
}: UseItemListViewOptions) {
    const route = useRoute()
    const router = useRouter()

    const loading = ref(false)
    const search = ref("")
    // Full filtered list; the grid renders it progressively.
    const items = shallowRef<CSItem[]>([])
    const allFilters = shallowRef<Filter[]>([])
    const filtersValues = ref<FilterValues>({})
    const showFilters = ref(false)

    // Ignore results of a request that a newer one has replaced.
    let requestId = 0
    async function fetch() {
        const id = ++requestId
        loading.value = true
        items.value = []
        try {
            const result = await query({
                search: search.value,
                filters: filtersValues.value
            })
            if (id !== requestId) return
            items.value = result.items
            allFilters.value = result.filters
        } catch (error) {
            console.error(error instanceof Error ? error.message : error)
        } finally {
            if (id === requestId) loading.value = false
        }
    }

    // URL is rebuilt from scratch so removed filters leave it too.
    function syncUrl() {
        const next: Record<string, string | string[]> = {}
        if (search.value) next.q = search.value
        for (const [key, values] of Object.entries(filtersValues.value)) {
            if (values.length) next[key] = values
        }
        router.push({ query: next })
    }

    function update(change: () => void) {
        change()
        syncUrl()
        fetch()
    }

    function setValues(prop: string, values: string[]) {
        const next = { ...filtersValues.value }
        if (values.length) next[prop] = values
        else delete next[prop]
        filtersValues.value = next
    }

    onMounted(() => {
        const fromUrl = readQuery(route.query)
        search.value = fromUrl.search
        filtersValues.value = fromUrl.filters
        fetch()
    })

    const filters = computed(() =>
        filterTransform ? filterTransform(allFilters.value) : allFilters.value
    )

    useTitle(title)

    return {
        items,
        itemsCount: computed(() => items.value.length),
        loading,
        search,
        filters,
        filtersValues,
        hasFilters: computed(() => filters.value.length > 0),
        hasSelectedFilters: computed(
            () => Object.keys(filtersValues.value).length > 0
        ),
        showFilters,

        setSearch: (text: string) => update(() => (search.value = text)),
        setFilters: ({ prop, value }: { prop: string; value: string[] }) =>
            update(() => setValues(prop, value)),
        // Several filters at once, one fetch
        replaceFilters: (values: FilterValues) =>
            update(() =>
                Object.entries(values).forEach(([prop, value]) =>
                    setValues(prop, value)
                )
            ),
        removeFilter: ({ prop, value }: { prop: string; value: string }) =>
            update(() =>
                setValues(
                    prop,
                    (filtersValues.value[prop] ?? []).filter((v) => v !== value)
                )
            ),
        removeFilters: () => update(() => (filtersValues.value = {})),
        openFilters: () => (showFilters.value = true),
        closeFilters: () => (showFilters.value = false)
    }
}

export type ItemListView = ReturnType<typeof useItemListView>
