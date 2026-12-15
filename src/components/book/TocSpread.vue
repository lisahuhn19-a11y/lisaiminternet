<script setup>
import { computed } from 'vue'
import { trips, entries } from '@/data/dummy'
import { formatDate } from '@/utils/formatDate'

const sortedTrips = computed(() => [...trips].sort((a, b) => a.startDate.localeCompare(b.startDate)))
const latest = computed(() => [...entries].sort((a, b) => b.date.localeCompare(a.date))[0])
const latestTrip = computed(() => trips.find(t => t.id === latest.value?.tripId))
</script>

<template>
  <div>
    <!-- linke Seite -->
    <section>
      <h1>Reisetagebuch</h1>

      <RouterLink v-if="latest"
        :to="{ name: 'eintrag', params: { reise: latestTrip.slug, eintrag: latest.id } }">
        <p>Neuster Eintrag</p>
        <p>{{ latest.title }}</p>
        <p>{{ latestTrip.country }} · {{ formatDate(latest.date) }}</p>
      </RouterLink>
    </section>

    <!-- rechte Seite -->
    <section>
      <h2>Inhaltsverzeichnis</h2>
      <ul>
        <li v-for="trip in sortedTrips" :key="trip.id">
          <RouterLink :to="{ name: 'reise', params: { reise: trip.slug } }">
            <span>{{ trip.title }}</span>
            <span>{{ formatDate(trip.startDate) }}</span>
          </RouterLink>
        </li>
      </ul>
    </section>
  </div>
</template>