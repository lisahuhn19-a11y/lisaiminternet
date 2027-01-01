<script setup>
// Ebenen-Liste: oben = vorne. Sortieren per Ziehen oder ↑↓, ausblenden, sperren.
import { ref, computed } from 'vue'
import { elementName } from '@/utils/canvas'

const props = defineProps({
  elements: { type: Array, required: true },
  selectedId: { type: String, default: null },
})
// move: id und neue Stelle in "elements". toggle: id und 'hidden' oder 'locked'
const emit = defineEmits(['select', 'move', 'toggle'])

// "elements" ist von hinten nach vorne sortiert, die Liste zeigt es umgekehrt
const layers = computed(() => [...props.elements].reverse())
const indexOf = id => props.elements.findIndex(e => e.id === id)

// Kann die Ebene noch tiefer? (der Hintergrund bleibt immer ganz unten)
function canMoveDown(id) {
  const index = indexOf(id)
  return index > 0 && props.elements[index - 1].type !== 'background'
}

// --- Ziehen ---
const draggedId = ref(null)
const overId = ref(null)

function onDrop(targetId) {
  if (draggedId.value && draggedId.value !== targetId) emit('move', draggedId.value, indexOf(targetId))
  draggedId.value = null
  overId.value = null
}
</script>

<template>
  <p v-if="!layers.length" class="text-sm text-stone-400">Noch keine Elemente</p>
  <ul v-else class="space-y-1">
    <li v-for="layer in layers" :key="layer.id" :draggable="layer.type !== 'background'"
      @dragstart="draggedId = layer.id" @dragend="draggedId = overId = null"
      @dragover.prevent="overId = layer.id" @drop.prevent="onDrop(layer.id)"
      class="flex items-center gap-1 rounded border p-1"
      :class="[
        layer.id === selectedId ? 'border-[#765030] bg-stone-100' : 'border-transparent hover:bg-stone-50',
        { 'opacity-40': layer.id === draggedId, 'ring-2 ring-[#765030]/50': draggedId && layer.id === overId },
      ]">
      <button type="button" @click="emit('select', layer.id)" class="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left"
        :class="{ 'opacity-40': layer.hidden }">
        <span v-if="layer.type === 'text'" class="grid size-8 shrink-0 place-items-center rounded bg-stone-100 font-serif text-lg">T</span>
        <img v-else :src="layer.url" alt="" draggable="false" class="size-8 shrink-0 rounded bg-stone-100 object-contain">
        <span class="truncate text-sm">{{ elementName(layer) }}</span>
      </button>

      <template v-if="layer.type !== 'background'">
        <button type="button" class="icon" title="nach vorne" aria-label="nach vorne"
          :disabled="indexOf(layer.id) === elements.length - 1" @click="emit('move', layer.id, indexOf(layer.id) + 1)">↑</button>
        <button type="button" class="icon" title="nach hinten" aria-label="nach hinten"
          :disabled="!canMoveDown(layer.id)" @click="emit('move', layer.id, indexOf(layer.id) - 1)">↓</button>
      </template>

      <button type="button" class="icon" @click="emit('toggle', layer.id, 'hidden')" :aria-pressed="layer.hidden"
        :title="layer.hidden ? 'einblenden' : 'ausblenden'" :aria-label="layer.hidden ? 'einblenden' : 'ausblenden'">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="size-4">
          <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" />
          <path v-if="layer.hidden" d="M4 4l16 16" />
        </svg>
      </button>
      <button type="button" class="icon" @click="emit('toggle', layer.id, 'locked')" :aria-pressed="layer.locked"
        :class="{ 'text-[#765030]': layer.locked }"
        :title="layer.locked ? 'entsperren' : 'sperren'" :aria-label="layer.locked ? 'entsperren' : 'sperren'">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="size-4">
          <rect x="5" y="11" width="14" height="10" rx="2" />
          <path :d="layer.locked ? 'M8 11V7a4 4 0 0 1 8 0v4' : 'M8 11V7a4 4 0 0 1 7.5-2'" />
        </svg>
      </button>
    </li>
  </ul>
</template>

<style scoped>
@reference "@/assets/main.css";

.icon {
  @apply grid size-6 shrink-0 cursor-pointer place-items-center rounded text-stone-500 hover:bg-stone-200 disabled:cursor-default disabled:opacity-25;
}
</style>
