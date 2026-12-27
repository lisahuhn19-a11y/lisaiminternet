<script setup>
// Zeigt die Doppelseite eines Eintrags.
// Wird im Buch (EntrySpread) UND als Vorschau im Admin-Editor benutzt.
import { computed } from 'vue'
import { formatDate } from '@/utils/formatDate'
import ImageCarousel from '@/components/book/ImageCarousel.vue'
import { focusStyle } from '@/utils/focus'

const props = defineProps({
  trip: { type: Object, required: true },
  entry: { type: Object, required: true },
  preview: { type: Boolean, default: false }, // im Editor: Links nicht klickbar
})

// leere Zeilen aus dem Editor nicht anzeigen
const highlights = computed(() => (props.entry.highlights || []).filter(h => h.trim()))
const recommendations = computed(() => (props.entry.recommendations || []).filter(r => r.text?.trim()))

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
    </section>

    <!-- RECHTS -->
    <section class="paper space-y-6 overflow-y-auto rounded-r-(--page-radius) p-10">
      <!-- Box wächst mit, weil keine Höhe angegeben ist -->
      <div v-if="highlights.length" class="border-(length:--line-2) border-(--accent) bg-(--accent-soft) p-4">
        <p class="font-koulen">Persönliche Highlights:</p>
        <ul class="mt-1 list-disc pl-5">
          <li v-for="(h, i) in highlights" :key="i">{{ h }}</li>
        </ul>
      </div>

      <!-- Bildergalerie (Platzhalter nur in der Vorschau) -->
      <ImageCarousel v-if="entry.gallery?.length" :images="entry.gallery" />
      <div v-else-if="preview" class="grid aspect-video w-full place-items-center bg-stone-200 text-sm text-stone-400">Bildergalerie</div>

      <div v-if="recommendations.length" class="border-(length:--line-2) border-(--accent) bg-(--accent-soft) p-4">
        <p class="font-koulen">Empfehlungen:</p>
        <ul class="mt-1 list-disc pl-5">
          <li v-for="(rec, i) in recommendations" :key="i">
            {{ rec.text }}<template v-if="rec.url">:
              <a :href="rec.url" target="_blank" rel="noopener"
                class="text-(--accent) underline hover:opacity-70">{{ shortUrl(rec.url) }}</a>
            </template>
          </li>
        </ul>
      </div>
    </section>
  </div>
</template>