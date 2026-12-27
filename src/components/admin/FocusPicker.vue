<script setup>
// Zeigt das ganze Bild. Ein Klick setzt den Fokuspunkt (die Stelle, die beim Zuschneiden sichtbar bleibt).
const props = defineProps({
  image: { type: Object, required: true }, // { url, focusX, focusY }
})
const emit = defineEmits(['update'])

// Klickposition im Bild in Prozent umrechnen (0–100, gerundet)
function onClick(event) {
  const rect = event.currentTarget.getBoundingClientRect()
  const clamp = v => Math.min(100, Math.max(0, Math.round(v)))
  emit('update', {
    focusX: clamp(((event.clientX - rect.left) / rect.width) * 100),
    focusY: clamp(((event.clientY - rect.top) / rect.height) * 100),
  })
}
</script>

<template>
  <div class="mt-2">
    <p class="mb-1 text-xs text-stone-500">Klick auf die wichtigste Stelle im Bild</p>
    <!-- inline-block: der Rahmen ist genau so gross wie das Bild, damit die Prozente stimmen -->
    <div class="relative inline-block max-w-full rounded bg-stone-100 align-top">
      <img :src="props.image.url" alt="" @click="onClick" draggable="false"
        class="block max-h-[260px] max-w-full cursor-crosshair rounded object-contain select-none">
      <!-- Marker für den aktuellen Fokuspunkt -->
      <span class="pointer-events-none absolute size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white shadow-[0_0_0_1px_rgba(0,0,0,0.4),0_2px_6px_rgba(0,0,0,0.5)]"
        :style="{ left: `${props.image.focusX ?? 50}%`, top: `${props.image.focusY ?? 50}%` }"></span>
    </div>
  </div>
</template>
