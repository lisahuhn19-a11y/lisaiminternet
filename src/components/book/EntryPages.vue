<script setup>
// Zeigt die Doppelseite eines Eintrags.
// Wird im Buch (EntrySpread) UND als Vorschau im Admin-Editor benutzt.
import { computed } from 'vue'
import { formatDate } from '@/utils/formatDate'
import { focusStyle } from '@/utils/focus'
import PageCanvas from '@/components/canvas/PageCanvas.vue'
import { mergeHighlights, cleanHighlights } from '@/utils/highlights'

const props = defineProps({
  trip: { type: Object, required: true },
  entry: { type: Object, required: true },
  preview: { type: Boolean, default: false }, // im Editor: Links nicht klickbar
})

// alte und neue Daten als eine Liste, leere Zeilen aus dem Editor nicht anzeigen
const highlights = computed(() => cleanHighlights(mergeHighlights(props.entry)))

const accentStyle = computed(() => {
  const color = props.entry.color || '#b91c1c'
  return {
    '--accent': color,
    '--accent-soft': `color-mix(in srgb, ${color} 15%, white)`,
  }
})

function shortUrl(url) {
  return url.replace(/^https?:\/\//, '').replace(/\/$/, '')
}
</script>

<template>
  <div class="grid h-full grid-cols-2" :style="accentStyle">
    <!-- LINKS -->
    <section class="paper overflow-y-auto rounded-l-(--page-radius) page-divider p-10">
      <!-- Kopfzeile: "CHILE, SANTIAGO ........ 15.08.2027" -->
      <div class="flex items-end font-koulen uppercase">
        <component :is="preview ? 'span' : 'RouterLink'"
          :to="preview ? undefined : { name: 'reise', params: { reise: trip.slug } }">
          {{ trip.country }}, {{ entry.place }}
        </component>
        <span class="mx-2 mb-1 flex-1 border-b-2 border-dotted border-stone-400"></span>
        <span>{{ formatDate(entry.date) }}</span>
      </div>

      <!-- Headerbild (Platzhalter nur in der Vorschau) -->
      <img v-if="entry.headerImage" :src="entry.headerImage.url" alt="" class="mt-4 h-32 w-full object-cover" :style="focusStyle(entry.headerImage)">
      <div v-else-if="preview" class="mt-4 grid h-32 w-full place-items-center bg-stone-200 text-sm text-stone-400">Headerbild</div>

      <h1 class="mt-4 font-koulen text-3xl text-(--accent)">{{ entry.title }}</h1>
      <p class="mt-3 whitespace-pre-line">{{ entry.text }}</p>

      <!-- Highlights: die Box wächst mit, weil keine Höhe angegeben ist -->
      <div v-if="highlights.length" class="mt-6 border-(length:--line-2) border-(--accent) bg-(--accent-soft) p-4">
        <p class="font-koulen">Highlights:</p>
        <ul class="mt-1 list-disc pl-5">
          <li v-for="(h, i) in highlights" :key="i">
            {{ h.text }}<template v-if="h.url"><template v-if="h.text">: </template>
              <a :href="h.url" target="_blank" rel="noopener"
                class="break-words text-(--accent) underline hover:opacity-70">{{ shortUrl(h.url) }}</a>
            </template>
          </li>
        </ul>
      </div>
    </section>

    <!-- RECHTS: frei gestaltete Seite (Hinweis nur in der Vorschau) -->
    <section class="paper relative overflow-hidden rounded-r-(--page-radius)">
      <PageCanvas v-if="entry.canvas?.elements?.length" :elements="entry.canvas.elements" :accent="entry.color || '#b91c1c'" />
      <div v-else-if="preview" class="grid h-full place-items-center text-sm text-stone-400">Noch nicht gestaltet</div>
    </section>
  </div>
</template>