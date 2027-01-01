// Rechnen mit Bildausschnitten.
// element.crop = sichtbarer Teil des Bildes, als Anteil von 0 bis 1: { x, y, width, height }
import { SHAPES, frameOf, innerRect } from '@/utils/shapes'
import { PAGE_WIDTH } from '@/utils/canvas'

export const FULL_CROP = { x: 0, y: 0, width: 1, height: 1 }

const MIN_WINDOW = 30 // kleinster Ausschnitt in Seiten-Einheiten
const clamp = (value, min, max) => Math.min(max, Math.max(min, value))
const round = (n, digits = 2) => Number(n.toFixed(digits))

// Punkt im (evtl. gedrehten) Element → Punkt auf der Seite
function toPage(element, x, y) {
  const angle = (element.rotation * Math.PI) / 180
  return {
    x: element.x + x * Math.cos(angle) - y * Math.sin(angle),
    y: element.y + x * Math.sin(angle) + y * Math.cos(angle),
  }
}

// Zuschneiden beginnen. Alles gemessen ab der linken oberen Ecke des Elements:
// bounds = das ganze Bild, window = der sichtbare Ausschnitt
export function startCrop(element) {
  const crop = element.crop ?? FULL_CROP
  const window = innerRect(element.shape, element.width, element.height)
  const width = window.width / crop.width
  const height = window.height / crop.height
  return {
    element,
    window,
    bounds: { x: window.x - crop.x * width, y: window.y - crop.y * height, width, height },
  }
}

// Ergebnis des Zuschneidens: neuer Ausschnitt, neue Lage und Grösse des Elements
export function cropResult({ element, bounds, window }) {
  const frame = frameOf(element.shape, window.width, window.height)
  const corner = toPage(element, window.x - frame.left, window.y - frame.top)
  return {
    crop: {
      x: round((window.x - bounds.x) / bounds.width, 5),
      y: round((window.y - bounds.y) / bounds.height, 5),
      width: round(window.width / bounds.width, 5),
      height: round(window.height / bounds.height, 5),
    },
    x: round(corner.x),
    y: round(corner.y),
    width: round(window.width + frame.left + frame.right),
    height: round(window.height + frame.top + frame.bottom),
  }
}

// Ausschnitt verschieben, ohne das Bild zu verlassen
export function moveWindow({ bounds, window }, x, y) {
  return {
    ...window,
    x: clamp(x, bounds.x, bounds.x + bounds.width - window.width),
    y: clamp(y, bounds.y, bounds.y + bounds.height - window.height),
  }
}

// Ausschnitt an einem Anfasser ziehen (z.B. "top-left" oder "middle-right"). Die Gegenseite bleibt stehen.
export function resizeWindow({ element, bounds, window }, width, height, anchor) {
  const fromLeft = anchor.includes('left')
  const fromTop = anchor.includes('top')
  const right = window.x + window.width
  const bottom = window.y + window.height

  let w = clamp(width, MIN_WINDOW, fromLeft ? right - bounds.x : bounds.x + bounds.width - window.x)
  let h = clamp(height, MIN_WINDOW, fromTop ? bottom - bounds.y : bounds.y + bounds.height - window.y)
  if (SHAPES[element.shape]?.square) w = h = Math.min(w, h)

  return { x: fromLeft ? right - w : window.x, y: fromTop ? bottom - h : window.y, width: w, height: h }
}

// Grösster Ausschnitt in einem Bereich, der zur Form passt (bei quadratischen Formen: in der Mitte)
export function largestWindow(shape, area) {
  if (!SHAPES[shape]?.square) return { ...area }
  const side = Math.min(area.width, area.height)
  return {
    x: area.x + (area.width - side) / 2,
    y: area.y + (area.height - side) / 2,
    width: side,
    height: side,
  }
}

// Andere Form wählen. Das Bild bleibt gleich gross und an der gleichen Stelle.
export function applyShape(element, shape) {
  const { bounds, window } = startCrop(element)
  const target = { ...element, shape }
  const result = { shape, ...cropResult({ element: target, bounds, window: largestWindow(shape, window) }) }

  const before = toPage(element, element.width / 2, element.height / 2)
  const after = toPage({ ...target, ...result }, result.width / 2, result.height / 2)
  result.x = round(result.x + before.x - after.x)
  result.y = round(result.y + before.y - after.y)
  return result
}

// Element ungedreht und mittig so gross machen, dass es die ganze Seite füllt (für Hintergründe)
export function fillPage(element, page) {
  const scale = Math.max(PAGE_WIDTH / element.width, page.height / element.height)
  const width = element.width * scale
  const height = element.height * scale
  return {
    x: round((PAGE_WIDTH - width) / 2),
    y: round((page.height - height) / 2),
    width: round(width),
    height: round(height),
    rotation: 0,
  }
}
