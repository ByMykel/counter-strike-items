import { ref, shallowRef, watch } from "vue"
import { defineStore } from "pinia"
import { useRoute } from "vue-router"

import { CSItem, ItemDetail } from "../types/index"
import { lookupItem } from "../services/ItemLookupService"

export const useItemDetailStore = defineStore("item-detail", () => {
    const route = useRoute()

    const selected = ref<ItemDetail>()
    // Source data of the selected item (for specs and debug).
    const raw = shallowRef<CSItem>({ id: "", name: "" })
    const loading = ref(false)

    let request = 0

    async function getItemDetails(id: string) {
        const current = ++request
        loading.value = true

        try {
            const result = await lookupItem(id)
            if (current !== request) return // a newer item was requested

            if (!result) console.warn(`Item with id "${id}" not found`)
            selected.value = result?.selected
            raw.value = result?.raw ?? { id: "", name: "" }
        } catch (error) {
            console.error(error)
            if (current === request) selected.value = undefined
        } finally {
            if (current === request) loading.value = false
        }
    }

    function deleteItem() {
        selected.value = undefined
        loading.value = false
    }

    // The item route is the single source of truth for what is selected.
    watch(
        () => (route.name === "item" ? String(route.params.id) : null),
        (id) => {
            if (id && id !== selected.value?.id) getItemDetails(id)
        },
        { immediate: true }
    )

    return {
        selected,
        raw,
        loading,

        getItemDetails,
        deleteItem
    }
})
