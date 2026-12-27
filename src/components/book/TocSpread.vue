<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useDiaryStore } from '@/stores/diary'
import { formatDate } from '@/utils/formatDate'
import { paginate, splitPages, TOC_FIRST } from '@/utils/paginate'
const diary = useDiaryStore()

const route = useRoute()

const sortedTrips = computed(() => [...diary.trips].sort((a, b) => a.startDate.localeCompare(b.startDate)))
const latest = computed(() => [...diary.publishedEntries].sort((a, b) => b.date.localeCompare(a.date))[0])
const latestTrip = computed(() => diary.trips.find(t => t.id === latest.value?.tripId))

// Welche Doppelseite vom Inhaltsverzeichnis? (1 = erste)
const spreadNumber = computed(() => Number(route.query.seite ?? 1))
const spreads = computed(() => paginate(sortedTrips.value, TOC_FIRST))
const spreadTrips = computed(() => spreads.value[spreadNumber.value - 1] ?? [])
const [leftTrips, rightTrips] = [
  computed(() => splitPages(spreadTrips.value)[0]),
  computed(() => splitPages(spreadTrips.value)[1]),
]
</script>

<template>
  <!-- ERSTE DOPPELSEITE: links Weltkarte, rechts Neuster Eintrag + Inhaltsverzeichnis -->
  <div v-if="spreadNumber === 1" class="grid h-full grid-cols-2">
    <!-- linke Seite -->
    <section class="deckblatt rounded-l-(--page-radius)"></section>

    <!-- rechte Seite -->
    <section class="paper overflow-hidden rounded-r-(--page-radius) p-10">
      <RouterLink v-if="latest"
        :to="{ name: 'eintrag', params: { reise: latestTrip.slug, eintrag: latest.id } }"
        :style="{ borderColor: latest.color ?? '#b91c1c' }"
        class="mb-8 block rounded-lg border-(length:--line-2) bg-white p-4 hover:bg-stone-50">
        <p class="text-xs uppercase tracking-widest" :style="{ color: latest.color ?? '#b91c1c' }">Neuster Eintrag</p>
        <p class="font-koulen text-xl">{{ latest.title }}</p>
        <p class="text-sm text-stone-500">{{ latestTrip.country }} · {{ formatDate(latest.date) }}</p>
      </RouterLink>

      <h2 class="font-koulen text-2xl">Inhaltsverzeichnis</h2>
      <ul class="mt-6 space-y-3">
        <li v-for="trip in spreadTrips" :key="trip.id">
          <RouterLink :to="{ name: 'reise', params: { reise: trip.slug } }"
            class="flex justify-between gap-4 border-b border-dotted border-stone-400 pb-1 hover:text-red-700">
            <span class="truncate">{{ trip.title }}</span>
            <span class="shrink-0 text-stone-500">{{ formatDate(trip.startDate) }}</span>
          </RouterLink>
        </li>
      </ul>
    </section>
  </div>

  <!-- WEITERE DOPPELSEITEN: links und rechts nur Liste -->
  <div v-else class="grid h-full grid-cols-2">
    <section v-for="(pageTrips, side) in [leftTrips, rightTrips]" :key="side"
      class="paper overflow-hidden p-10"
      :class="side === 0 ? 'rounded-l-(--page-radius) page-divider' : 'rounded-r-(--page-radius)'">
      <h2 v-if="side === 0" class="font-koulen text-2xl">Inhaltsverzeichnis (Fortsetzung)</h2>
      <ul class="space-y-3" :class="side === 0 ? 'mt-6' : 'mt-15'">
        <li v-for="trip in pageTrips" :key="trip.id">
          <RouterLink :to="{ name: 'reise', params: { reise: trip.slug } }"
            class="flex justify-between gap-4 border-b border-dotted border-stone-400 pb-1 hover:text-red-700">
            <span class="truncate">{{ trip.title }}</span>
            <span class="shrink-0 text-stone-500">{{ formatDate(trip.startDate) }}</span>
          </RouterLink>
        </li>
      </ul>
    </section>
  </div>
</template>