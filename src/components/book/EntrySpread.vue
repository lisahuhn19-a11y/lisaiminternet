<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { trips, entries } from '@/data/dummy'
import { formatDate } from '@/utils/formatDate'

const route = useRoute()
const trip = computed(() => trips.find(t => t.slug === route.params.reise))
const entry = computed(() => entries.find(e => e.id === route.params.eintrag))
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

      <div v-if="entry.recommendations.length">
        <p>Empfehlungen:</p>
        <ul>
            <li v-for="h in entry.recommendations" :key="h">{{ h }}</li> <a :href="linkWithCredential.url" target="_blank">{{ linkWithCredential.label }}</a>
        </ul>
      </div>

    </section>
  </div>

  <div v-else>Eintrag nicht gefunden</div>
</template>