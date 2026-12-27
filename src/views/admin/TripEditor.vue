<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useDiaryStore } from '@/stores/diary'
import { slugify } from '@/utils/slugify'
import { uploadImage, deleteImage } from '@/utils/upload'
import CoverCollage from '@/components/book/CoverCollage.vue'
import FocusPicker from '@/components/admin/FocusPicker.vue'

const route = useRoute()
const router = useRouter()
const diary = useDiaryStore()
diary.load()

// Neue Reise: /admin/reise/neu   Bearbeiten: /admin/reise/t1
const isNew = computed(() => !route.params.id)
const form = ref(null)

// Bei neuen Reisen wird die Adresse automatisch aus dem Titel gemacht,
// bis du sie selbst änderst. Bei bestehenden Reisen bleibt sie, damit alte Links weiter gehen.
const slugTouched = ref(false)

watch(
  () => diary.loaded,
  loaded => {
    if (!loaded || form.value) return
    if (isNew.value) {
      form.value = { title: '', country: '', slug: '', startDate: '', endDate: '', cover: [null, null, null, null, null] }
    } else {
      const trip = diary.trips.find(t => t.id === route.params.id)
      form.value = trip ? JSON.parse(JSON.stringify(trip)) : null
      slugTouched.value = true
      // ältere Reisen haben noch keine Kollage: immer 5 Felder
      if (form.value) {
        const cover = form.value.cover || []
        form.value.cover = [0, 1, 2, 3, 4].map(i => cover[i] || null)
      }
    }
  },
  { immediate: true }
)

// Titel tippen → Adresse wird mitgeschrieben
watch(
  () => form.value?.title,
  title => {
    if (form.value && !slugTouched.value) form.value.slug = slugify(title || '')
  }
)

const tripEntries = computed(() => diary.entries.filter(e => e.tripId === form.value?.id))

// --- Prüfen, bevor gespeichert wird ---
const problems = computed(() => {
  if (!form.value) return []
  const list = []
  const slug = form.value.slug
  if (slug && diary.trips.some(t => t.slug === slug && t.id !== form.value.id)) {
    list.push('Diese Adresse hat schon eine andere Reise. Ändere den Titel oder die Adresse.')
  }
  if (form.value.startDate && form.value.endDate && form.value.endDate < form.value.startDate) {
    list.push('Das Enddatum liegt vor dem Startdatum.')
  }
  return list
})

const saving = ref(false)
const message = ref('')

// --- Kollage ---
// Klick auf ein Feld öffnet die Bildauswahl. Bilder werden sofort hochgeladen,
// entfernte Bilder erst beim Speichern wirklich gelöscht.
const fileInput = ref(null)
const uploading = ref(false)
const removedPaths = []
let slotIndex = 0

function pickSlot(i) {
  slotIndex = i
  fileInput.value.click()
}

async function onCoverSelected(event) {
  const file = event.target.files[0]
  if (!file) return
  uploading.value = true
  message.value = ''
  try {
    const old = form.value.cover[slotIndex]
    if (old) removedPaths.push(old.path)
    form.value.cover[slotIndex] = await uploadImage(file, 'trips')
  } catch (e) {
    message.value = 'Bild-Upload hat nicht geklappt: ' + e.message
  } finally {
    uploading.value = false
    event.target.value = ''
  }
}

function removeSlot(i) {
  removedPaths.push(form.value.cover[i].path)
  form.value.cover[i] = null
  if (focusIndex.value === i) focusIndex.value = null
}

// --- Ausschnitt (Fokuspunkt) für ein Feld der Kollage ---
const focusIndex = ref(null) // welches Feld gerade bearbeitet wird (null = keins)

function setCoverFocus({ focusX, focusY }) {
  const image = form.value.cover[focusIndex.value]
  image.focusX = focusX
  image.focusY = focusY
}

// --- Speichern / Löschen ---

async function save() {
  if (problems.value.length) return
  saving.value = true
  message.value = ''
  try {
    await diary.saveTrip({ ...form.value, slug: slugify(form.value.slug) })
    await Promise.all(removedPaths.map(deleteImage))
    router.push('/admin')
  } catch (e) {
    message.value = 'Speichern hat nicht geklappt: ' + e.message
  } finally {
    saving.value = false
  }
}

