<script setup>
// Frühere Kollage einer Reise: 5 feste Felder. Nur noch zum Anzeigen für Reisen,
// die noch nicht mit dem Canvas-Editor gestaltet wurden (dort wird sie übernommen, siehe collage.js).
import { focusStyle } from '@/utils/focus'

defineProps({
  images: { type: Array, required: true }, // 5 Felder: { url, path } oder null
})

// Form und Platzhalter-Farbe der 5 Felder
const SLOTS = [
  { span: 'col-span-2', color: 'bg-stone-200' },
  { span: '',           color: 'bg-stone-300' },
  { span: 'row-span-2', color: 'bg-stone-300' },
  { span: 'col-span-2', color: 'bg-stone-200' },
  { span: 'col-span-2', color: 'bg-stone-300' },
]
</script>

<template>
  <div class="grid aspect-square grid-cols-3 grid-rows-3 gap-1">
    <div v-for="(slot, i) in SLOTS" :key="i" :class="[slot.span, slot.color]" class="relative overflow-hidden">
      <img v-if="images[i]" :src="images[i].url" alt="" class="absolute inset-0 size-full object-cover" :style="focusStyle(images[i])">
    </div>
  </div>
</template>
