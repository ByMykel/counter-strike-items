<template>
    <BaseItemListView
        :query="query"
        title="Cases &amp; capsules · Counter-Strike items"
        label="Cases &amp; capsules"
    >
        <template #heading="{ view }">
            <TypeTabs
                :view="view"
                :service="CratesService"
                prop="type"
            />
        </template>
    </BaseItemListView>
</template>

<script setup lang="ts">
import BaseItemListView from "../components/BaseItemListView.vue"
import TypeTabs from "../components/TypeTabs.vue"
import CratesService from "../services/CratesService"

const query = CratesService.query
</script>
