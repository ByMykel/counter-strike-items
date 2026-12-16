<template>
    <BaseItemListView
        :query="query"
        title="Collectibles · Counter-Strike items"
        label="Collectibles"
    >
        <template #heading="{ view }">
            <TypeTabs
                :view="view"
                :service="CollectiblesService"
                prop="type"
            />
        </template>
    </BaseItemListView>
</template>

<script setup lang="ts">
import BaseItemListView from "../components/BaseItemListView.vue"
import TypeTabs from "../components/TypeTabs.vue"
import CollectiblesService from "../services/CollectiblesService"

const query = CollectiblesService.query
</script>
