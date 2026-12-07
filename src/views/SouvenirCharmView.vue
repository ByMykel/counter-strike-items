<template>
    <BaseItemListView
        :query="query"
        title="Souvenir charms · Counter-Strike items"
    />
</template>

<script setup lang="ts">
import BaseItemListView from "../components/BaseItemListView.vue"
import SouvenirCharmService from "../services/SouvenirCharmService"

const query = SouvenirCharmService.query
</script>
