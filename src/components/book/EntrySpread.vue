<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useDiaryStore } from '@/stores/diary'
import EntryPages from '@/components/book/EntryPages.vue'

const diary = useDiaryStore()
const route = useRoute()
const trip = computed(() => diary.trips.find(t => t.slug === route.params.reise))
const entry = computed(() => diary.publishedEntries.find(e => e.id === route.params.eintrag))
</script>

<template>
  <EntryPages v-if="trip && entry" :trip="trip" :entry="entry" />
  <div v-else class="paper grid h-full place-items-center rounded-(--page-radius)">Eintrag nicht gefunden</div>
</template>