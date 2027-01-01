import { ref } from 'vue'
import { defineStore } from 'pinia'
import { collection, getDocs, doc, setDoc, addDoc, deleteDoc } from 'firebase/firestore'
import { db } from '@/firebase'
import { uploadImage, deleteImage } from '@/utils/upload'

// Arten von Bibliotheks-Bildern und wie gross sie gespeichert werden
export const LIBRARY_TYPES = {
  background: { label: 'Hintergründe', maxSize: 2400 },
  sticker: { label: 'Sticker', maxSize: 1200 },
}

// Bibliothek: Hintergründe und Sticker für die Seitengestaltung.
// Ein Element: { id, type, url, path, width, height, colors: ['braun'], tags: ['papier'], createdAt }
export const useLibraryStore = defineStore('library', () => {
  const items = ref([])
  const loaded = ref(false)
  const error = ref(null)

  async function load() {
    if (loaded.value) return
    error.value = null
    try {
      const snap = await getDocs(collection(db, 'library'))
      // neuste zuerst
      items.value = snap.docs
        .map(d => ({ id: d.id, ...d.data() }))
        .sort((a, b) => b.createdAt - a.createdAt)
      loaded.value = true
    } catch (e) {
      error.value = e.message
      console.error('Firestore-Fehler:', e)
    }
  }

  // Bild hochladen und in der Bibliothek eintragen
  async function addItem(file, { type, colors, tags }) {
    const { url, path, width, height } = await uploadImage(file, 'library', { maxSize: LIBRARY_TYPES[type].maxSize })
    const data = { type, url, path, width, height, colors, tags, createdAt: Date.now() }
    try {
      const newDoc = await addDoc(collection(db, 'library'), data)
      items.value.unshift({ id: newDoc.id, ...data })
    } catch (e) {
      await deleteImage(path) // sonst bliebe ein Bild ohne Eintrag im Storage liegen
      throw e
    }
  }

  // Farben / Stichwörter ändern
  async function saveItem(item) {
    const { id, ...data } = item
    await setDoc(doc(db, 'library', id), data)
    items.value = items.value.map(i => (i.id === id ? { id, ...data } : i))
  }

  async function deleteItem(item) {
    await deleteDoc(doc(db, 'library', item.id))
    items.value = items.value.filter(i => i.id !== item.id)
    await deleteImage(item.path)
  }

  return { items, loaded, error, load, addItem, saveItem, deleteItem }
})
