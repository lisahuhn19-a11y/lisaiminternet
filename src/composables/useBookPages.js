import { computed } from 'vue'
import { trips, entries } from '@/data/dummy'

export function useBookPages(route) {
  const pages = computed(() => {
    const list = [{ name: 'inhalt' }]
    const sortedTrips = [...trips].sort((a, b) => a.startDate.localeCompare(b.startDate))
    for (const trip of sortedTrips) {
      list.push({ name: 'reise', params: { reise: trip.slug } })
      entries
        .filter(e => e.tripId === trip.id)
        .sort((a, b) => a.date.localeCompare(b.date))
        .forEach(e => list.push({ name: 'eintrag', params: { reise: trip.slug, eintrag: e.id } }))
    }
    return list
  })

  const currentIndex = computed(() =>
    pages.value.findIndex(p =>
      p.name === route.name &&
      p.params?.reise === route.params.reise &&
      p.params?.eintrag === route.params.eintrag
    )
  )

  const prevPage = computed(() => (currentIndex.value > 0 ? pages.value[currentIndex.value - 1] : null))
  const nextPage = computed(() =>
    currentIndex.value >= 0 && currentIndex.value < pages.value.length - 1
      ? pages.value[currentIndex.value + 1]
      : null
  )

  return { prevPage, nextPage }
}