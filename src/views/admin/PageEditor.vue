<script setup>
// Canvas-Editor: die rechte Seite eines Eintrags oder die Kollage einer Reise frei gestalten.
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, onBeforeRouteLeave } from 'vue-router'
import { useDiaryStore } from '@/stores/diary'
import { useHistory } from '@/composables/useHistory'
import { uploadImage, deleteImage } from '@/utils/upload'
import { loadImage } from '@/utils/loadImage'
import { FONTS, loadFont } from '@/utils/fonts'
import { PAGES, createElement, createText, elementName, addElement, duplicateElement, moveElement } from '@/utils/canvas'
import { startCrop, cropResult, largestWindow, applyShape, fillPage } from '@/utils/crop'
import { collageToElements } from '@/utils/collage'
import CanvasStage from '@/components/admin/canvas/CanvasStage.vue'
import LayerList from '@/components/admin/canvas/LayerList.vue'
import PhotoTray from '@/components/admin/canvas/PhotoTray.vue'
import ShapeTools from '@/components/admin/canvas/ShapeTools.vue'
import TextTools from '@/components/admin/canvas/TextTools.vue'
import LibraryBrowser from '@/components/admin/LibraryBrowser.vue'

const route = useRoute()
const diary = useDiaryStore()
diary.load()

// Was wird gestaltet? /admin/eintrag/:id/seite oder /admin/reise/:id/seite
const { id: docId } = route.params
const isTrip = Boolean(route.meta.trip)
const page = isTrip ? PAGES.trip : PAGES.entry
const backLink = `/admin/${isTrip ? 'reise' : 'eintrag'}/${docId}`

// Das Dokument aus Firestore: Eintrag oder Reise
const source = computed(() => (isTrip ? diary.trips : diary.entries).find(d => d.id === docId))
const accent = computed(() => (isTrip ? null : source.value?.color || '#b91c1c')) // Seitenfarbe (Reisen haben keine)

// --- Zustand mit Rückgängig / Wiederholen ---
// elements = was auf der Seite liegt, photos = Foto-Ablage (im Eintrag das Feld "gallery")
const { state, snapshot, record, clear, undo, redo, canUndo, canRedo } = useHistory({ elements: [], photos: [] })
const ready = ref(false)
const savedSnapshot = ref(snapshot.value)
const editingId = ref(null) // Textfeld, das gerade bearbeitet wird
const dirty = computed(() => snapshot.value !== savedSnapshot.value || editingId.value !== null)

// Alle Foto-Dateien, die es im Storage gibt. Nicht mehr gebrauchte löschen wir beim Speichern.
let storedPaths = new Set()

// Reise mit der früheren Kollage: deren Bilder kommen in die Foto-Ablage und auf die Seite
async function fromCollage(cover) {
  const photos = cover.filter(Boolean).map(photo => ({ ...photo, caption: '' }))
  return { elements: await collageToElements(cover), photos }
}

let started = false
watch(
  source,
  async value => {
    if (!value || started) return
    started = true
    const start = isTrip && !value.canvas && value.cover
      ? await fromCollage(value.cover)
      : { elements: value.canvas?.elements || [], photos: value.gallery || [] }
    // JSON-Trick = echte Kopie, damit erst beim Speichern etwas geändert wird
    state.value = JSON.parse(JSON.stringify(start))
    record()
    clear()
    savedSnapshot.value = snapshot.value
    storedPaths = new Set(state.value.photos.map(p => p.path))
    ready.value = true
  },
  { immediate: true }
)

// --- Auswahl ---
const selectedId = ref(null)
const selected = computed(() => state.value.elements.find(e => e.id === selectedId.value))

// --- Elemente bearbeiten ---
// Setzt die neue Liste und merkt sich den Schritt fürs Rückgängigmachen
function setElements(elements) {
  state.value.elements = elements
  record()
}

function changeElement(id, changes) {
  setElements(state.value.elements.map(e => (e.id === id ? { ...e, ...changes } : e)))
}

// Werte am ausgewählten Element ändern, ohne schon einen Schritt zu merken
// (z.B. solange man am Regler zieht). Danach einmal record() aufrufen.
function preview(changes) {
  Object.assign(selected.value, changes)
}

function toggle(id, field) {
  const element = state.value.elements.find(e => e.id === id)
  changeElement(id, { [field]: !element[field] })
}

async function insert(type, image, name) {
  message.value = ''
  try {
    // ältere Fotos haben noch keine gespeicherte Grösse: dann am Bild nachschauen
    const { width, height } = image.width ? image : await loadImage(image.url)
    const element = createElement(type, { url: image.url, path: image.path, width, height }, name, page)
    setElements(addElement(state.value.elements, element))
    selectedId.value = element.id
  } catch (e) {
    message.value = e.message
  }
}

