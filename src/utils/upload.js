import { ref as storageRef, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage'
import { storage } from '@/firebase'

// Verkleinert ein Foto auf max. 1600px und macht daraus eine WebP-Datei.
// Ein Handyfoto (4–8 MB) wird so meist kleiner als 300 KB: lädt schneller und kostet nichts.
async function toWebp(file, maxSize = 1600, quality = 0.82) {
  // imageOrientation: Hochformat-Handyfotos stehen sonst manchmal quer
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  return new Promise((resolve, reject) =>
    canvas.toBlob(blob => (blob ? resolve(blob) : reject(new Error('Bild konnte nicht umgewandelt werden'))), 'image/webp', quality)
  )
}

// Lädt ein Bild hoch und gibt { url, path, focusX, focusY } zurück.
// url = Adresse zum Anzeigen, path = Speicherort (brauchen wir zum Löschen)
// focusX / focusY = Fokuspunkt in Prozent, neue Bilder starten in der Mitte
export async function uploadImage(file, folder) {
  const blob = await toWebp(file)
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.webp`
  const fileRef = storageRef(storage, path)
  await uploadBytes(fileRef, blob, { contentType: 'image/webp' })
  return { url: await getDownloadURL(fileRef), path, focusX: 50, focusY: 50 }
}

// Löscht ein Bild aus dem Storage (Fehler werden nur gemeldet, nicht abgebrochen)
export async function deleteImage(path) {
  if (!path) return
  try {
    await deleteObject(storageRef(storage, path))
  } catch (e) {
    console.warn('Bild konnte nicht gelöscht werden:', path, e.message)
  }
}
