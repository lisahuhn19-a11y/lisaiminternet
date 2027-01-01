<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useDiaryStore } from '@/stores/diary'
import EntryPages from '@/components/book/EntryPages.vue'
import { uploadImage, deleteImage } from '@/utils/upload'
import { mergeHighlights, cleanHighlights } from '@/utils/highlights'
import FocusPicker from '@/components/admin/FocusPicker.vue'
import DateInput from '@/components/admin/DateInput.vue'

const route = useRoute()
const router = useRouter()
const diary = useDiaryStore()
diary.load()

// Neuer Eintrag: /admin/eintrag/neu?reise=t1   Bearbeiten: /admin/eintrag/e2
const isNew = computed(() => !route.params.id)

// Das Formular: eine Kopie des Eintrags, damit erst beim Speichern etwas geändert wird
const form = ref(null)

function emptyEntry() {
  return {
    tripId: route.query.reise || diary.trips[0]?.id || '',
    place: '',
    date: new Date().toISOString().slice(0, 10), // heute, z.B. "2026-12-27"
    title: '',
    color: '#b91c1c',
    text: '',
    highlights: [], // Liste aus { text, url? }
    headerImage: null,
    gallery: [],
    published: false, // neue Einträge sind zuerst Entwürfe
  }
}

// Sobald die Daten geladen sind, das Formular füllen
watch(
  () => diary.loaded,
  loaded => {
    if (!loaded || form.value) return
    if (isNew.value) {
      form.value = emptyEntry()
    } else {
      const entry = diary.entries.find(e => e.id === route.params.id)
      // JSON-Trick = echte Kopie (inkl. Listen), damit das Original unverändert bleibt
      form.value = entry ? JSON.parse(JSON.stringify(entry)) : null
      // ältere Einträge haben noch keine Bilder-Felder
      if (form.value) {
        form.value.headerImage ??= null
        form.value.gallery ??= []
        form.value.published ??= true
        // frühere Empfehlungen in die Highlights übernehmen (gespeichert wird nur noch eine Liste)
        form.value.highlights = mergeHighlights(form.value)
        delete form.value.recommendations
      }
    }
  },
  { immediate: true }
)

// Reise für die Vorschau (für Land und Link)
const previewTrip = computed(() => diary.trips.find(t => t.id === form.value?.tripId))

// --- Listen bearbeiten ---
function addHighlight() { form.value.highlights.push({ text: '', url: '' }) }
function removeHighlight(i) { form.value.highlights.splice(i, 1) }

const saving = ref(false)
const message = ref('')

// --- Bilder ---
// Bilder werden sofort hochgeladen (damit die Vorschau sie zeigt).
// Entfernte Bilder werden erst beim Speichern wirklich gelöscht.
const uploading = ref(false)
const removedPaths = []

async function onHeaderSelected(event) {
  const file = event.target.files[0]
  if (!file) return
  uploading.value = true
  message.value = ''
  try {
    if (form.value.headerImage) removedPaths.push(form.value.headerImage.path)
    form.value.headerImage = await uploadImage(file, 'entries')
  } catch (e) {
    message.value = 'Bild-Upload hat nicht geklappt: ' + e.message
  } finally {
    uploading.value = false
    event.target.value = '' // damit man dasselbe Bild nochmals wählen kann
  }
}

function removeHeader() {
  removedPaths.push(form.value.headerImage.path)
  form.value.headerImage = null
}

async function onGallerySelected(event) {
  const files = [...event.target.files]
  if (!files.length) return
  uploading.value = true
  message.value = ''
  try {
    for (const file of files) {
      const image = await uploadImage(file, 'entries')
      form.value.gallery.push({ ...image, caption: '' })
    }
  } catch (e) {
    message.value = 'Bild-Upload hat nicht geklappt: ' + e.message
  } finally {
    uploading.value = false
    event.target.value = ''
  }
}

function removeGalleryImage(i) {
  const { path } = form.value.gallery[i]
  const elements = form.value.canvas?.elements || []
  if (elements.some(e => e.path === path)) {
    if (!confirm('Dieses Foto ist auf der gestalteten Seite. Wirklich auch dort entfernen?')) return
    form.value.canvas.elements = elements.filter(e => e.path !== path)
  }
  removedPaths.push(path)
  form.value.gallery.splice(i, 1)
}

// Bild in der Galerie nach vorne (-1) oder hinten (+1) schieben
function moveGalleryImage(i, direction) {
  const g = form.value.gallery
  const j = i + direction
  if (j < 0 || j >= g.length) return
  ;[g[i], g[j]] = [g[j], g[i]]
}

// --- Ausschnitt (Fokuspunkt) ---
// In der Galerie ist immer nur ein Ausschnitt-Wähler offen (gemerkt über den path des Bildes)
const focusOpenPath = ref(null)

