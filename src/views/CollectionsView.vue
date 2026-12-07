<template>
    <BaseItemListView
        :query="query"
        title="Collections · Counter-Strike items"
    />
</template>

<script setup lang="ts">
import BaseItemListView from "../components/BaseItemListView.vue"
import CollectionsService from "../services/CollectionsService"

const query = CollectionsService.query
</script>
