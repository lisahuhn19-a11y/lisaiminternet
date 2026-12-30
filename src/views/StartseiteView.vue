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
  
</template>
