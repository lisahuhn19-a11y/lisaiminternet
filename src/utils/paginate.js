// Wie viele Zeilen auf eine Buchseite passen.
// Weil das Buch wie ein Screenshot skaliert, ist das immer gleich viel.
export const ROWS_PER_PAGE = 15

// Erste Doppelseite vom Inhaltsverzeichnis: rechts ist oben noch die Box "Neuster Eintrag"
export const TOC_FIRST = 12

// Erste Doppelseite einer Reise: links die Kollage, rechts die Liste
export const TRIP_FIRST = 18

// Teilt eine Liste auf Doppelseiten auf.
// first = wie viele auf der ersten Doppelseite Platz haben
// Jede weitere Doppelseite hat links und rechts je ROWS_PER_PAGE Zeilen.
export function paginate(list, first) {
  const spreads = [list.slice(0, first)]
  const perSpread = ROWS_PER_PAGE * 2
  for (let i = first; i < list.length; i += perSpread) {
    spreads.push(list.slice(i, i + perSpread))
  }
  return spreads
}

// Teilt die Einträge einer Doppelseite auf linke und rechte Seite auf
export function splitPages(items) {
  return [items.slice(0, ROWS_PER_PAGE), items.slice(ROWS_PER_PAGE)]
}