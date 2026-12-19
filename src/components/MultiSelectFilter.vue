<template>
    <div>
        <input
            v-if="options.length > STEP"
            v-model="search"
            class="mb-2 w-full rounded-lg border-0 bg-card px-3 py-2 text-[13px] text-ink placeholder:text-mute focus:ring-1 focus:ring-ink"
            type="text"
            :placeholder="`Search ${options.length} options`"
        >
        <label
            v-for="option in shown"
            :key="String(option.id)"
            class="flex cursor-pointer items-center gap-2.5 rounded-md px-1 py-1.5 hover:bg-tint"
        >
            <input
                type="checkbox"
                class="size-4 rounded-sm border-soft text-ink focus:ring-ink focus:ring-offset-0"
                :value="String(option.id)"
                :checked="isSelected(String(option.id))"
                @change="toggleOption(String(option.id))"
            >
            <span class="truncate">{{ option.name }}</span>
        </label>
        <p
            v-if="!filteredOptions.length"
            class="px-1 py-1.5 text-mute"
        >
            No matches
        </p>
        <button
            v-if="remaining > 0"
            type="button"
            class="mt-1 px-1 py-1.5 text-mute hover:text-ink"
            @click="count += STEP * 2"
        >
            Show {{ Math.min(STEP * 2, remaining) }} more
            <span class="text-soft">· {{ remaining }} left</span>
        </button>
    </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from "vue"
import { FilterOption } from "../types"

const STEP = 8

const props = defineProps<{
    options: FilterOption[]
    values: string[]
}>()

const emit = defineEmits(["update:values"])

const search = ref("")
const count = ref(STEP)
const pinned = ref(new Set(props.values))
watch(search, () => {
    count.value = STEP
    pinned.value = new Set(props.values)
})

const filteredOptions = computed(() => {
    const q = search.value.toLocaleLowerCase()
    const matches = props.options.filter((option) =>
        option.name.toLocaleLowerCase().includes(q)
    )
    const isPinned = (o: FilterOption) => pinned.value.has(String(o.id))
    return [...matches.filter(isPinned), ...matches.filter((o) => !isPinned(o))]
})

const shown = computed(() => filteredOptions.value.slice(0, count.value))
const remaining = computed(
    () => filteredOptions.value.length - shown.value.length
)

const toggleOption = (id: string) => {
    const selected = isSelected(id)
        ? props.values.filter((v) => v !== id)
        : [...props.values, id]
    emit("update:values", selected)
}

const isSelected = (id: string) => {
    return props.values.includes(id)
}
</script>
