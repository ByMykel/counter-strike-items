<template>
    <span
        class="pointer-events-none absolute inset-0 m-auto block animate-spin rounded-full border-[1.5px] border-line border-t-mute"
        :class="small ? 'size-3' : 'size-4'"
        role="status"
        aria-label="Loading image"
    />
</template>

<script setup lang="ts">
defineProps<{ small?: boolean }>()
</script>