// --- Text ---
Object.keys(FONTS).forEach(loadFont) // alle Schriften bereithalten

async function insertText() {
  const element = createText(page)
  await loadFont(element.font)
  setElements(addElement(state.value.elements, element))
  beginText(element.id)
}

function beginText(id) {
  selectedId.value = id
  editingId.value = id
}

// Fertig geschrieben. Ein leeres Textfeld verschwindet.
function finishText() {
  if (!editingId.value) return
  const id = editingId.value
  editingId.value = null
  const element = state.value.elements.find(e => e.id === id)
  if (element && !element.text.trim()) {
    state.value.elements = state.value.elements.filter(e => e.id !== id)
    selectedId.value = null
  }
  record()
}

// Doppelklick: Text bearbeiten oder Bild zuschneiden
function open(id) {
  const element = state.value.elements.find(e => e.id === id)
  if (element.type === 'text') beginText(id)
  else beginCrop(id)
}

function duplicate() {
  setElements(duplicateElement(state.value.elements, selectedId.value))
  selectedId.value = state.value.elements.at(-1).id
}

function removeSelected() {
  if (!selected.value || selected.value.locked) return
  setElements(state.value.elements.filter(e => e.id !== selectedId.value))
  selectedId.value = null
}

function move(id, index) {
  setElements(moveElement(state.value.elements, id, index))
}

// --- Zuschneiden ---
// Solange crop gesetzt ist, läuft der Zuschneide-Modus. Übernommen wird erst beim Beenden (= ein Schritt zum Rückgängigmachen).
const crop = ref(null)

function beginCrop(id) {
  const element = state.value.elements.find(e => e.id === id)
  if (!element || element.locked || element.hidden) return
  selectedId.value = id
  crop.value = startCrop(element)
}

function finishCrop() {
  if (!crop.value) return
  const { element } = crop.value
  const changes = cropResult(crop.value)
  crop.value = null
  changeElement(element.id, changes)
}

function showWholeImage() {
  crop.value.window = largestWindow(crop.value.element.shape, crop.value.bounds)
}

// --- Fotos ---
const uploading = ref(false)
const usedPaths = computed(() => state.value.elements.map(e => e.path))
let left = false // Seite schon verlassen?

async function uploadPhotos(files) {
  uploading.value = true
  message.value = ''
  try {
    for (const file of files) {
      const image = await uploadImage(file, isTrip ? 'trips' : 'entries')
      if (left) return void deleteImage(image.path)
      storedPaths.add(image.path)
      state.value.photos.push({ ...image, caption: '' })
      record()
    }
  } catch (e) {
    message.value = 'Bild-Upload hat nicht geklappt: ' + e.message
  } finally {
    uploading.value = false
  }
}

function removePhoto(photo) {
  if (usedPaths.value.includes(photo.path)
    && !confirm('Dieses Foto ist auf der Seite. Wirklich aus der Ablage und von der Seite entfernen?')) return
  state.value.photos = state.value.photos.filter(p => p.path !== photo.path)
  state.value.elements = state.value.elements.filter(e => e.path !== photo.path)
  record()
}

// --- Speichern ---
const saving = ref(false)
const message = ref('')

async function save() {
  if (saving.value || uploading.value) return
  finishText()
  saving.value = true
  message.value = ''
  const text = snapshot.value
  const { elements, photos } = JSON.parse(text)
  try {
    const data = { ...source.value, gallery: photos, canvas: { elements } }
    delete data.cover // frühere Kollage: ihre Bilder sind jetzt in gallery
    await (isTrip ? diary.saveTrip(data) : diary.saveEntry(data))
    savedSnapshot.value = text
    // erst jetzt die entfernten Fotos wirklich löschen
    const kept = new Set(photos.map(p => p.path))
    const unused = [...storedPaths].filter(path => !kept.has(path))
    if (unused.length) {
      clear() // sonst könnte "Rückgängig" gelöschte Fotos zurückholen
      unused.forEach(path => storedPaths.delete(path))
      await Promise.all(unused.map(deleteImage))
    }
  } catch (e) {
    message.value = 'Speichern hat nicht geklappt: ' + e.message
  } finally {
    saving.value = false
  }
}

// --- Seite verlassen ---
onBeforeRouteLeave(async () => {
  finishCrop()
  finishText()
  if (saving.value) return false
  if ((dirty.value || uploading.value) && !confirm('Du hast ungespeicherte Änderungen. Seite wirklich verlassen?')) return false
  left = true
  // Fotos, die hochgeladen, aber nie gespeichert wurden, wieder löschen
  const saved = new Set(JSON.parse(savedSnapshot.value).photos.map(p => p.path))
  await Promise.all([...storedPaths].filter(path => !saved.has(path)).map(deleteImage))
})

