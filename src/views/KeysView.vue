<template>
    <BaseItemListView
        :query="query"
        title="Keys - Counter-Strike items"
    />
</template>

<script setup lang="ts">
import BaseItemListView from "../components/BaseItemListView.vue"
import KeysService from "../services/KeysService"

const query = KeysService.query
</script>