async function remove() {
  if (tripEntries.value.length) {
    alert(`Diese Reise hat noch ${tripEntries.value.length} Einträge. Lösch oder verschieb zuerst die Einträge.`)
    return
  }
  if (!confirm(`Reise «${form.value.title}» wirklich löschen?`)) return
  await diary.deleteTrip(form.value.id)
  const paths = [...form.value.cover.map(img => img?.path), ...removedPaths]
  await Promise.all(paths.map(deleteImage))
  router.push('/admin')
}
</script>

<template>
  <div class="max-w-xl">
    <RouterLink to="/admin" class="text-sm text-stone-500 hover:underline">← zurück zur Übersicht</RouterLink>
    <h1 class="mt-2 font-koulen text-3xl">{{ isNew ? 'Neue Reise' : 'Reise bearbeiten' }}</h1>

    <p v-if="!diary.loaded" class="mt-6 text-stone-500">Wird geladen …</p>
    <p v-else-if="!form" class="mt-6 text-red-700">Diese Reise gibt es nicht.</p>

    <form v-else @submit.prevent="save" class="mt-6 space-y-4 rounded-xl bg-white p-5 shadow-sm">
      <label class="block">
        <span class="text-sm text-stone-600">Titel (so steht es im Inhaltsverzeichnis)</span>
        <input v-model="form.title" required placeholder="z.B. Niederlande 2027 II" class="input">
      </label>

      <label class="block">
        <span class="text-sm text-stone-600">Land (gross auf der Übersichtsseite)</span>
        <input v-model="form.country" required placeholder="z.B. Niederlande" class="input">
      </label>

      <div class="grid grid-cols-2 gap-3">
        <label class="block">
          <span class="text-sm text-stone-600">Von</span>
          <input v-model="form.startDate" type="date" required class="input">
        </label>
        <label class="block">
          <span class="text-sm text-stone-600">Bis</span>
          <input v-model="form.endDate" type="date" required class="input">
        </label>
      </div>

      <label class="block">
        <span class="text-sm text-stone-600">Adresse</span>
        <div class="mt-1 flex items-center rounded border border-stone-300 focus-within:border-stone-500">
          <span class="pl-3 text-sm text-stone-400">/reisetagebuch/</span>
          <input v-model="form.slug" @input="slugTouched = true" required
            class="w-full rounded px-1 py-2 focus:outline-none">
        </div>
        <span v-if="!isNew" class="text-xs text-stone-400">
          Achtung: Wenn du die Adresse änderst, gehen alte Links auf diese Reise nicht mehr.
        </span>
      </label>

      <!-- Kollage -->
      <fieldset>
        <legend class="text-sm text-stone-600">Kollage (Klick auf ein Feld, um ein Bild zu wählen)</legend>
        <CoverCollage :images="form.cover" editable @pick="pickSlot" @remove="removeSlot" @focus="focusIndex = $event" class="mt-2" />
        <input ref="fileInput" type="file" accept="image/*" @change="onCoverSelected" class="hidden">
        <div v-if="focusIndex !== null && form.cover[focusIndex]" class="mt-3 rounded border border-stone-200 p-3">
          <div class="flex items-center justify-between">
            <span class="text-sm text-stone-600">Ausschnitt für Feld {{ focusIndex + 1 }}</span>
            <button type="button" @click="focusIndex = null" class="text-sm text-[#765030] hover:underline">Fertig</button>
          </div>
          <FocusPicker :image="form.cover[focusIndex]" @update="setCoverFocus" />
        </div>
        <p v-if="uploading" class="mt-2 text-sm text-stone-500">Bild wird hochgeladen …</p>
      </fieldset>

      <ul v-if="problems.length" class="space-y-1 text-sm text-red-700">
        <li v-for="p in problems" :key="p">{{ p }}</li>
      </ul>
      <p v-if="message" class="text-sm text-red-700">{{ message }}</p>

      <div class="flex items-center gap-3 pt-2">
        <button :disabled="saving || uploading || problems.length"
          class="rounded bg-[#765030] px-4 py-2 text-white hover:opacity-90 disabled:opacity-50">
          {{ saving ? 'Speichern …' : 'Speichern' }}
        </button>
        <RouterLink to="/admin" class="text-sm text-stone-500 hover:underline">Abbrechen</RouterLink>
        <button v-if="!isNew" type="button" @click="remove" class="ml-auto text-sm text-red-700 hover:underline">
          Löschen
        </button>
      </div>
    </form>
  </div>
</template>

<style scoped>
@reference "@/assets/main.css";

.input {
  @apply mt-1 w-full rounded border border-stone-300 px-3 py-2 focus:border-stone-500 focus:outline-none;
}
</style>