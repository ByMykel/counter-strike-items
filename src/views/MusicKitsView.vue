<template>
    <BaseItemListView
        :query="query"
        title="Music kits - Counter-Strike items"
    />
</template>

<script setup lang="ts">
import BaseItemListView from "../components/BaseItemListView.vue"
import MusicKitsService from "../services/MusicKitsService"

const query = MusicKitsService.query
</script>
