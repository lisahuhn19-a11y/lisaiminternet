import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { collection, getDocs, doc, setDoc, addDoc, deleteDoc } from 'firebase/firestore'
import { db } from '@/firebase'

// Hier liegen alle Reisen und Einträge aus Firestore.
// Alle Buchseiten holen ihre Daten von hier.
export const useDiaryStore = defineStore('diary', () => {
  const trips = ref([])
  const entries = ref([])
  const loaded = ref(false)
  const error = ref(null)

  // Nur veröffentlichte Einträge (fürs öffentliche Buch).
  // Einträge ohne das Feld "published" (ältere) gelten als veröffentlicht.
  const publishedEntries = computed(() => entries.value.filter(e => e.published !== false))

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

  // Eintrag speichern: mit id = bestehenden überschreiben, ohne id = neu anlegen.
  // Gibt die id zurück.
  async function saveEntry(entry) {
    const { id, ...data } = entry
    if (id) {
      await setDoc(doc(db, 'entries', id), data)
      entries.value = entries.value.map(e => (e.id === id ? { id, ...data } : e))
      return id
    }
    const newDoc = await addDoc(collection(db, 'entries'), data)
    entries.value.push({ id: newDoc.id, ...data })
    return newDoc.id
  }

  async function deleteEntry(id) {
    await deleteDoc(doc(db, 'entries', id))
    entries.value = entries.value.filter(e => e.id !== id)
  }

  // Reise speichern: gleich wie bei den Einträgen
  async function saveTrip(trip) {
    const { id, ...data } = trip
    if (id) {
      await setDoc(doc(db, 'trips', id), data)
      trips.value = trips.value.map(t => (t.id === id ? { id, ...data } : t))
      return id
    }
    const newDoc = await addDoc(collection(db, 'trips'), data)
    trips.value.push({ id: newDoc.id, ...data })
    return newDoc.id
  }

  async function deleteTrip(id) {
    await deleteDoc(doc(db, 'trips', id))
    trips.value = trips.value.filter(t => t.id !== id)
  }

  return { trips, entries, publishedEntries, loaded, error, load, saveEntry, deleteEntry, saveTrip, deleteTrip }
})
