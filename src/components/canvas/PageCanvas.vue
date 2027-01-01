<script setup>
// Zeigt eine gestaltete Seite nur zum Anschauen (Buch und Vorschau).
// Füllt den umgebenden Kasten (der muss "relative" sein) und skaliert mit dessen Breite.
import { ref, computed, onBeforeUnmount } from 'vue'
import { VStage, VLayer } from '@/utils/konva'
import { useElementSize } from '@/composables/useElementSize'
import { PAGE_WIDTH, PAGES } from '@/utils/canvas'
import CanvasElement from '@/components/canvas/CanvasElement.vue'

const props = defineProps({
  elements: { type: Array, required: true },
  page: { type: Object, default: () => PAGES.entry }, // Format der Seite
  accent: { type: String, default: null }, // Seitenfarbe
})

const box = ref(null)
const { width, height } = useElementSize(box)
const scale = computed(() => width.value / PAGE_WIDTH)
const visible = computed(() => props.elements.filter(e => !e.hidden))

// Beim Umblättern bleibt die alte Seite für die Animation noch kurz sichtbar, Konva leert seine Zeichnung
// aber sofort. Deshalb vorher eine Kopie des Bildes hinlegen (sie verschwindet zusammen mit der Seite).
onBeforeUnmount(() => {
  const drawing = box.value.querySelector('canvas')
  if (!drawing?.width) return
  const copy = document.createElement('canvas')
  copy.width = drawing.width
  copy.height = drawing.height
  copy.style.cssText = 'position: absolute; inset: 0; width: 100%; height: 100%'
  copy.getContext('2d').drawImage(drawing, 0, 0)
  box.value.append(copy)
})
</script>

<template>
  <!-- runde Ecken auf allen Seiten, auch am Buchrücken (wie beim Punktepapier) -->
  <div ref="box" class="pointer-events-none absolute inset-0 overflow-hidden" :class="{ 'rounded-(--page-radius)': page.radius }">
    <!-- y: die Buchseite ist minim niedriger als A4, deshalb senkrecht zentrieren -->
    <VStage v-if="width && height" :config="{ width, height, listening: false }">
      <VLayer :config="{ scaleX: scale, scaleY: scale, y: (height - page.height * scale) / 2 }">
        <CanvasElement v-for="element in visible" :key="element.id" :element="element" :accent="accent" />
      </VLayer>
    </VStage>
  </div>
</template>
