<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useDiaryStore } from '@/stores/diary'
import { formatDate } from '@/utils/formatDate'
const diary = useDiaryStore()

const route = useRoute()
const trip = computed(() => diary.trips.find(t => t.slug === route.params.reise))
const entry = computed(() => diary.entries.find(e => e.id === route.params.eintrag))
const accentStyle = computed(() => {
  const color = entry.value?.color || '#b91c9c'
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
  <div v-if="trip && entry" class="grid h-full grid-cols-2" :style="accentStyle">
    <!-- LINKS -->
    <section class="paper overflow-y-auto rounded-l-(--page-radius) page-divider p-10">
      <!-- Kopfzeile: "CHILE, SANTIAGO ........ 15.08.2027" -->
      <div class="flex items-end font-koulen uppercase">
        <RouterLink :to="{ name: 'reise', params: { reise: trip.slug } }">
          {{ trip.country }}, {{ entry.place }}
        </RouterLink>
        <span class="mx-2 mb-1 flex-1 border-b-2 border-dotted border-stone-400"></span>
        <span>{{ formatDate(entry.date) }}</span>
      </div>

      <!-- Headerbild (Platzhalter) -->
      <div class="mt-4 h-32 w-full bg-stone-200"></div>

      <h1 class="mt-4 font-koulen text-3xl text-(--accent)">{{ entry.title }}</h1>
      <p class="mt-3 whitespace-pre-line">{{ entry.text }}</p>
    </section>

    <!-- RECHTS -->
    <section class="paper space-y-6 overflow-y-auto rounded-r-(--page-radius) p-10">
      <!-- Box wächst mit, weil keine Höhe angegeben ist -->
      <div v-if="entry.highlights.length" class="border-(length:--line-2) border-(--accent) bg-(--accent-soft) p-4">
        <p class="font-koulen">Persönliche Highlights:</p>
        <ul class="mt-1 list-disc pl-5">
          <li v-for="h in entry.highlights" :key="h">{{ h }}</li>
        </ul>
      </div>

      <!-- Platzhalter Bildergalerie (kommt in Phase 4) -->
      <div class="aspect-video w-full bg-stone-200"></div>

      <div v-if="entry.recommendations.length" class="border-(length:--line-2) border-(--accent) bg-(--accent-soft) p-4">
        <p class="font-koulen">Empfehlungen:</p>
        <ul class="mt-1 list-disc pl-5">
          <li v-for="rec in entry.recommendations" :key="rec.text">
            {{ rec.text }}<template v-if="rec.url">:
              <a :href="rec.url" target="_blank" rel="noopener"
                class="text-(--accent) underline hover:opacity-70">{{ shortUrl(rec.url) }}</a>
            </template>
          </li>
        </ul>
      </div>

    </section>
  </div>

  <div v-else class="paper grid h-full place-items-center rounded-(--page-radius)">Eintrag nicht gefunden</div>
</template>