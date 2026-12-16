<template>
    <BaseItemListView
        :query="query"
        title="Pets · Counter-Strike items"
        label="Pets"
    >
        <template #heading="{ view }">
            <TypeTabs
                :view="view"
                :service="PetsService"
                prop="breed"
            />
        </template>
    </BaseItemListView>
</template>

<script setup lang="ts">
import BaseItemListView from "../components/BaseItemListView.vue"
import TypeTabs from "../components/TypeTabs.vue"
import PetsService from "../services/PetsService"

const query = PetsService.query
</script>
