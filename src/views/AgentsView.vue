<template>
    <BaseItemListView
        :query="query"
        title="Agents · Counter-Strike items"
    />
</template>

<script setup lang="ts">
import BaseItemListView from "../components/BaseItemListView.vue"
import AgentsService from "../services/AgentsService"

const query = AgentsService.query
</script>
