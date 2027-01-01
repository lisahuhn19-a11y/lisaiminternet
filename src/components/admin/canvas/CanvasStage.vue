<script setup>
// Arbeitsfläche des Canvas-Editors: Elemente anklicken, schieben, skalieren, drehen und zuschneiden.
import { ref, computed, watch, nextTick } from 'vue'
import { VStage, VLayer, VGroup, VRect, VTransformer } from '@/utils/konva'
import { useElementSize } from '@/composables/useElementSize'
import { PAGE_WIDTH } from '@/utils/canvas'
import { FULL_CROP, cropResult, moveWindow, resizeWindow } from '@/utils/crop'
import { SHAPES } from '@/utils/shapes'
import CanvasElement from '@/components/canvas/CanvasElement.vue'
import TextEditor from '@/components/admin/canvas/TextEditor.vue'

const props = defineProps({
  elements: { type: Array, required: true },
  page: { type: Object, required: true }, // Format der Seite (siehe PAGES in canvas.js)
  selectedId: { type: String, default: null },
  crop: { type: Object, default: null }, // läuft gerade ein Zuschneiden? (siehe startCrop in crop.js)
  editingId: { type: String, default: null }, // Textfeld, das gerade bearbeitet wird
  accent: { type: String, default: null }, // Seitenfarbe
})
// select: id oder null. change: id und die geänderten Werte (erst beim Loslassen)
// open: id (Doppelklick). crop-window: neuer Ausschnitt. crop-end: Klick neben das Bild
// text-input: neuer Text. text-end: fertig geschrieben
const emit = defineEmits(['select', 'change', 'open', 'crop-window', 'crop-end', 'text-input', 'text-end'])

const MARGIN = 60 // Rand um die Seite, damit man die Anfasser auch am Seitenrand sieht
const MIN_SIZE = 15 // kleinste Elementgrösse in Bildschirm-Pixeln
const MIN_TEXT_WIDTH = 40 // schmalstes Textfeld in Seiten-Einheiten

// Nicht kleiner als MIN_SIZE werden (kleine Elemente darf man aber immer noch vergrössern und drehen)
function limitSize(oldBox, newBox) {
  const tooSmall = Math.min(newBox.width, newBox.height) < MIN_SIZE
  const shrinking = newBox.width < oldBox.width || newBox.height < oldBox.height
  return tooSmall && shrinking ? oldBox : newBox
}

const box = ref(null)
const { width, height } = useElementSize(box)

// Die ganze Seite soll in die Arbeitsfläche passen
const scale = computed(() => Math.min(
  width.value / (PAGE_WIDTH + 2 * MARGIN),
  height.value / (props.page.height + 2 * MARGIN)
))
const left = computed(() => (width.value - PAGE_WIDTH * scale.value) / 2)
const top = computed(() => (height.value - props.page.height * scale.value) / 2)

const visible = computed(() => props.elements.filter(e => !e.hidden))

const selectedType = computed(() => props.elements.find(e => e.id === props.selectedId)?.type)
const editingElement = computed(() => visible.value.find(e => e.id === props.editingId))

// --- Anfasser ---
const stage = ref(null)
const transformer = ref(null)

// Anfasser ans ausgewählte Element hängen (gesperrte und ausgeblendete bekommen keine)
async function attachTransformer() {
  await nextTick()
  if (!transformer.value) return
  const element = !props.crop && visible.value.find(e => e.id === props.selectedId && !e.locked)
  const node = element && stage.value.getNode().findOne('#' + element.id)
  transformer.value.getNode().nodes(node ? [node] : [])
}
watch([() => props.selectedId, () => props.elements, () => !props.crop, scale, transformer], attachTransformer, { deep: true, flush: 'post' })

const round = n => Math.round(n * 100) / 100

// Alle Maus-Ereignisse kommen bei der Stage an. Zu welchem Element gehört das getroffene Stück?
function elementOf(node) {
  const element = props.elements.find(e => e.id === node.id())
  return element || (node.getParent() && elementOf(node.getParent()))
}

function onPointerDown({ target }) {
  if (props.crop) {
    if (target === target.getStage()) emit('crop-end')
    return
  }
  const element = elementOf(target)
  if (element) emit('select', element.id)
  else if (target === target.getStage()) emit('select', null) // Klick neben alle Elemente
}

function onDragEnd({ target }) {
  const element = elementOf(target)
  if (element) emit('change', element.id, { x: round(target.x()), y: round(target.y()) })
}

// Textfeld an der Seite ziehen: Der Text soll neu umbrechen, statt verzerrt zu werden
function onTransform() {
  const transformerNode = transformer.value.getNode()
  const node = transformerNode.nodes()[0]
  const text = node.findOne('Text')
  if (!text || !transformerNode.getActiveAnchor()?.startsWith('middle')) return
  text.width(Math.max(MIN_TEXT_WIDTH, text.width() * node.scaleX()))
  node.scale({ x: 1, y: 1 })
}

// Konva ändert beim Ziehen nur den Massstab. Wir rechnen ihn in Breite und Höhe um.
function onTransformEnd() {
  const node = transformer.value.getNode().nodes()[0]
  const element = elementOf(node)
  const scaleX = node.scaleX()
  const changes = { x: round(node.x()), y: round(node.y()), rotation: round(node.rotation()) }
  if (element.type === 'text') {
    changes.width = round(node.findOne('Text').width() * scaleX)
    changes.fontSize = round(element.fontSize * scaleX)
  } else {
    changes.width = round(element.width * scaleX)
    changes.height = round(element.height * node.scaleY())
    if (element.borderWidth) changes.borderWidth = round(element.borderWidth * scaleX)
  }
  node.scale({ x: 1, y: 1 })
  emit('change', element.id, changes)
}

