<template>
    <a
        :href="url"
        target="_blank"
        rel="noopener"
        class="inline-flex items-center gap-1 text-[13px] underline decoration-soft underline-offset-[3px] hover:decoration-ink"
    >
        Source: {{ host }}
        <ArrowTopRightOnSquareIcon
            class="size-3.5"
            aria-hidden="true"
        />
    </a>
</template>

<script setup lang="ts">
import { computed } from "vue"
import { ArrowTopRightOnSquareIcon } from "@heroicons/vue/20/solid"

const props = defineProps<{ url: string }>()

const host = computed(() => {
    try {
        return new URL(props.url).hostname.replace(/^www\./, "")
    } catch {
        return props.url
    }
})
</script>
