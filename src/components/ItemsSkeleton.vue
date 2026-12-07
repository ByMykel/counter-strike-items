<template>
    <div
        v-for="index in numberItems"
        :key="`skeleton-${index}`"
        class="aspect-[1/1.02] animate-pulse rounded-xl bg-card"
    />
</template>

<script setup lang="ts">
withDefaults(
    defineProps<{
        numberItems?: number
    }>(),
    {
        numberItems: 30
    }
)
</script>
