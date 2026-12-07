<template>
    <div class="relative grid h-8 w-11 shrink-0 place-items-center">
        <ImageSpinner
            v-if="isLoading"
            small
        />
        <img
            class="max-h-full max-w-full object-contain transition-opacity"
            :class="{ 'opacity-0': isLoading }"
            :src="src"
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

defineProps<{
    src: string
    alt: string
}>()

const isLoading = ref(true)
</script>
