<script setup>
// Bildergalerie mit Pfeilen. Die Pfeile haben die Seitenfarbe (--accent).
import { ref, computed, watch } from 'vue'
import { focusStyle } from '@/utils/focus'

const props = defineProps({
  images: { type: Array, default: () => [] }, // [{ url, caption }]
})

const index = ref(0)
const current = computed(() => props.images[index.value])

// Falls Bilder entfernt werden (z.B. in der Vorschau), nicht ins Leere zeigen
watch(() => props.images.length, n => {
  if (index.value >= n) index.value = Math.max(0, n - 1)
})

function prev() {
  index.value = (index.value - 1 + props.images.length) % props.images.length
}
function next() {
  index.value = (index.value + 1) % props.images.length
}
</script>

<template>
  <figure v-if="current">
    <div class="relative">
      <img :src="current.url" :alt="current.caption || ''" class="aspect-video w-full object-cover" :style="focusStyle(current)">

      <template v-if="images.length > 1">
        <button type="button" @click="prev" aria-label="vorheriges Bild"
          class="absolute top-1/2 left-2 grid size-8 -translate-y-1/2 place-items-center rounded-full border-(length:--line-2) border-(--accent) bg-white/85 text-(--accent) hover:bg-white">‹</button>
        <button type="button" @click="next" aria-label="nächstes Bild"
          class="absolute top-1/2 right-2 grid size-8 -translate-y-1/2 place-items-center rounded-full border-(length:--line-2) border-(--accent) bg-white/85 text-(--accent) hover:bg-white">›</button>
        <span class="absolute right-2 bottom-2 rounded bg-white/85 px-2 text-xs">{{ index + 1 }} / {{ images.length }}</span>
      </template>
    </div>
    <figcaption v-if="current.caption" class="mt-1 text-sm">{{ current.caption }}</figcaption>
  </figure>
</template>
