import { ref } from 'vue'
import { defineStore } from 'pinia'
import { collection, getDocs } from 'firebase/firestore'
import { db } from '@/firebase'

// Hier liegen alle Reisen und Einträge aus Firestore.
// Alle Buchseiten holen ihre Daten von hier statt aus dummy.js.
export const useDiaryStore = defineStore('diary', () => {
  const trips = ref([])
  const entries = ref([])
  const loaded = ref(false)
  const error = ref(null)

  // Lädt beide Sammlungen einmal aus Firestore
  async function load() {
    if (loaded.value) return
    try {
      const [tripSnap, entrySnap] = await Promise.all([
        getDocs(collection(db, 'trips')),
        getDocs(collection(db, 'entries')),
      ])
      // d.id = Dokument-Name in Firestore (z.B. "t1"), d.data() = alle Felder
      trips.value = tripSnap.docs.map(d => ({ id: d.id, ...d.data() }))
      entries.value = entrySnap.docs.map(d => ({ id: d.id, ...d.data() }))
      loaded.value = true
    } catch (e) {
      error.value = e.message
      console.error('Firestore-Fehler:', e)
    }
  }

  return { trips, entries, loaded, error, load }
})