<script setup>
import { computed } from 'vue'
import { useDiaryStore } from '@/stores/diary'
import { formatDate } from '@/utils/formatDate'

const diary = useDiaryStore()
diary.load()

// Reisen nach Datum, darunter jeweils ihre Einträge
const tripsWithEntries = computed(() =>
  [...diary.trips]
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
    .map(trip => ({
      ...trip,
      entries: diary.entries
        .filter(e => e.tripId === trip.id)
        .sort((a, b) => a.date.localeCompare(b.date)),
    }))
)
</script>

<template>
  <div>
    <div class="flex items-center justify-between">
      <h1 class="font-koulen text-3xl">Reisetagebuch</h1>
      <!-- kommt im nächsten Schritt -->
      <RouterLink to="/admin/reise/neu" class="rounded bg-[#765030] px-4 py-2 text-white hover:opacity-90">
        + Neue Reise
      </RouterLink>
    </div>

    <p v-if="!diary.loaded" class="mt-6 text-stone-500">Wird geladen …</p>

    <div v-for="trip in tripsWithEntries" :key="trip.id" class="mt-6 rounded-xl bg-white p-5 shadow-sm">
      <div class="flex items-baseline justify-between">
        <RouterLink :to="`/admin/reise/${trip.id}`" class="group">
          <h2 class="inline font-koulen text-2xl group-hover:underline">{{ trip.title }}</h2>
          <span class="ml-2 text-sm text-stone-400">bearbeiten →</span>
        </RouterLink>
        <span class="text-sm text-stone-500">
          {{ formatDate(trip.startDate, '/') }} – {{ formatDate(trip.endDate, '/') }}
        </span>
      </div>

      <ul class="mt-3 divide-y divide-stone-100">
        <li v-for="entry in trip.entries" :key="entry.id">
          <RouterLink :to="`/admin/eintrag/${entry.id}`"
            class="flex items-center gap-3 rounded px-2 py-2 hover:bg-stone-50">
            <span class="size-3 shrink-0 rounded-full" :style="{ background: entry.color || '#b91c1c' }"></span>
            <span class="w-24 shrink-0 text-sm text-stone-500">{{ formatDate(entry.date, '/') }}</span>
            <span class="truncate">{{ entry.title }}</span>
            <span v-if="entry.published === false" class="shrink-0 rounded-full bg-stone-200 px-2 py-0.5 text-xs text-stone-600">Entwurf</span>
            <span class="ml-auto shrink-0 text-sm text-stone-400">bearbeiten →</span>
          </RouterLink>
        </li>
        <li v-if="!trip.entries.length" class="py-2 text-sm text-stone-400">Noch keine Einträge</li>
      </ul>
      
      <RouterLink :to="{ path: '/admin/eintrag/neu', query: { reise: trip.id } }"
        class="mt-3 inline-block rounded border border-[#765030] px-3 py-1 text-sm text-[#765030] hover:bg-[#765030] hover:text-white">
        + Neuer Eintrag
      </RouterLink>
    </div>
  </div>
</template>