<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { trips, entries } from '@/data/dummy'
import { formatDate } from '@/utils/formatDate'

const route = useRoute()
const trip = computed(() => trips.find(t => t.slug === route.params.reise))
const entry = computed(() => entries.find(e => e.id === route.params.eintrag))

function shortUrl(url) {
  return url.replace(/^https?:\/\//, '').replace(/\/$/, '')
}

</script>

<template>
  <div v-if="trip && entry">
    <!-- LINKS -->
    <section>
      <!-- Kopfzeile: "CHILE, SANTIAGO ........ 15.08.2027" -->
      <div>
        <RouterLink :to="{ name: 'reise', params: { reise: trip.slug } }">
          {{ trip.country }}, {{ entry.place }}
        </RouterLink>
        <span></span>
        <span>{{ formatDate(entry.date) }}</span>
      </div>

      <!-- Headerbild (Platzhalter) -->
      <div></div>

      <h1>{{ entry.title }}</h1>
      <p>{{ entry.text }}</p>
    </section>

    <!-- RECHTS -->
    <section>
      <!-- Box wächst mit, weil keine Höhe angegeben ist -->
      <div v-if="entry.highlights.length">
        <p>Persönliche Highlights:</p>
        <ul>
          <li v-for="h in entry.highlights" :key="h">{{ h }}</li>
        </ul>
      </div>

      <!-- Platzhalter Bildergalerie (kommt in Phase 4) -->
      <div></div>

      <div v-if="entry.recommendations.length" class="border-2 border-red-700 bg-white p-4">
        <p class="font-semibold">Empfehlungen:</p>
        <ul class="mt-1 list-disc pl-5">
          <li v-for="rec in entry.recommendations" :key="rec.text">
            {{ rec.text }}<template v-if="rec.url">:
              <a :href="rec.url" target="_blank" rel="noopener"
                class="text-red-700 underline hover:text-red-900">{{ shortUrl(rec.url) }}</a>
            </template>
          </li>
        </ul>
      </div>

    </section>
  </div>

  <div v-else>Eintrag nicht gefunden</div>
</template>