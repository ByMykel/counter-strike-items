<template>
    <BaseItemListView
        :query="query"
        title="Collectibles · Counter-Strike items"
    />
</template>

<script setup lang="ts">
import BaseItemListView from "../components/BaseItemListView.vue"
import CollectiblesService from "../services/CollectiblesService"

const query = CollectiblesService.query
</script>
