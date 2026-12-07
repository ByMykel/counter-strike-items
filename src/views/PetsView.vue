<template>
    <BaseItemListView
        :query="query"
        title="Pets - Counter-Strike items"
    />
</template>

<script setup lang="ts">
import BaseItemListView from "../components/BaseItemListView.vue"
import PetsService from "../services/PetsService"

const query = PetsService.query
</script>
