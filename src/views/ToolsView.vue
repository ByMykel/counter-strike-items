<template>
    <BaseItemListView
        :query="query"
        title="Tools · Counter-Strike items"
    />
</template>

<script setup lang="ts">
import BaseItemListView from "../components/BaseItemListView.vue"
import ToolsService from "../services/ToolsService"

const query = ToolsService.query
</script>
