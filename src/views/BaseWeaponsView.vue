<template>
    <BaseItemListView
        :query="query"
        title="Base weapons · Counter-Strike items"
    />
</template>

<script setup lang="ts">
import BaseItemListView from "../components/BaseItemListView.vue"
import BaseWeaponsService from "../services/BaseWeaponsService"

const query = BaseWeaponsService.query
</script>
