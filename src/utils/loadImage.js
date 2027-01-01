// Schon geladene Bilder merken, damit beim Zuschneiden und Blättern nichts flackert
const cache = new Map()

// Lädt ein Bild und gibt das fertige Image-Objekt zurück.
// Ohne crossOrigin: so braucht Firebase Storage keine CORS-Einstellung.
export function loadImage(url) {
  if (!cache.has(url)) {
    cache.set(url, new Promise((resolve, reject) => {
      const image = new Image()
      image.onload = () => resolve(image)
      image.onerror = () => {
        cache.delete(url) // nächstes Mal nochmals versuchen
        reject(new Error('Bild konnte nicht geladen werden'))
      }
      image.src = url
    }))
  }
  return cache.get(url)
}