// Tab schliessen oder neu laden: der Browser zeigt seine eigene Warnung
function onBeforeUnload(event) {
  if (dirty.value || uploading.value || saving.value || crop.value) event.preventDefault()
}

// --- Tastatur ---
function onKeydown(event) {
  if (event.target.closest?.('input, textarea, select')) return // dort gelten die normalen Tasten
  const key = event.key.toLowerCase()
  if (crop.value) {
    // beim Zuschneiden gelten nur Enter (fertig) und Esc (abbrechen)
    if (key === 'enter') finishCrop()
    else if (key === 'escape') crop.value = null
    else return
    event.preventDefault()
    return
  }
  if (event.ctrlKey || event.metaKey) {
    if (key === 'z' && !event.shiftKey) undo()
    else if (key === 'y' || key === 'z') redo()
    else return
  } else if (key === 'delete' || key === 'backspace') removeSelected()
  else return
  event.preventDefault()
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
  window.addEventListener('beforeunload', onBeforeUnload)
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  window.removeEventListener('beforeunload', onBeforeUnload)
})

// --- Werkzeugleiste ---
const TOOLS = { background: 'Hintergründe', sticker: 'Sticker', photo: 'Fotos', text: 'Text', shape: 'Formen' }
const tool = ref('photo')

// Textfeld ausgewählt: gleich die passenden Werkzeuge zeigen
watch(() => selected.value?.type, type => {
  if (type === 'text') tool.value = 'text'
})

const libraryName = item => item.tags.join(', ') || (item.type === 'background' ? 'Hintergrund' : 'Sticker')
</script>

