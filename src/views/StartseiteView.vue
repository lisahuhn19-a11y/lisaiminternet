<script setup>
import { computed } from 'vue'
import { useDiaryStore } from '@/stores/diary'
import { formatDate } from '@/utils/formatDate'
import { focusStyle } from '@/utils/focus'

const diary = useDiaryStore()
diary.load()

// Neuster veröffentlichter Eintrag (Entwürfe zählen nicht) und seine Reise
const latest = computed(() => [...diary.publishedEntries].sort((a, b) => b.date.localeCompare(a.date))[0])
const latestTrip = computed(() => diary.trips.find(t => t.id === latest.value?.tripId))
</script>

<template>
  <div class="mx-auto max-w-3xl px-4 py-10">
    <h1 class="font-koulen text-4xl">Willkommen</h1>

    <p v-if="!diary.loaded" class="mt-6 text-stone-500">Wird geladen …</p>

    <!-- Karte: neuster Eintrag, die ganze Karte ist ein Link -->
    <RouterLink v-else-if="latest && latestTrip"
      :to="{ name: 'eintrag', params: { reise: latestTrip.slug, eintrag: latest.id } }"
      class="mt-6 block overflow-hidden rounded-xl bg-white shadow-sm transition hover:shadow-md">
      <img v-if="latest.headerImage" :src="latest.headerImage.url" alt=""
        class="h-64 w-full object-cover" :style="focusStyle(latest.headerImage)">
      <div class="p-5">
        <p class="text-xs uppercase tracking-widest text-stone-500">Neuster Reisetagebuch-Eintrag</p>
        <p class="mt-2 text-sm text-stone-500">
          {{ latestTrip.country }} · {{ latest.place }} · {{ formatDate(latest.date) }}
        </p>
        <h2 class="font-koulen text-2xl" :style="{ color: latest.color || '#b91c1c' }">{{ latest.title }}</h2>
      </div>
    </RouterLink>

    <!-- Knopf zum Buch -->
    <RouterLink to="/reisetagebuch"
      class="mt-6 inline-block rounded bg-[#765030] px-4 py-2 text-white hover:opacity-90">
      Zum Reisetagebuch
    </RouterLink>
  </div>
</template>
