<script setup>
// Eingabefeld, das beim Bearbeiten genau über dem Textfeld auf der Canvas liegt.
import { ref, onMounted, watch, nextTick } from 'vue'
import { FONTS } from '@/utils/fonts'
import { LINE_HEIGHT, resolveColor } from '@/utils/canvas'

const props = defineProps({
  element: { type: Object, required: true },
  scale: { type: Number, required: true }, // Seiten-Einheiten → Bildschirm-Pixel
  left: { type: Number, required: true }, // linke obere Ecke der Seite
  top: { type: Number, required: true },
  accent: { type: String, default: null },
})
const emit = defineEmits(['input', 'end'])

const field = ref(null)

// Höhe an den Text anpassen
function fitHeight() {
  field.value.style.height = 'auto'
  field.value.style.height = `${field.value.scrollHeight}px`
}

onMounted(() => {
  fitHeight()
  field.value.focus({ preventScroll: true })
  field.value.select()
})
watch(() => [props.element, props.scale], async () => {
  await nextTick()
  if (field.value) fitHeight()
}, { deep: true })
</script>

<template>
  <textarea ref="field" :value="element.text" rows="1" aria-label="Text bearbeiten"
    @input="emit('input', $event.target.value)" @blur="emit('end')" @keydown.esc.stop="emit('end')"
    class="absolute origin-top-left resize-none overflow-hidden border-0 bg-transparent p-0 outline-none" :style="{
      left: `${left + element.x * scale}px`,
      top: `${top + element.y * scale}px`,
      width: `${element.width * scale}px`,
      transform: `rotate(${element.rotation}deg)`,
      fontFamily: FONTS[element.font].family,
      fontSize: `${element.fontSize * scale}px`,
      lineHeight: LINE_HEIGHT,
      textAlign: element.align,
      color: resolveColor(element.color, accent),
    }"></textarea>
</template>
