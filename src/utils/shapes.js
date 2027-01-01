// Formen (Masken) für Bilder auf der Seite.
// path:   zeichnet den Umriss in ein Feld von w × h (fehlt er, bleibt das Bild rechteckig)
// square: die Form ist immer gleich breit wie hoch
// frame:  weisser Rand ums Bild, berechnet aus der Bildgrösse
// framePath: Umriss dieses Randes (fehlt er, ist der Rand rechteckig)
// frameColor: Farbe des Randes, solange keine andere gewählt ist
export const SHAPES = {
  rect: { label: 'Rechteck' },
  square: { label: 'Quadrat', square: true },
  rounded: { label: 'Abgerundet', path: (ctx, w, h) => ctx.roundRect(0, 0, w, h, Math.min(w, h) * 0.1) },
  circle: { label: 'Kreis', square: true, path: (ctx, w, h) => ctx.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, Math.PI * 2) },
  heart: { label: 'Herz', square: true, path: heartPath },
  stamp: {
    label: 'Briefmarke',
    frame: (w, h) => {
      const border = Math.min(w, h) * 0.07
      return { left: border, top: border, right: border, bottom: border }
    },
    framePath: stampPath,
    frameColor: '#fdfcf8',
  },
  polaroid: {
    label: 'Polaroid',
    frame: w => ({ left: w * 0.07, top: w * 0.07, right: w * 0.07, bottom: w * 0.24 }),
    frameColor: '#fdfcf8',
  },
}

const NO_FRAME = { left: 0, top: 0, right: 0, bottom: 0 }

// Rand einer Form für ein Bild von w × h
export function frameOf(shape, w, h) {
  return SHAPES[shape]?.frame?.(w, h) ?? NO_FRAME
}

// Umgekehrt: wo liegt das Bild in einem Element von width × height (mit Rand)?
export function innerRect(shape, width, height) {
  // Der Rand wächst im gleichen Verhältnis wie das Bild: einmal mit der ganzen Grösse rechnen ...
  const big = frameOf(shape, width, height)
  // ... und auf die Grösse ohne Rand zurückrechnen (massgebend ist die schmalere Seite bzw. die Breite)
  const base = shape === 'stamp' ? Math.min(width, height) : width
  const factor = base / (base + big.left + big.right)
  const left = big.left * factor
  const top = big.top * factor
  return {
    x: left,
    y: top,
    width: width - left - big.right * factor,
    height: height - top - big.bottom * factor,
  }
}

function heartPath(ctx, w, h) {
  ctx.moveTo(0.5 * w, 0.24 * h)
  ctx.bezierCurveTo(0.45 * w, 0.1 * h, 0.36 * w, 0.03 * h, 0.26 * w, 0.03 * h)
  ctx.bezierCurveTo(0.1 * w, 0.03 * h, 0, 0.16 * h, 0, 0.32 * h)
  ctx.bezierCurveTo(0, 0.58 * h, 0.27 * w, 0.76 * h, 0.5 * w, 0.98 * h)
  ctx.bezierCurveTo(0.73 * w, 0.76 * h, w, 0.58 * h, w, 0.32 * h)
  ctx.bezierCurveTo(w, 0.16 * h, 0.9 * w, 0.03 * h, 0.74 * w, 0.03 * h)
  ctx.bezierCurveTo(0.64 * w, 0.03 * h, 0.55 * w, 0.1 * h, 0.5 * w, 0.24 * h)
  ctx.closePath()
}

// Gezackter Rand: auf jeder Seite gleichmässig verteilte halbrunde Löcher
function stampPath(ctx, w, h) {
  const spacing = Math.min(w, h) * 0.075
  const columns = Math.round(w / spacing)
  const rows = Math.round(h / spacing)
  const stepX = w / columns
  const stepY = h / rows
  const r = Math.min(stepX, stepY) * 0.3
  const quarter = Math.PI / 2

  ctx.moveTo(0, 0)
  for (let i = 0; i < columns; i++) ctx.arc((i + 0.5) * stepX, 0, r, Math.PI, 0, true)
  ctx.lineTo(w, 0)
  for (let i = 0; i < rows; i++) ctx.arc(w, (i + 0.5) * stepY, r, -quarter, quarter, true)
  ctx.lineTo(w, h)
  for (let i = columns - 1; i >= 0; i--) ctx.arc((i + 0.5) * stepX, h, r, 0, Math.PI, true)
  ctx.lineTo(0, h)
  for (let i = rows - 1; i >= 0; i--) ctx.arc(0, (i + 0.5) * stepY, r, quarter, -quarter, true)
  ctx.closePath()
}
