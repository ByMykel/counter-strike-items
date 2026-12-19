<template>
    <section
        v-for="index in numberStories"
        :key="`story-skeleton-${index}`"
        class="grid border-t border-line lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]"
    >
        <div class="animate-pulse px-4 pb-3 pt-6 sm:px-7 lg:pb-6">
            <div class="h-4 w-full max-w-[60ch] rounded-sm bg-card" />
            <div class="mt-2 h-4 w-full max-w-[60ch] rounded-sm bg-card" />
            <div class="mt-2 h-4 w-3/5 rounded-sm bg-card" />
            <div class="mt-4 h-3.5 w-24 rounded-sm bg-card" />
        </div>
        <div class="grid grid-cols-2 content-start gap-2 p-2 md:grid-cols-3">
            <ItemsSkeleton :number-items="3" />
        </div>
    </section>
</template>

<script setup lang="ts">
import ItemsSkeleton from "./ItemsSkeleton.vue"

withDefaults(
    defineProps<{
        numberStories?: number
    }>(),
    {
        numberStories: 3
    }
)
</script>
