// Macht aus einem Titel eine Adresse für die URL.
// "Niederlande 2027 II" → "niederlande-2027-ii", "Côte d'Azur" → "cote-d-azur"
export function slugify(text) {
  return text
    .toLowerCase()
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '') // é → e, ñ → n usw.
    .replace(/[^a-z0-9]+/g, '-')                       // alles andere → Bindestrich
    .replace(/^-+|-+$/g, '')                           // keine Bindestriche am Anfang/Ende
}
