<template>
    <div class="relative grid h-8 w-11 shrink-0 place-items-center">
        <ImageSpinner
            v-if="isLoading"
            small
        />
        <img
            class="absolute inset-0 size-full object-contain transition-opacity"
            :class="{ 'opacity-0': isLoading }"
            :src="steamImage(src, 62)"
            :alt="alt"
            loading="lazy"
            @load="isLoading = false"
            @error="isLoading = false"
        >
    </div>
</template>

<script setup lang="ts">
import { ref } from "vue"
import ImageSpinner from "./ImageSpinner.vue"
import { steamImage } from "../utils/steamImage"

defineProps<{
    src: string
    alt: string
}>()

const isLoading = ref(true)
</script>
