<template>
    <BaseItemListView
        :query="query"
        title="Search · Counter-Strike items"
        label="Search everything"
        :has-search="false"
        :filter-transform="filterTransform"
    >
        <template #heading="{ view }">
            <SearchHeading
                :value="view.search.value"
                @search="view.setSearch($event)"
            />
        </template>
    </BaseItemListView>
</template>

<script setup lang="ts">
import BaseItemListView from "../components/BaseItemListView.vue"
import SearchHeading from "../components/SearchHeading.vue"
import HomeService from "../services/HomeService"
import { useDebug } from "../composables/useDebug"
import { Filter } from "../types"

const { isDebugMode } = useDebug()

const query = HomeService.query

const DEBUG_FILTERS = ["image_domain", "marketable"]

// Filter out debug filters when not in debug mode
function filterTransform(filters: Filter[]): Filter[] {
    if (isDebugMode.value) {
        return filters
    }
    return filters.filter((filter) => !DEBUG_FILTERS.includes(filter.prop))
}
</script>
