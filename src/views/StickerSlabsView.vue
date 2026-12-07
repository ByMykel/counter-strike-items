<template>
    <BaseItemListView
        :query="query"
        title="Sticker slabs - Counter-Strike items"
    />
</template>

<script setup lang="ts">
import BaseItemListView from "../components/BaseItemListView.vue"
import StickerSlabsService from "../services/StickerSlabsService"

const query = StickerSlabsService.query
</script>
