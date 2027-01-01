<script setup>
// Formen zum Anklicken. Die kleinen Bilder zeigen ungefähr, wie das Ergebnis aussieht.
import { SHAPES } from '@/utils/shapes'

defineProps({
  selected: { type: String, default: null },
})
defineEmits(['select'])
</script>

<template>
  <div class="grid grid-cols-3 gap-2">
    <button v-for="(shape, id) in SHAPES" :key="id" type="button" @click="$emit('select', id)"
      :aria-pressed="selected === id"
      class="flex cursor-pointer flex-col items-center gap-1 rounded border p-2 text-xs hover:bg-stone-50"
      :class="selected === id ? 'border-[#765030] bg-stone-100' : 'border-stone-200'">
      <svg viewBox="0 0 40 40" class="size-10 fill-stone-400" aria-hidden="true">
        <rect v-if="id === 'rect'" x="3" y="8" width="34" height="24" />
        <rect v-else-if="id === 'square'" x="6" y="6" width="28" height="28" />
        <rect v-else-if="id === 'rounded'" x="3" y="8" width="34" height="24" rx="6" />
        <circle v-else-if="id === 'circle'" cx="20" cy="20" r="15" />
        <path v-else-if="id === 'heart'" d="M20 12C18 7 14 5 11 5 6 5 3 9 3 14c0 9 9 14 17 22 8-8 17-13 17-22 0-5-3-9-8-9-3 0-7 2-9 7Z" />
        <template v-else-if="id === 'stamp'">
          <rect x="5" y="7" width="30" height="26" fill="white" stroke="#a8a29e" stroke-width="3" stroke-dasharray="0 4" stroke-linecap="round" />
          <rect x="9" y="11" width="22" height="18" />
        </template>
        <template v-else>
          <rect x="6" y="3" width="28" height="34" fill="white" stroke="#a8a29e" />
          <rect x="9" y="6" width="22" height="22" />
        </template>
      </svg>
      {{ shape.label }}
    </button>
  </div>
</template>