function onDoubleClick({ target }) {
  const element = !props.crop && elementOf(target)
  if (element) emit('open', element.id)
}

// --- Zuschneiden ---
// Zu sehen: das ganze Bild blass, darüber der Ausschnitt (fertig mit Form) und ein Rahmen mit Anfassern
const cropRect = ref(null)
const cropTransformer = ref(null)

watch(cropTransformer, async transformerComponent => {
  await nextTick()
  if (transformerComponent && cropRect.value) transformerComponent.getNode().nodes([cropRect.value.getNode()])
}, { flush: 'post' })

const cropPose = computed(() => {
  const { x, y, rotation } = props.crop.element
  return { x, y, rotation }
})
const wholeImage = computed(() => ({
  url: props.crop.element.url, rotation: 0, shape: 'rect', crop: FULL_CROP, ...props.crop.bounds,
}))
const croppedElement = computed(() => ({ ...props.crop.element, ...cropResult(props.crop), id: 'crop-preview' }))
const cropSquare = computed(() => Boolean(SHAPES[props.crop.element.shape]?.square))

function onCropMove({ target }) {
  const window = moveWindow(props.crop, target.x(), target.y())
  target.position({ x: window.x, y: window.y })
  emit('crop-window', window)
}

function onCropResize() {
  const node = cropRect.value.getNode()
  const window = resizeWindow(
    props.crop,
    node.width() * node.scaleX(),
    node.height() * node.scaleY(),
    cropTransformer.value.getNode().getActiveAnchor()
  )
  node.setAttrs({ ...window, scaleX: 1, scaleY: 1 })
  emit('crop-window', window)
}

const ANCHOR_STYLE = { anchorSize: 12, anchorCornerRadius: 6, anchorStroke: '#765030', borderStroke: '#765030', flipEnabled: false }
const CORNERS = ['top-left', 'top-right', 'bottom-left', 'bottom-right']
const SIDES = ['top-center', 'middle-left', 'middle-right', 'bottom-center']

function setCursor(cursor) {
  stage.value.getNode().container().style.cursor = cursor
}
</script>

<template>
  <div ref="box" class="relative overflow-hidden">
    <!-- Papier wie im Buch, liegt hinter der Canvas -->
    <div class="absolute shadow-lg" :class="page.radius ? 'paper' : 'bg-white'" :style="{
      left: `${left}px`, top: `${top}px`, width: `${PAGE_WIDTH * scale}px`, height: `${page.height * scale}px`,
      '--page-radius': `${page.radius * scale}px`,
    }"></div>

    <VStage v-if="width && height" ref="stage" class="absolute inset-0" :config="{ width, height }"
      @mousedown="onPointerDown" @touchstart="onPointerDown" @dragend="onDragEnd"
      @dblclick="onDoubleClick" @dbltap="onDoubleClick"
      @mouseover="elementOf($event.target) && setCursor('move')" @mouseout="setCursor('default')">
      <VLayer :config="{ x: left, y: top, scaleX: scale, scaleY: scale }">
        <!-- was über die Seite hinausragt, wird abgeschnitten -->
        <VGroup :config="{ clipFunc: ctx => ctx.roundRect(0, 0, PAGE_WIDTH, page.height, page.radius) }">
          <CanvasElement v-for="element in visible" :key="element.id" :element="element"
            :accent="accent" :editing-text="element.id === editingId" :editable="!crop" :invisible="crop?.element.id === element.id" />
        </VGroup>

        <template v-if="crop">
          <VGroup :config="{ ...cropPose, opacity: 0.35, listening: false }">
            <CanvasElement :element="wholeImage" />
          </VGroup>
          <CanvasElement :element="croppedElement" :accent="accent" />
          <VGroup :config="cropPose">
            <VRect ref="cropRect" :config="{ ...crop.window, fill: 'transparent', draggable: true }"
              @dragmove="onCropMove" @mouseenter="setCursor('move')" />
          </VGroup>
        </template>
      </VLayer>
      <VLayer>
        <VTransformer ref="transformer" @transform="onTransform" @transformend="onTransformEnd" :config="{
          ...ANCHOR_STYLE,
          enabledAnchors: selectedType === 'text' ? [...CORNERS, 'middle-left', 'middle-right'] : CORNERS,
          rotationSnaps: [0, 45, 90, 135, 180, 225, 270, 315],
          rotationSnapTolerance: 4,
          ignoreStroke: true,
          boundBoxFunc: limitSize,
        }" />
        <VTransformer v-if="crop" ref="cropTransformer" @transform="onCropResize" :config="{
          ...ANCHOR_STYLE,
          enabledAnchors: cropSquare ? CORNERS : [...CORNERS, ...SIDES],
          keepRatio: cropSquare,
          rotateEnabled: false,
        }" />
      </VLayer>
    </VStage>

    <TextEditor v-if="editingElement" :key="editingId" :element="editingElement" :scale="scale" :left="left" :top="top" :accent="accent"
      @input="emit('text-input', $event)" @end="emit('text-end')" />
  </div>
</template>
