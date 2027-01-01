// Lädt nur die Teile von Konva, die wir brauchen (kleinere Datei für Besucher).
// Kommt eine neue Form dazu (z.B. Line), hier ergänzen.
import 'konva/lib/shapes/Image'
import 'konva/lib/shapes/Rect'
import 'konva/lib/shapes/Text'
import 'konva/lib/shapes/Transformer'

export {
  Stage as VStage,
  Layer as VLayer,
  Group as VGroup,
  Image as VImage,
  Rect as VRect,
  Shape as VShape,
  Text as VText,
  Transformer as VTransformer,
} from 'vue-konva/core'
