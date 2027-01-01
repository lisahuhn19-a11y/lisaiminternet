// Grundlagen der Seitengestaltung (Canvas).
// Eine Seite ist immer 1000 Einheiten breit. Beim Anzeigen wird alles auf die echte Breite skaliert.
export const PAGE_WIDTH = 1000

// Die zwei Formate. radius = runde Ecken, gleich wie --page-radius im Buch
export const PAGES = {
  entry: { height: 1414, radius: 29 }, // ganze Buchseite (A4 hochkant)
  trip: { height: 1000, radius: 0 }, // Quadrat unter Land und Datum
}

// Gespeichert wird { elements: [...] }. Reihenfolge: erstes Element = ganz hinten, letztes = ganz vorne.
// Ein Element: { id, type, name, url, path, x, y, width, height, rotation, shape, crop, hidden, locked }
// type: 'background', 'sticker', 'photo' oder 'text'. x/y = linke obere Ecke, rotation in Grad.
// shape = Form (siehe shapes.js), crop = Ausschnitt (siehe crop.js). Fehlen sie: ganzes Bild, rechteckig.
// borderWidth, borderColor = Rahmen, frameColor = Farbe von Briefmarke/Polaroid (alle freiwillig)
// Textfelder haben statt Bild, Form und Höhe: text, font (siehe fonts.js), fontSize, color, align
// Farben sind z.B. '#b91c1c' oder 'accent' (= Seitenfarbe des Eintrags)

const START_SIZE = { sticker: 300, photo: 500 } // längste Seite beim Einfügen

export const LINE_HEIGHT = 1.2 // Zeilenabstand in Textfeldern

export function resolveColor(color, accent) {
  return color === 'accent' ? accent || '#765030' : color
}

function newId() {
  return 'el-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
}

// Neues Element in der Seitenmitte. image: { url, path, width, height }
export function createElement(type, image, name, page) {
  const { width, height } = image
  // Hintergrund: so gross, dass er die Seite ganz füllt. Andere: auf die Startgrösse bringen.
  const scale = type === 'background'
    ? Math.max(PAGE_WIDTH / width, page.height / height)
    : START_SIZE[type] / Math.max(width, height)
  const w = width * scale
  const h = height * scale
  return {
    id: newId(),
    type,
    name,
    url: image.url,
    path: image.path,
    x: (PAGE_WIDTH - w) / 2,
    y: (page.height - h) / 2,
    width: w,
    height: h,
    rotation: 0,
    shape: 'rect',
    hidden: false,
    locked: type === 'background',
  }
}

// Neues Textfeld in der Seitenmitte
export function createText(page) {
  return {
    id: newId(),
    type: 'text',
    text: 'Dein Text',
    font: 'caveat',
    fontSize: 70,
    color: '#1c1917',
    align: 'left',
    x: 250,
    y: page.height / 2 - 50,
    width: 500,
    rotation: 0,
    hidden: false,
    locked: false,
  }
}

// So heisst ein Element in der Ebenen-Liste
export function elementName(element) {
  return element.type === 'text' ? element.text.trim() || 'Text' : element.name
}

// Fügt ein Element vorne ein. Es gibt nur einen Hintergrund: ein neuer ersetzt den alten.
export function addElement(elements, element) {
  if (element.type !== 'background') {
    // nicht genau auf ein anderes Element legen
    while (elements.some(e => e.x === element.x && e.y === element.y)) {
      element.x += 30
      element.y += 30
    }
    return [...elements, element]
  }
  return [element, ...elements.filter(e => e.type !== 'background')]
}

export function duplicateElement(elements, id) {
  const copy = { ...elements.find(e => e.id === id), id: newId(), locked: false }
  return addElement(elements, copy)
}

// Verschiebt ein Element an eine andere Stelle im Stapel. Der Hintergrund bleibt immer ganz unten.
export function moveElement(elements, id, toIndex) {
  const element = elements.find(e => e.id === id)
  if (!element || element.type === 'background') return elements
  const others = elements.filter(e => e.id !== id)
  const lowest = others[0]?.type === 'background' ? 1 : 0
  const index = Math.min(others.length, Math.max(lowest, toIndex))
  return [...others.slice(0, index), element, ...others.slice(index)]
}
