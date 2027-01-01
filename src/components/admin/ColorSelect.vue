<script setup>
// Farbpalette zum Anklicken, mehrere Farben möglich. v-model = Liste von Farb-ids, z.B. ['braun', 'beige']
import { PALETTE } from '@/utils/colors'

const selected = defineModel({ type: Array, required: true })

function toggle(id) {
  selected.value = selected.value.includes(id)
    ? selected.value.filter(c => c !== id)
    : [...selected.value, id]
}
</script>

<template>
  <div class="flex flex-wrap gap-2">
    <button v-for="color in PALETTE" :key="color.id" type="button" @click="toggle(color.id)"
      :title="color.label" :aria-label="color.label" :aria-pressed="selected.includes(color.id)"
      class="size-6 cursor-pointer rounded-full border border-stone-300"
      :class="{ 'ring-2 ring-[#765030] ring-offset-2': selected.includes(color.id) }"
      :style="{ background: color.hex }"></button>
  </div>
</template>
