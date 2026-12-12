<template>
    <a
        :href="video"
        target="_blank"
        rel="noopener"
        class="group flex flex-col"
    >
        <span
            class="relative block aspect-video w-full overflow-hidden rounded-xl bg-card"
        >
            <ImageSpinner v-if="!imageLoaded" />
            <img
                :src="thumbnail"
                :alt="name"
                class="size-full object-cover transition-[opacity,filter] group-hover:brightness-95"
                :class="imageLoaded ? 'opacity-100' : 'opacity-0'"
                loading="lazy"
                @load="imageLoaded = true"
                @error="imageLoaded = true"
            >
        </span>
        <span class="flex items-baseline justify-between gap-3 px-1 pb-2 pt-2">
            <span
                class="truncate text-[13px] font-medium"
                :title="name"
            >{{
                name
            }}</span>
            <span
                class="flex shrink-0 items-center gap-1 text-mute opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
            >Watch<ArrowUpRightIcon class="size-3.5" /></span>
        </span>
    </a>
</template>

<script setup lang="ts">
import { ref } from "vue"
import { ArrowUpRightIcon } from "@heroicons/vue/20/solid"
import ImageSpinner from "./ImageSpinner.vue"

defineProps<{
    name: string
    video: string
    thumbnail: string
}>()

const imageLoaded = ref(false)
</script>
