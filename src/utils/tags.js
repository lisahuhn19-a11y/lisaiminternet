// "Papier, alt , papier" → ["papier", "alt"]
export function parseTags(text) {
  const tags = text.split(',').map(t => t.trim().toLowerCase()).filter(Boolean)
  return [...new Set(tags)]
}
