<template>
    <BaseItemListView
        :query="query"
        title="Highlights · Counter-Strike items"
        label="Highlights"
        is-video
    >
        <template #heading="{ view }">
            <TypeTabs
                :view="view"
                :service="HighlightsService"
                prop="tournament_event"
            />
        </template>
    </BaseItemListView>
</template>

<script setup lang="ts">
import BaseItemListView from "../components/BaseItemListView.vue"
import TypeTabs from "../components/TypeTabs.vue"
import HighlightsService from "../services/HighlightsService"

const query = HighlightsService.query
</script>
