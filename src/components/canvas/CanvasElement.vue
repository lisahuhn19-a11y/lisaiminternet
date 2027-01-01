<script setup>
// Zeichnet EIN Element der Seite. Wird im Buch und im Editor benutzt.
// Wichtig: Im Template darf aussen nur die VGroup stehen (kein Kommentar), sonst stimmt die Ebenen-Reihenfolge nicht.
import { shallowRef, ref, computed, watch } from 'vue'
import { VGroup, VImage, VRect, VShape, VText } from '@/utils/konva'
import { loadImage } from '@/utils/loadImage'
import { SHAPES, innerRect } from '@/utils/shapes'
import { FULL_CROP } from '@/utils/crop'
import { LINE_HEIGHT, resolveColor } from '@/utils/canvas'
import { FONTS, loadedFonts, loadFont } from '@/utils/fonts'

const props = defineProps({
  element: { type: Object, required: true },
  editable: { type: Boolean, default: false },
  invisible: { type: Boolean, default: false }, // während dem Zuschneiden
  editingText: { type: Boolean, default: false }, // Text wird gerade im Eingabefeld bearbeitet
  accent: { type: String, default: null }, // Seitenfarbe
})

const isText = computed(() => props.element.type === 'text')
watch(() => props.element.font, font => font && loadFont(font), { immediate: true })

const image = shallowRef(null)
const failed = ref(false)

watch(
  () => props.element.url,
  async url => {
    image.value = null
    failed.value = false
    if (!url) return // Textfeld
    try {
      const loaded = await loadImage(url)
      if (url === props.element.url) image.value = loaded
    } catch {
      if (url === props.element.url) failed.value = true
    }
  },
  { immediate: true }
)

const shape = computed(() => SHAPES[props.element.shape] ?? SHAPES.rect)

// Platz des Bildes im Element (bei Polaroid und Briefmarke kleiner, wegen dem weissen Rand)
const inner = computed(() => innerRect(props.element.shape, props.element.width, props.element.height))

// Ausschnitt in Bild-Pixeln
const crop = computed(() => {
  const { x, y, width, height } = props.element.crop ?? FULL_CROP
  const { naturalWidth = 0, naturalHeight = 0 } = image.value ?? {}
  return { x: x * naturalWidth, y: y * naturalHeight, width: width * naturalWidth, height: height * naturalHeight }
})

// Maske: alles ausserhalb des Umrisses wird abgeschnitten
const clipFunc = computed(() => {
  const { path } = shape.value
  const { width, height } = inner.value
  return path && (ctx => path(ctx, width, height))
})

// Äusserer Umriss: für den Rand von Briefmarke/Polaroid und für den Rahmen
function drawOutline(ctx, node) {
  const outline = shape.value.framePath ?? shape.value.path
  ctx.beginPath()
  if (outline) outline(ctx, node.width(), node.height())
  else ctx.rect(0, 0, node.width(), node.height())
  ctx.fillStrokeShape(node)
}
</script>

<template>
  <VGroup :config="{
    id: element.id,
    x: element.x,
    y: element.y,
    rotation: element.rotation,
    visible: !invisible,
    draggable: editable && !element.locked,
    listening: editable && !element.locked,
  }">
    <template v-if="isText">
      <VText v-if="loadedFonts.has(element.font)" :config="{
        text: element.text, width: element.width, align: element.align, lineHeight: LINE_HEIGHT,
        fontFamily: FONTS[element.font].family, fontSize: element.fontSize,
        fill: resolveColor(element.color, accent), opacity: editingText ? 0 : 1,
      }" />
    </template>
    <VShape v-if="shape.frame" :config="{
      width: element.width, height: element.height, sceneFunc: drawOutline,
      fill: resolveColor(element.frameColor || shape.frameColor, accent), shadowColor: 'black', shadowOpacity: 0.25, shadowBlur: 12, shadowOffsetY: 4,
    }" />
    <VGroup v-if="!isText" :config="{ x: inner.x, y: inner.y, clipFunc }">
      <VImage :config="{ image, crop, width: inner.width, height: inner.height }" />
      <VRect v-if="failed && editable" :config="{
        width: inner.width, height: inner.height, fill: '#e7e5e4', stroke: '#b91c1c', dash: [12, 8],
      }" />
    </VGroup>
    <VShape v-if="element.borderWidth" :config="{
      width: element.width, height: element.height, sceneFunc: drawOutline, listening: false,
      stroke: resolveColor(element.borderColor || '#765030', accent), strokeWidth: element.borderWidth,
      lineJoin: shape.framePath ? 'round' : 'miter',
    }" />
  </VGroup>
</template>
