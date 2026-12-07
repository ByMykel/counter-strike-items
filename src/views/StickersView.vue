<template>
    <BaseItemListView
        :query="query"
        title="Stickers · Counter-Strike items"
    />
</template>

<script setup lang="ts">
import BaseItemListView from "../components/BaseItemListView.vue"
import StickersService from "../services/StickersService"

const query = StickersService.query
</script>
