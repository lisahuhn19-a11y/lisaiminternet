// Highlights eines Eintrags: Liste aus { text, url? }.
// Ältere Einträge haben noch highlights als reine Texte und dazu recommendations ({ text, url? }).
// Diese Funktion macht aus beidem EINE Liste im neuen Format (neue Einträge bleiben gleich).
export function mergeHighlights(entry) {
  const items = [...(entry?.highlights || []), ...(entry?.recommendations || [])]
  return items.map(item => (typeof item === 'string' ? { text: item } : { ...item }))
}

// Fürs Speichern: Leerzeichen und leere Zeilen weglassen, leere Links entfernen
export function cleanHighlights(list) {
  return list
    .map(({ text, url }) => ({ text: text?.trim() || '', url: url?.trim() || '' }))
    .filter(h => h.text || h.url)
    .map(h => (h.url ? h : { text: h.text }))
}
