import { reactive } from 'vue'

// Schriften für Textfelder. Geladen werden sie von Google Fonts (siehe main.css).
// Koulen hat keine Umlaute: für ä, ö, ü springt die sehr ähnliche Bebas Neue ein.
export const FONTS = {
  caveat: { label: 'Handschrift', family: 'Caveat' },
  koulen: { label: 'Koulen', family: 'Koulen, "Bebas Neue"' },
  inter: { label: 'Normal', family: 'Inter' },
}

// Konva darf Text erst zeichnen, wenn die Schrift da ist (sonst stimmen Breite und Umbrüche nicht)
export const loadedFonts = reactive(new Set())
const loading = {}

const SAMPLE = 'Aäéñčł' // auch die Datei mit den Sonderzeichen laden
const wait = ms => new Promise(resolve => setTimeout(resolve, ms))

async function fetchFont(id) {
  const names = FONTS[id].family.split(',')
  try {
    // Die Liste ist leer, solange der Browser die Google-Datei noch nicht gelesen hat: kurz warten, nochmals fragen
    for (let i = 0; i < 50; i++) {
      const faces = await Promise.all(names.map(name => document.fonts.load(`20px ${name}`, SAMPLE)))
      if (faces.every(list => list.length)) break
      await wait(100)
    }
  } catch (e) {
    console.warn('Schrift konnte nicht geladen werden:', id, e.message)
  }
  loadedFonts.add(id) // auch im Fehlerfall: lieber eine Ersatzschrift als gar kein Text
}

export function loadFont(id) {
  loading[id] ??= fetchFont(id)
  return loading[id]
}