function toggleGalleryFocus(img) {
  focusOpenPath.value = focusOpenPath.value === img.path ? null : img.path
}

// Fokuspunkt direkt im Bild-Objekt setzen → Vorschau passt sich sofort an
function setFocus(image, { focusX, focusY }) {
  image.focusX = focusX
  image.focusY = focusY
}

// --- Speichern / Löschen ---

// Zwei Knöpfe speichern das Formular: "Speichern" und "Seite gestalten" (öffnet danach den Canvas-Editor)
async function save(event) {
  const openPage = event.submitter?.value === 'seite'
  saving.value = true
  message.value = ''
  try {
    // leere Zeilen weglassen, leere Links entfernen
    const entry = {
      ...form.value,
      highlights: cleanHighlights(form.value.highlights),
    }
    const id = await diary.saveEntry(entry)
    // erst jetzt die entfernten Bilder wirklich löschen
    await Promise.all(removedPaths.map(deleteImage))
    router.push(openPage ? `/admin/eintrag/${id}/seite` : '/admin')
  } catch (e) {
    message.value = 'Speichern hat nicht geklappt: ' + e.message
  } finally {
    saving.value = false
  }
}

async function remove() {
  if (!confirm(`Eintrag «${form.value.title}» wirklich löschen? Das kann man nicht rückgängig machen.`)) return
  await diary.deleteEntry(form.value.id)
  // alle Bilder dieses Eintrags mitlöschen
  const paths = [form.value.headerImage?.path, ...form.value.gallery.map(img => img.path), ...removedPaths]
  await Promise.all(paths.map(deleteImage))
  router.push('/admin')
}
</script>