<template>
  <div>
    <div class="flex flex-wrap items-center gap-3">
      <div class="mr-auto min-w-0">
        <RouterLink :to="backLink" class="text-sm text-stone-500 hover:underline">← zurück {{ isTrip ? 'zur Reise' : 'zum Eintrag' }}</RouterLink>
        <h1 class="font-koulen text-3xl">{{ isTrip ? 'Kollage' : 'Seite' }} gestalten<template v-if="source">: {{ source.title }}</template></h1>
      </div>
      <!-- beim Zuschneiden stehen hier andere Knöpfe -->
      <div v-if="crop" class="flex flex-wrap items-center gap-3">
        <span class="text-sm text-stone-600">Zieh am Rahmen, um zuzuschneiden</span>
        <button type="button" class="btn" @click="showWholeImage">Ganzes Bild</button>
        <button type="button" class="btn" title="Esc" @click="crop = null">Abbrechen</button>
        <button type="button" title="Enter" @click="finishCrop"
          class="cursor-pointer rounded bg-[#765030] px-4 py-2 text-white hover:opacity-90">Fertig</button>
      </div>
      <div v-else-if="ready" class="flex flex-wrap items-center gap-3">
        <span class="text-sm text-stone-500">{{ dirty ? 'Ungespeicherte Änderungen' : 'Alles gespeichert' }}</span>
        <button type="button" @click="undo" :disabled="!canUndo" title="Ctrl+Z" class="btn">↶ Rückgängig</button>
        <button type="button" @click="redo" :disabled="!canRedo" title="Ctrl+Y" class="btn">↷ Wiederholen</button>
        <button type="button" @click="save" :disabled="!dirty || saving || uploading"
          class="cursor-pointer rounded bg-[#765030] px-4 py-2 text-white hover:opacity-90 disabled:cursor-default disabled:opacity-50">
          {{ saving ? 'Speichern …' : 'Speichern' }}
        </button>
      </div>
    </div>

    <p v-if="message" class="mt-2 text-sm text-red-700">{{ message }}</p>
    <p v-if="diary.error" class="mt-6 text-red-700">Fehler beim Laden: {{ diary.error }}</p>
    <p v-else-if="!diary.loaded" class="mt-6 text-stone-500">Wird geladen …</p>
    <p v-else-if="!source" class="mt-6 text-red-700">{{ isTrip ? 'Diese Reise' : 'Diesen Eintrag' }} gibt es nicht.</p>
    <p v-else-if="!ready" class="mt-6 text-stone-500">Bilder werden geladen …</p>

    <div v-else class="mt-4 grid h-[calc(100dvh-13rem)] min-h-[32rem] grid-cols-[18rem_minmax(0,1fr)_17rem] gap-4">
      <!-- ================= EINFÜGEN ================= -->
      <section :inert="Boolean(crop)" class="flex flex-col overflow-hidden rounded-xl bg-white p-4 shadow-sm" :class="{ 'opacity-40': crop }">
        <div class="flex flex-wrap gap-1">
          <button v-for="(label, key) in TOOLS" :key="key" type="button" @click="tool = key"
            class="cursor-pointer rounded border border-[#765030] px-2 py-1 text-sm"
            :class="tool === key ? 'bg-[#765030] text-white' : 'text-[#765030]'">{{ label }}</button>
        </div>
        <div class="mt-4 min-h-0 flex-1 overflow-y-auto p-1">
          <PhotoTray v-if="tool === 'photo'" :photos="state.photos" :used-paths="usedPaths" :uploading="uploading"
            @upload="uploadPhotos" @select="insert('photo', $event, $event.caption || 'Foto')" @remove="removePhoto" />
          <template v-else-if="tool === 'text'">
            <button type="button" @click="insertText" class="mb-5 cursor-pointer text-sm text-[#765030] hover:underline">+ Textfeld einfügen</button>
            <p v-if="selected?.type !== 'text'" class="text-sm text-stone-500">Oder wähle auf der Seite ein Textfeld aus. Mit Doppelklick änderst du den Text.</p>
            <p v-else-if="selected.locked" class="text-sm text-stone-500">Dieses Textfeld ist gesperrt.</p>
            <TextTools v-else :key="selectedId" :element="selected" :accent="accent" @preview="preview" @commit="record" />
          </template>
          <template v-else-if="tool === 'shape'">
            <p v-if="!selected || selected.type === 'text'" class="text-sm text-stone-500">Wähle zuerst auf der Seite ein Bild aus.</p>
            <p v-else-if="selected.locked" class="text-sm text-stone-500">Dieses Bild ist gesperrt.</p>
            <ShapeTools v-else :key="selectedId" :element="selected" :accent="accent" @preview="preview" @commit="record"
              @shape="changeElement(selectedId, applyShape(selected, $event))" />
          </template>
          <LibraryBrowser v-else :key="tool" :type="tool" @select="insert(tool, $event, libraryName($event))" />
        </div>
      </section>

      <!-- ================= SEITE ================= -->
      <CanvasStage :elements="state.elements" :page="page" :selected-id="selectedId" :crop="crop" :editing-id="editingId" :accent="accent" class="rounded-xl bg-stone-200"
        @select="selectedId = $event" @change="changeElement"
        @open="open" @crop-window="crop.window = $event" @crop-end="finishCrop"
        @text-input="preview({ text: $event })" @text-end="finishText" />

      <!-- ================= EBENEN ================= -->
      <section :inert="Boolean(crop)" class="flex flex-col overflow-hidden rounded-xl bg-white p-4 shadow-sm" :class="{ 'opacity-40': crop }">
        <h2 class="font-koulen text-xl">Ebenen</h2>
        <LayerList class="mt-2 min-h-0 flex-1 overflow-y-auto" :elements="state.elements" :selected-id="selectedId"
          @select="selectedId = $event" @move="move" @toggle="toggle" />

        <!-- Ausgewähltes Element -->
        <div v-if="selected" class="mt-3 border-t border-stone-200 pt-3">
          <p class="truncate text-sm text-stone-500">Ausgewählt: {{ elementName(selected) }}</p>
          <div class="mt-2 grid grid-cols-2 gap-2">
            <button v-if="selected.type === 'text'" type="button" class="btn col-span-2" :disabled="selected.locked || selected.hidden"
              @click="beginText(selected.id)">Text bearbeiten</button>
            <template v-else>
              <button type="button" class="btn" :disabled="selected.locked || selected.hidden" @click="beginCrop(selected.id)">zuschneiden</button>
              <button type="button" class="btn" :disabled="selected.locked" @click="tool = 'shape'">Form &amp; Rahmen</button>
            </template>
            <button v-if="selected.type === 'background'" type="button" class="btn" :disabled="selected.locked"
              @click="changeElement(selected.id, fillPage(selected, page))">Seite füllen</button>
            <template v-if="selected.type !== 'background'">
              <button type="button" class="btn" @click="move(selected.id, state.elements.length)">ganz nach vorne</button>
              <button type="button" class="btn" @click="move(selected.id, 0)">ganz nach hinten</button>
              <button type="button" class="btn" @click="duplicate">duplizieren</button>
            </template>
            <button type="button" class="btn text-red-700" :disabled="selected.locked" @click="removeSelected">löschen</button>
          </div>
          <p v-if="selected.locked" class="mt-2 text-xs text-stone-500">
            Gesperrt: Klick oben auf das Schloss, um das Element zu bearbeiten oder zu löschen.
          </p>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
@reference "@/assets/main.css";

.btn {
  @apply cursor-pointer rounded border border-stone-300 bg-white px-2 py-1 text-sm hover:bg-stone-50 disabled:cursor-default disabled:opacity-40;
}
</style>
