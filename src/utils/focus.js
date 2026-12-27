// Fokuspunkt eines Bildes: welche Stelle beim Zuschneiden (object-cover) sichtbar bleibt.
// focusX / focusY sind Prozent (0–100). Fehlen sie (ältere Bilder), gilt die Mitte (50/50).
export function focusStyle(image) {
  return { objectPosition: `${image?.focusX ?? 50}% ${image?.focusY ?? 50}%` }
}
