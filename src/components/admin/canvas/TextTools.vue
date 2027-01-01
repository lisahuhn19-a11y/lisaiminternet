<script setup>
// Werkzeug "Text": Schrift, Grösse, Farbe und Ausrichtung des ausgewählten Textfelds.
import { FONTS } from '@/utils/fonts'
import ColorField from '@/components/admin/canvas/ColorField.vue'

defineProps({
  element: { type: Object, required: true },
  accent: { type: String, default: null },
})
// preview: geänderte Werte zum Anschauen. commit: Änderung ist fertig
const emit = defineEmits(['preview', 'commit'])

const ALIGNMENTS = { left: 'links', center: 'Mitte', right: 'rechts' }

function set(changes) {
  emit('preview', changes)
  emit('commit')
}

function onSizeInput(event) {
  const size = Number(event.target.value)
  if (size >= 10 && size <= 400) emit('preview', { fontSize: size })
}
</script>

<template>
  <div class="space-y-5">
    <div>
      <p class="text-sm text-stone-600">Schrift</p>
      <div class="mt-1 space-y-1">
        <button v-for="(font, id) in FONTS" :key="id" type="button" @click="set({ font: id })" :aria-pressed="element.font === id"
          class="block w-full cursor-pointer rounded border px-3 py-1 text-left text-xl hover:bg-stone-50"
          :class="element.font === id ? 'border-[#765030] bg-stone-100' : 'border-stone-200'"
          :style="{ fontFamily: font.family }">{{ font.label }}</button>
      </div>
    </div>

    <label class="block">
      <span class="text-sm text-stone-600">Grösse</span>
      <input type="number" min="10" max="400" :value="Math.round(element.fontSize)" @input="onSizeInput" @change="emit('commit')"
        class="mt-1 w-full rounded border border-stone-300 px-3 py-2 focus:border-stone-500 focus:outline-none">
    </label>

    <ColorField label="Textfarbe" :color="element.color" :accent="accent"
      @preview="emit('preview', { color: $event })" @commit="emit('commit')" />

    <div>
      <p class="text-sm text-stone-600">Ausrichtung</p>
      <div class="mt-1 flex gap-1">
        <button v-for="(label, id) in ALIGNMENTS" :key="id" type="button" @click="set({ align: id })" :aria-pressed="element.align === id"
          class="flex-1 cursor-pointer rounded border px-2 py-1 text-sm hover:bg-stone-50"
          :class="element.align === id ? 'border-[#765030] bg-stone-100' : 'border-stone-200'">{{ label }}</button>
      </div>
    </div>
  </div>
</template>
