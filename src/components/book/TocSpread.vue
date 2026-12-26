<script setup>
import { computed } from 'vue'
import { trips, entries } from '@/data/dummy'
import { formatDate } from '@/utils/formatDate'

const sortedTrips = computed(() => [...trips].sort((a, b) => a.startDate.localeCompare(b.startDate)))
const latest = computed(() => [...entries].sort((a, b) => b.date.localeCompare(a.date))[0])
const latestTrip = computed(() => trips.find(t => t.id === latest.value?.tripId))
</script>

<template>
  <div class="grid h-full grid-cols-2">
    <!-- linke Seite -->
    <section class="paper overflow-y-auto rounded-l-xl border-r border-stone-200 p-10">
      <h1 class="text-4xl font-bold tracking-wide">Reisetagebuch</h1>

      <RouterLink v-if="latest"
        :to="{ name: 'eintrag', params: { reise: latestTrip.slug, eintrag: latest.id } }"
        :style="{ borderColor: latest.color ?? '#b91c1c' }"
        class="mt-8 block rounded-lg border-2 bg-white p-4 hover:bg-red-50">
        <p class="text-xs uppercase tracking-widest" :style="{ color: latest.color ?? '#b91c1c' }">Neuster Eintrag</p>
        <p class="font-koulen text-xl">{{ latest.title }}</p>
        <p class="text-sm text-stone-500">{{ latestTrip.country }} · {{ formatDate(latest.date) }}</p>
      </RouterLink>
    </section>

    <!-- rechte Seite -->
    <section class="paper overflow-y-auto rounded-r-xl p-10">
      <h2 class="font-koulen text-2xl">Inhaltsverzeichnis</h2>
      <ul class="mt-6 space-y-3">
        <li v-for="trip in sortedTrips" :key="trip.id">
          <RouterLink :to="{ name: 'reise', params: { reise: trip.slug } }"
            class="flex justify-between border-b border-dotted border-stone-400 pb-1 hover:text-red-700">
            <span>{{ trip.title }}</span>
            <span class="text-stone-500">{{ formatDate(trip.startDate) }}</span>
          </RouterLink>
        </li>
      </ul>
    </section>
  </div>
</template>