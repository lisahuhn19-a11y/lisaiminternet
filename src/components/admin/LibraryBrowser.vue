<script setup>
// Bibliotheks-Bilder einer Art als Raster, mit Farbfilter und Stichwort-Suche.
// Klick auf ein Bild meldet "select". Für die Bibliotheks-Seite und den Canvas-Editor.
import { ref, computed } from 'vue'
import { useLibraryStore } from '@/stores/library'
import ColorSelect from '@/components/admin/ColorSelect.vue'

const props = defineProps({
  type: { type: String, required: true }, // 'background' oder 'sticker'
})
defineEmits(['select'])

const library = useLibraryStore()
library.load()

const colors = ref([])
const search = ref('')

const ofType = computed(() => library.items.filter(i => i.type === props.type))

// Farben: eine der gewählten muss passen. Suche: jedes Wort muss in einem Stichwort vorkommen.
const filtered = computed(() => {
  const words = search.value.toLowerCase().split(/[\s,]+/).filter(Boolean)
  return ofType.value.filter(item =>
    (!colors.value.length || colors.value.some(c => item.colors.includes(c))) &&
    words.every(word => item.tags.some(tag => tag.includes(word)))
  )
})

const filterActive = computed(() => colors.value.length > 0 || search.value.trim() !== '')

function resetFilter() {
  colors.value = []
  search.value = ''
}
</script>

<template>
  <div>
    <div class="flex flex-wrap items-center gap-4">
      <input v-model="search" type="search" placeholder="Stichwort suchen …" aria-label="Stichwort suchen"
        class="w-56 rounded border border-stone-300 bg-white px-3 py-2 focus:border-stone-500 focus:outline-none">
      <ColorSelect v-model="colors" />
      <button v-if="filterActive" type="button" @click="resetFilter" class="text-sm text-[#765030] hover:underline">
        Filter zurücksetzen
      </button>
    </div>

    <p v-if="library.error" class="mt-4 text-sm text-red-700">
      Die Bibliothek konnte nicht geladen werden: {{ library.error }}
    </p>
    <p v-else-if="!library.loaded" class="mt-4 text-stone-500">Wird geladen …</p>
    <p v-else-if="!ofType.length" class="mt-4 text-sm text-stone-400">Noch keine Bilder</p>
    <p v-else-if="!filtered.length" class="mt-4 text-sm text-stone-400">Nichts gefunden</p>

    <!-- Spalten passen sich der verfügbaren Breite an -->
    <div v-else class="mt-4 grid grid-cols-[repeat(auto-fill,minmax(7rem,1fr))] gap-3">
      <button v-for="item in filtered" :key="item.id" type="button" @click="$emit('select', item)"
        :title="item.tags.join(', ')" :aria-label="item.tags.join(', ') || 'Bild ohne Stichwörter'"
        class="aspect-square cursor-pointer overflow-hidden rounded-lg border border-stone-200 bg-stone-50 hover:border-[#765030]">
        <img :src="item.url" alt="" loading="lazy" class="size-full"
          :class="type === 'sticker' ? 'object-contain p-2' : 'object-cover'">
      </button>
    </div>
  </div>
</template>
