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

const titleSize = computed(() => {
  const length = trip.value?.country.length ?? 0
  if (length <= 5) return 'text-6xl'   // z.B. Chile
  if (length <= 8) return 'text-5xl'   // z.B. Portugal
  return 'text-4xl'                    // z.B. Niederlande
})
</script>

<template>
  <!-- Buch mit Doppelseite -->
  <div v-if="trip" class="grid h-full grid-cols-2">

    <!-- LINKS: Land, Zeitraum, Kollage -->
    <section class="paper overflow-y-auto rounded-l-xl border-r border-stone-200 p-10">
      <h1 :class="titleSize" class="font-koulen uppercase tracking-[0.3em] break-words">{{ trip.country }}</h1>
      <p class="mt-2">{{ formatDate(trip.startDate) }} – {{ formatDate(trip.endDate) }}</p>

      <!-- Collage -->
      <div class="mt-6 grid aspect-square grid-cols-3 grid-rows-3 gap-1">
        <div class="col-span-2 bg-stone-200"></div> 
        <div class="bg-stone-300"></div>             
        <div class="row-span-2 bg-stone-300"></div>  
        <div class="col-span-2 bg-stone-200"></div>  
        <div class="col-span-2 bg-stone-300"></div>  
      </div>
    </section>

    <!-- RECHTS: Verzeichnis der Einträge -->
    <section class="paper overflow-y-auto rounded-r-xl p-10">
      <h2 class="font-koulen text-xl">Reise im Überblick:</h2>
      <ul class="mt-4 list-disc space-y-2 pl-5">
        <li v-for="entry in tripEntries" :key="entry.id">
            <RouterLink :to="{name: 'eintrag', params: {reise: trip.slug, eintrag: entry.id}}">{{formatDate(entry.date)}} - {{ entry.title }}</RouterLink>
        </li>
      </ul>
    </section>
  </div>

  <div v-else class="paper grid h-full place-items-center rounded-xl">Reise nicht gefunden</div>
</template>