<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useDiaryStore } from '@/stores/diary'
import { formatDate } from '@/utils/formatDate'
import { paginate, splitPages, TRIP_FIRST } from '@/utils/paginate'
const diary = useDiaryStore()

const route = useRoute()
const trip = computed(() => diary.trips.find(t => t.slug === route.params.reise))
const tripEntries = computed(() =>
  diary.entries
    .filter(e => e.tripId === trip.value?.id)
    .sort((a, b) => a.date.localeCompare(b.date))
)

// Kurze Ländernamen gross, lange etwas kleiner, damit alles Platz hat
const titleSize = computed(() => {
  const length = trip.value?.country.length ?? 0
  if (length <= 5) return 'text-6xl'   // z.B. Chile
  if (length <= 8) return 'text-5xl'   // z.B. Portugal
  return 'text-4xl'                    // z.B. Niederlande
})

// Welche Doppelseite der Reise-Übersicht? (1 = erste)
const spreadNumber = computed(() => Number(route.query.seite ?? 1))
const spreads = computed(() => paginate(tripEntries.value, TRIP_FIRST))
const spreadEntries = computed(() => spreads.value[spreadNumber.value - 1] ?? [])
const leftEntries = computed(() => splitPages(spreadEntries.value)[0])
const rightEntries = computed(() => splitPages(spreadEntries.value)[1])
</script>

<template>
  <!-- ERSTE DOPPELSEITE: links Land + Kollage, rechts Liste -->
  <div v-if="trip && spreadNumber === 1" class="grid h-full grid-cols-2">

    <!-- LINKS: Land, Zeitraum, Kollage -->
    <section class="paper overflow-hidden rounded-l-(--page-radius) page-divider p-10">
      <h1 :class="titleSize" class="font-koulen uppercase tracking-[0.3em] break-words">{{ trip.country }}</h1>
      <p class="mt-2">{{ formatDate(trip.startDate) }} – {{ formatDate(trip.endDate) }}</p>

      <!-- Kollage -->
      <div class="mt-6 grid aspect-square grid-cols-3 grid-rows-3 gap-1">
        <div class="col-span-2 bg-stone-200"></div>
        <div class="bg-stone-300"></div>
        <div class="row-span-2 bg-stone-300"></div>
        <div class="col-span-2 bg-stone-200"></div>
        <div class="col-span-2 bg-stone-300"></div>
      </div>
    </section>

    <!-- RECHTS: Verzeichnis der Einträge -->
    <section class="paper overflow-hidden rounded-r-(--page-radius) p-10">
      <h2 class="font-koulen text-xl">Reise im Überblick:</h2>
      <ul class="mt-4 list-disc space-y-2 pl-5">
        <li v-for="entry in spreadEntries" :key="entry.id">
          <RouterLink :to="{ name: 'eintrag', params: { reise: trip.slug, eintrag: entry.id } }"
            class="block truncate hover:text-red-700 hover:underline">
            {{ formatDate(entry.date) }} – {{ entry.title }}
          </RouterLink>
        </li>
      </ul>
    </section>
  </div>

  <!-- WEITERE DOPPELSEITEN: links und rechts nur Liste -->
  <div v-else-if="trip" class="grid h-full grid-cols-2">
    <section v-for="(pageEntries, side) in [leftEntries, rightEntries]" :key="side"
      class="paper overflow-hidden p-10"
      :class="side === 0 ? 'rounded-l-(--page-radius) page-divider' : 'rounded-r-(--page-radius)'">
      <h2 v-if="side === 0" class="font-koulen text-xl">Reise im Überblick (Fortsetzung):</h2>
      <ul class="list-disc space-y-2 pl-5" :class="side === 0 ? 'mt-4' : 'mt-11'">
        <li v-for="entry in pageEntries" :key="entry.id">
          <RouterLink :to="{ name: 'eintrag', params: { reise: trip.slug, eintrag: entry.id } }"
            class="block truncate hover:text-blue-700 hover:underline">
            {{ formatDate(entry.date) }} – {{ entry.title }}
          </RouterLink>
        </li>
      </ul>
    </section>
  </div>

  <div v-else class="paper grid h-full place-items-center rounded-(--page-radius)">Reise nicht gefunden</div>
</template>