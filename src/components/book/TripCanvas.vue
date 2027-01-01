<script setup>
// Gestaltung einer Reise (Quadrat unter Land und Datum). Im Buch und im Reise-Editor.
import { PAGES } from '@/utils/canvas'
import PageCanvas from '@/components/canvas/PageCanvas.vue'
import CoverCollage from '@/components/book/CoverCollage.vue'

defineProps({
  trip: { type: Object, required: true },
})
</script>

<template>
  <div class="relative aspect-square">
    <PageCanvas v-if="trip.canvas" :elements="trip.canvas.elements" :page="PAGES.trip" />
    <!-- noch nicht neu gestaltet: die frühere Kollage zeigen -->
    <CoverCollage v-else-if="trip.cover?.some(Boolean)" :images="trip.cover" />
  </div>
</template>
