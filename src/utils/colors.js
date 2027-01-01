// Feste Farbpalette der Bibliothek. Gespeichert wird nur die id (z.B. "braun").
export const PALETTE = [
  { id: 'weiss', label: 'Weiss/Creme', hex: '#faf6ec' },
  { id: 'beige', label: 'Beige', hex: '#dcc8a3' },
  { id: 'braun', label: 'Braun', hex: '#7b5232' },
  { id: 'rot', label: 'Rot', hex: '#c62828' },
  { id: 'rosa', label: 'Rosa', hex: '#f19ab8' },
  { id: 'orange', label: 'Orange', hex: '#ef8a2c' },
  { id: 'gelb', label: 'Gelb', hex: '#f4cf3a' },
  { id: 'gruen', label: 'Grün', hex: '#4f8f4a' },
  { id: 'blau', label: 'Blau', hex: '#3b77b5' },
  { id: 'lila', label: 'Lila', hex: '#8657ab' },
  { id: 'grau', label: 'Grau', hex: '#989898' },
  { id: 'schwarz', label: 'Schwarz', hex: '#1c1c1c' },
]

// Ordnet einen Farbwert (r, g, b: 0–255) einer Palettenfarbe zu
export function nearestColor(r, g, b) {
  const max = Math.max(r, g, b) / 255
  const min = Math.min(r, g, b) / 255
  const light = (max + min) / 2 // Helligkeit: 0 = schwarz, 1 = weiss
  const chroma = max - min // Farbigkeit: 0 = grau, 1 = knallig

  if (light < 0.12) return 'schwarz'
  if (light > 0.93) return 'weiss'
  if (chroma < 0.08) return light > 0.82 ? 'weiss' : light < 0.22 ? 'schwarz' : 'grau'

  // Farbton als Winkel auf dem Farbkreis (0 = Rot, 120 = Grün, 240 = Blau)
  const [R, G, B] = [r / 255, g / 255, b / 255]
  let hue
  if (max === R) hue = ((G - B) / chroma) * 60
  else if (max === G) hue = ((B - R) / chroma + 2) * 60
  else hue = ((R - G) / chroma + 4) * 60
  if (hue < 0) hue += 360

  if (hue < 15 || hue >= 345) {
    if (light > 0.65) return 'rosa'
    return light < 0.3 && chroma < 0.35 ? 'braun' : 'rot'
  }
  if (hue < 70) {
    // warme Töne: je nach Helligkeit und Farbigkeit Creme, Beige, Braun, Orange oder Gelb
    const yellowish = hue >= 47
    if (light > 0.87 && chroma < 0.2) return 'weiss'
    if (light > 0.6 && chroma < (yellowish ? 0.25 : 0.45)) return 'beige'
    if (!yellowish) return light <= 0.6 && chroma < 0.6 ? 'braun' : 'orange'
    return light < 0.35 ? 'gruen' : 'gelb' // dunkles Gelb = Olivgrün
  }
  if (hue < 170) return 'gruen'
  if (hue < 255) return 'blau'
  if (hue < 310) return 'lila'
  return 'rosa'
}

// Schlägt die Hauptfarbe eines Bildes vor: verkleinern, jeden Pixel zuordnen, häufigste Farbe gewinnt.
// Durchsichtige Pixel (Sticker) zählen nicht.
export async function detectMainColor(file) {
  const size = 64
  const bitmap = await createImageBitmap(file)
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')
  ctx.drawImage(bitmap, 0, 0, size, size)
  bitmap.close()

  const { data } = ctx.getImageData(0, 0, size, size)
  const counts = {}
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue
    const id = nearestColor(data[i], data[i + 1], data[i + 2])
    counts[id] = (counts[id] || 0) + 1
  }
  return Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0] || null
}
