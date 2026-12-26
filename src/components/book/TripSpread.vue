<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { trips, entries } from '@/data/dummy'
import { formatDate } from '@/utils/formatDate'

const route = useRoute()
const trip = computed(() => trips.find(t => t.slug === route.params.reise))
const tripEntries = computed(() =>
  entries
    .filter(e => e.tripId === trip.value?.id)
    .sort((a, b) => a.date.localeCompare(b.date))
)
</script>

<template>
  <div v-if="trip">
    <!-- LINKS: Land, Zeitraum, Kollage -->
    <section>
      <h1>{{ trip.country }}</h1>
      <p>{{ formatDate(trip.startDate) }} – {{ formatDate(trip.endDate) }}</p>

      <!-- Kollage wie in deiner Skizze (vorerst graue Felder) -->
      <div>
        <div></div>  <!-- Berge -->
        <div></div>             <!-- Lama -->
        <div></div>  <!-- Kaktus -->
        <div></div>  <!-- Flagge -->
        <div></div>  <!-- Haus -->
      </div>
    </section>

    <!-- RECHTS: Verzeichnis der Einträge -->
    <section>
      <h2>Reise im Überblick:</h2>
      <ul>
        <li v-for="entry in tripEntries" :key="entry.id">
            <RouterLink :to="{name: 'eintrag', params: {reise: trip.slug, eintrag: entry.id}}">{{formatDate(entry.date)}} - {{ entry.title }}</RouterLink>
        </li>
      </ul>
    </section>
  </div>

  <div v-else>Reise nicht gefunden</div>
</template>