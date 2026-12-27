import { computed } from 'vue'
import { useDiaryStore } from '@/stores/diary'
import {paginate, TOC_FIRST, TRIP_FIRST} from '@/utils/paginate'

export function useBookPages(route) {
  const diary = useDiaryStore()
  const pages = computed(() => {
    const list = []
    const sortedTrips = [...diary.trips].sort((a, b) => a.startDate.localeCompare(b.startDate))

    paginate(sortedTrips, TOC_FIRST).forEach((_, i) => {
      list.push({name: 'inhalt', query: i==0 ? {} : {seite: i+1}})
    })

    for (const trip of sortedTrips) {
      const tripEntries = diary.publishedEntries
        .filter(e => e.tripId === trip.id)
        .sort((a, b) => a.date.localeCompare(b.date))
      paginate(tripEntries, TRIP_FIRST).forEach((_, i) => {
        list.push({name:'reise', params: {reise: trip.slug}, query: i === 0 ? {} : {seite: i+1}})
      })

      tripEntries.forEach(e => list.push({name:'eintrag', params: {reise:trip.slug, eintrag: e.id }, query: {} }))
    }
    return list
  })

  const currentIndex = computed(() =>
    pages.value.findIndex(p =>
      p.name === route.name &&
      p.params?.reise === route.params.reise &&
      p.params?.eintrag === route.params.eintrag &&
      String(p.query.seite ?? 1) === String(route.query.seite ?? 1)
    )
  )

  const prevPage = computed(() => (currentIndex.value > 0 ? pages.value[currentIndex.value - 1] : null))
  const nextPage = computed(() =>
    currentIndex.value >= 0 && currentIndex.value < pages.value.length - 1
      ? pages.value[currentIndex.value + 1]
      : null
  )

  return { prevPage, nextPage, currentIndex }
}