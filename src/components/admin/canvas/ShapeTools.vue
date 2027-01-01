<script setup>
// Werkzeug "Formen": Form, Rahmen und Farben des ausgewählten Bildes.
import { SHAPES } from '@/utils/shapes'
import ShapePicker from '@/components/admin/canvas/ShapePicker.vue'
import ColorField from '@/components/admin/canvas/ColorField.vue'

defineProps({
  element: { type: Object, required: true },
  accent: { type: String, default: null },
})
// preview: geänderte Werte zum Anschauen. commit: Änderung ist fertig
const emit = defineEmits(['shape', 'preview', 'commit'])
</script>

<template>
  <div class="space-y-5">
    <ShapePicker :selected="element.shape || 'rect'" @select="emit('shape', $event)" />

    <!-- nur Briefmarke und Polaroid -->
    <ColorField v-if="SHAPES[element.shape]?.frame" :label="`Farbe ${SHAPES[element.shape].label}`"
      :color="element.frameColor || SHAPES[element.shape].frameColor" :accent="accent"
      @preview="emit('preview', { frameColor: $event })" @commit="emit('commit')" />

    <div>
      <label class="block">
        <span class="text-sm text-stone-600">Rahmen
          <span class="text-stone-400">{{ element.borderWidth ? Math.round(element.borderWidth) : 'keiner' }}</span>
        </span>
        <input type="range" min="0" max="40" step="1" :value="element.borderWidth || 0"
          @input="emit('preview', { borderWidth: Number($event.target.value) })" @change="emit('commit')"
          class="mt-1 w-full cursor-pointer accent-[#765030]">
      </label>
      <ColorField v-if="element.borderWidth" class="mt-2" label="Rahmenfarbe"
        :color="element.borderColor || '#765030'" :accent="accent"
        @preview="emit('preview', { borderColor: $event })" @commit="emit('commit')" />
    </div>
  </div>
</template>
