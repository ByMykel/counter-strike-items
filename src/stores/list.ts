import { onUnmounted, onMounted, ref } from "vue"
import { defineStore, getActivePinia, type Pinia } from "pinia"
import { useRoute, useRouter } from "vue-router"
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

export const createListStore =
    ({ query }: { query: QueryFunction }) =>
    (id: string) =>
        defineStore(`list/${id}`, () => {
            const route = useRoute()
            const router = useRouter()

            const loading = ref<boolean>(false)
            const search = ref<string>("")
            // Full filtered list; the view renders it progressively.
            const items = ref<CSItem[]>([])
            const itemsCount = ref<number>(0)
            const filters = ref<Filter[]>([])
            const filtersValues = ref<{ [prop: string]: string[] }>({})

            async function fetch() {
                loading.value = true
                reset()
                try {
                    const { items: newItems, filters: newFilters } =
                        await query({
                            search: search.value,
                            filters: filtersValues.value
                        })
                    items.value = newItems
                    itemsCount.value = newItems.length
                    filters.value = newFilters ?? []
                } catch (error) {
                    console.error(
                        error instanceof Error
                            ? error.message
                            : "An unknown error occurred"
                    )
                } finally {
                    loading.value = false
                }
            }

            function setSearch(newSearch: string) {
                search.value = newSearch
                fetch()
                saveSearchQueryParam()
            }

            function setFilters({
                prop,
                value
            }: {
                prop: string
                value: string[]
            }) {
                if (value.length === 0) {
                    delete filtersValues.value[prop]
                } else {
                    filtersValues.value[prop] = value
                }
                saveSearchQueryParam()
            }

            function removeFilters() {
                filtersValues.value = {}
                saveSearchQueryParam()
            }

            function reset() {
                items.value = []
                itemsCount.value = 0
            }

            function saveSearchQueryParam() {
                // Rebuilt from scratch so removed filters leave the URL too.
                const query: Record<string, string | string[]> = {}
                if (search.value.length) query.q = search.value
                Object.entries(filtersValues.value).forEach(([key, values]) => {
                    if (values.length) query[key] = values
                })

                router.push({ query })
            }

            onMounted(() => {
                filtersValues.value = {}
                search.value = ""

                // Restore search and filters from current route
                const searchQuery =
                    typeof route.query.q === "string" ? route.query.q : ""
                search.value = searchQuery

                // Restore filters from URL
                Object.entries(route.query).forEach(([key, value]) => {
                    if (key !== "q" && value) {
                        if (typeof value === "string") {
                            filtersValues.value[key] = value.includes(",")
                                ? value.split(",")
                                : [value]
                        } else if (Array.isArray(value)) {
                            filtersValues.value[key] = value as string[]
                        }
                    }
                })

                fetch()
            })

            onUnmounted(() => {
                // `_s` is Pinia's internal registry of active stores; it isn't
                // part of the public type, so narrow it explicitly.
                const pinia = getActivePinia() as
                    | (Pinia & {
                          _s?: Map<
                              string,
                              { $id: string; $dispose: () => void }
                          >
                      })
                    | undefined
                pinia?._s?.forEach((store) => {
                    if (store.$id === `list/${id}`) {
                        store.$dispose()
                        setSearch("")
                    }
                })
                // For some reason, the query is not being removed when the store is disposed
                if (route.name !== "item" && Object.keys(route.query).length) {
                    router.replace({ query: {} })
                }
            })

            return {
                items,
                itemsCount,
                search,
                loading,
                filters,
                filtersValues,

                fetch,
                setSearch,
                setFilters,
                removeFilters
            }
        })
