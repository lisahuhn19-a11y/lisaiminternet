// Übernimmt die frühere Kollage einer Reise (trip.cover: 5 feste Felder) als frei verschiebbare Elemente.
import { createElement, PAGES } from '@/utils/canvas'
import { loadImage } from '@/utils/loadImage'

const GAP = 9 // Abstand zwischen den Feldern
const CELL = (1000 - 2 * GAP) / 3 // die Kollage war ein Raster aus 3 × 3 Zellen

// Spalte, Zeile, Breite und Höhe der 5 Felder (in Zellen)
const SLOTS = [
  [0, 0, 2, 1],
  [2, 0, 1, 1],
  [0, 1, 1, 2],
  [1, 1, 2, 1],
  [1, 2, 2, 1],
]

const size = cells => cells * CELL + (cells - 1) * GAP
const position = cell => cell * (CELL + GAP)

export async function collageToElements(cover) {
  const elements = await Promise.all(SLOTS.map(async ([column, row, columns, rows], i) => {
    const photo = cover[i]
    if (!photo) return null
    try {
      const { naturalWidth, naturalHeight } = await loadImage(photo.url)
      const width = size(columns)
      const height = size(rows)
      // gleicher Ausschnitt wie bisher: Feld ganz füllen, der Fokuspunkt bestimmt die Lage
      const scale = Math.max(width / naturalWidth, height / naturalHeight)
      const crop = { width: width / (naturalWidth * scale), height: height / (naturalHeight * scale) }
      crop.x = (1 - crop.width) * (photo.focusX ?? 50) / 100
      crop.y = (1 - crop.height) * (photo.focusY ?? 50) / 100
      const image = { url: photo.url, path: photo.path, width, height }
      return { ...createElement('photo', image, 'Foto', PAGES.trip), x: position(column), y: position(row), width, height, crop }
    } catch {
      return null // Bild fehlt: Feld leer lassen
    }
  }))
  return elements.filter(Boolean)
}
