<template>
    <BaseItemListView
        :query="query"
        title="Patches - Counter-Strike items"
    />
</template>

<script setup lang="ts">
import BaseItemListView from "../components/BaseItemListView.vue"
import PatchesService from "../services/PatchesService"

const query = PatchesService.query
</script>