<template>
  <div>
    <RouterLink to="/admin" class="text-sm text-stone-500 hover:underline">← zurück zur Übersicht</RouterLink>
    <h1 class="mt-2 font-koulen text-3xl">{{ isNew ? 'Neuer Eintrag' : 'Eintrag bearbeiten' }}</h1>

    <p v-if="!diary.loaded" class="mt-6 text-stone-500">Wird geladen …</p>
    <p v-else-if="!form" class="mt-6 text-red-700">Diesen Eintrag gibt es nicht.</p>

    <div v-else class="mt-6 grid items-start gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <!-- ================= FORMULAR ================= -->
      <form id="entry-form" @submit.prevent="save" class="space-y-4 rounded-xl bg-white p-5 shadow-sm">
        <label class="block">
          <span class="text-sm text-stone-600">Reise</span>
          <select v-model="form.tripId" required class="input">
            <option v-for="trip in diary.trips" :key="trip.id" :value="trip.id">{{ trip.title }}</option>
          </select>
        </label>

        <div class="grid grid-cols-2 gap-3">
          <label class="block">
            <span class="text-sm text-stone-600">Ort</span>
            <input v-model="form.place" required placeholder="z.B. Santiago" class="input">
          </label>
          <label class="block">
            <span class="text-sm text-stone-600">Datum</span>
            <DateInput v-model="form.date" />
          </label>
        </div>

        <label class="block">
          <span class="text-sm text-stone-600">Titel</span>
          <input v-model="form.title" required placeholder="z.B. Atacamawüste & Himbeerglace" class="input">
        </label>

        <label class="flex items-center gap-3">
          <input v-model="form.color" type="color" class="h-10 w-14 cursor-pointer rounded border border-stone-300">
          <span class="text-sm text-stone-600">Seitenfarbe <span class="text-stone-400">{{ form.color }}</span></span>
        </label>

        <!-- Headerbild -->
        <fieldset>
          <legend class="text-sm text-stone-600">Headerbild</legend>
          <div v-if="form.headerImage" class="mt-1 flex items-center gap-3">
            <img :src="form.headerImage.url" alt="" class="h-16 w-28 rounded object-cover">
            <button type="button" @click="removeHeader" class="text-sm text-red-700 hover:underline">entfernen</button>
          </div>
          <FocusPicker v-if="form.headerImage" :image="form.headerImage" @update="setFocus(form.headerImage, $event)" />
          <label class="btn-add inline-block cursor-pointer">
            {{ form.headerImage ? 'anderes Bild wählen' : '+ Bild wählen' }}
            <input type="file" accept="image/*" @change="onHeaderSelected" class="hidden">
          </label>
        </fieldset>

        <label class="block">
          <span class="text-sm text-stone-600">Text</span>
          <textarea v-model="form.text" rows="8" placeholder="Heute habe ich …" class="input"></textarea>
        </label>

        <!-- Fotos: Ablage für die Gestaltung der rechten Seite -->
        <fieldset>
          <legend class="text-sm text-stone-600">Fotos (für die Gestaltung der rechten Seite)</legend>
          <div v-for="(img, i) in form.gallery" :key="img.path">
            <div class="mt-2 flex items-center gap-2">
              <img :src="img.url" alt="" class="h-12 w-20 shrink-0 rounded object-cover">
              <input v-model="img.caption" placeholder="Bildunterschrift (optional)" class="input mt-0">
              <button type="button" @click="toggleGalleryFocus(img)" class="btn-remove text-xs"
                :class="{ 'text-[#765030]': focusOpenPath === img.path }" title="Ausschnitt wählen">Ausschnitt</button>
              <button type="button" @click="moveGalleryImage(i, -1)" :disabled="i === 0" class="btn-remove disabled:opacity-30" title="nach vorne">↑</button>
              <button type="button" @click="moveGalleryImage(i, 1)" :disabled="i === form.gallery.length - 1" class="btn-remove disabled:opacity-30" title="nach hinten">↓</button>
              <button type="button" @click="removeGalleryImage(i)" class="btn-remove" title="entfernen">✕</button>
            </div>
            <FocusPicker v-if="focusOpenPath === img.path" :image="img" @update="setFocus(img, $event)" />
          </div>
          <label class="btn-add inline-block cursor-pointer">
            + Bilder hinzufügen
            <input type="file" accept="image/*" multiple @change="onGallerySelected" class="hidden">
          </label>
        </fieldset>

        <p v-if="uploading" class="text-sm text-stone-500">Bild wird hochgeladen …</p>

        <!-- Highlights -->
        <fieldset>
          <legend class="text-sm text-stone-600">Highlights (Link optional)</legend>
          <div v-for="(h, i) in form.highlights" :key="i" class="mt-2 flex gap-2">
            <input v-model="h.text" placeholder="z.B. Himbeerglace" class="input mt-0">
            <input v-model="h.url" type="url" placeholder="https://…" class="input mt-0">
            <button type="button" @click="removeHighlight(i)" class="btn-remove" title="entfernen">✕</button>
          </div>
          <button type="button" @click="addHighlight" class="btn-add">+ Highlight</button>
        </fieldset>

        <p v-if="message" class="text-sm text-red-700">{{ message }}</p>

        <!-- Veröffentlichen: nur veröffentlichte Einträge erscheinen im Buch -->
        <label class="flex items-center gap-3 rounded-lg border border-stone-300 bg-stone-50 px-3 py-2">
          <input v-model="form.published" type="checkbox" class="size-5 cursor-pointer accent-[#765030]">
          <span class="font-medium">Veröffentlicht (im Buch sichtbar)</span>
          <span v-if="!form.published" class="text-sm text-stone-500">Entwurf – nur du siehst ihn</span>
        </label>

        <div class="flex items-center gap-3 pt-2">
          <button :disabled="saving || uploading" class="rounded bg-[#765030] px-4 py-2 text-white hover:opacity-90 disabled:opacity-50">
            {{ saving ? 'Speichern …' : 'Speichern' }}
          </button>
          <RouterLink to="/admin" class="text-sm text-stone-500 hover:underline">Abbrechen</RouterLink>
          <button v-if="!isNew" type="button" @click="remove" class="ml-auto text-sm text-red-700 hover:underline">
            Löschen
          </button>
        </div>
      </form>

      <!-- ================= VORSCHAU ================= -->
      <div class="lg:sticky lg:top-6">
        <div class="mb-2 flex items-center justify-between">
          <p class="text-sm text-stone-500">
            Vorschau
            <span v-if="!form.published" class="ml-2 rounded-full bg-stone-200 px-2 py-0.5 text-xs text-stone-600">Entwurf</span>
          </p>
          <button form="entry-form" value="seite" :disabled="saving || uploading"
            class="cursor-pointer rounded border border-[#765030] px-3 py-1 text-sm text-[#765030] hover:bg-[#765030] hover:text-white disabled:opacity-50">
            Speichern &amp; rechte Seite gestalten →
          </button>
        </div>
        <div class="book relative">
          <div class="absolute inset-0 rounded-(--frame-radius) bg-[#765030] shadow-xl"></div>
          <div class="absolute inset-0 p-2 text-base">
            <EntryPages v-if="previewTrip" :trip="previewTrip" :entry="form" preview />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* kleine Hilfsklassen nur für dieses Formular */
@reference "@/assets/main.css";

.input {
  @apply mt-1 w-full rounded border border-stone-300 px-3 py-2 focus:border-stone-500 focus:outline-none;
}
.btn-add {
  @apply mt-2 text-sm text-[#765030] hover:underline;
}
.btn-remove {
  @apply shrink-0 rounded px-2 text-stone-400 hover:bg-stone-100 hover:text-red-700;
}
</style>