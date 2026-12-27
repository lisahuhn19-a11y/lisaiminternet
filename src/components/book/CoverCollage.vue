<script setup>
// Die Kollage auf der Übersichtsseite einer Reise: 5 Felder wie in deiner Skizze.
// Im Buch nur anzeigen, im Reise-Editor (editable) auch Bilder wählen/entfernen.
import { focusStyle } from '@/utils/focus'

defineProps({
  images: { type: Array, default: () => [] }, // 5 Felder: { url, path } oder null
  editable: { type: Boolean, default: false },
})
// focus = Ausschnitt (Fokuspunkt) für dieses Feld wählen
const emit = defineEmits(['pick', 'remove', 'focus'])

// Form und Platzhalter-Farbe der 5 Felder (Berge, Lama, Kaktus, Flagge, Haus)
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
    <div v-for="(slot, i) in SLOTS" :key="i" :class="[slot.span, slot.color]" class="group relative overflow-hidden">
      <img v-if="images[i]" :src="images[i].url" alt="" class="absolute inset-0 size-full object-cover" :style="focusStyle(images[i])">

      <!-- nur im Editor -->
      <template v-if="editable">
        <button type="button" @click="emit('pick', i)"
          class="absolute inset-0 grid place-items-center text-sm transition"
          :class="images[i]
            ? 'text-white opacity-0 group-hover:bg-black/40 group-hover:opacity-100'
            : 'text-stone-500 hover:bg-black/5'">
          {{ images[i] ? 'Bild ersetzen' : '+ Bild' }}
        </button>
        <button v-if="images[i]" type="button" @click="emit('remove', i)" title="Bild entfernen"
          class="absolute top-1 right-1 grid size-6 place-items-center rounded-full bg-white/90 text-xs text-stone-600 hover:text-red-700">✕</button>
        <button v-if="images[i]" type="button" @click="emit('focus', i)" title="Ausschnitt wählen"
          class="absolute top-1 left-1 grid h-6 place-items-center rounded-full bg-white/90 px-2 text-xs text-stone-600 hover:text-[#765030]">Ausschnitt</button>
      </template>
    </div>
  </div>
</template>
