<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useDiaryStore } from '@/stores/diary'
import { slugify } from '@/utils/slugify'
import { deleteImage } from '@/utils/upload'
import TripCanvas from '@/components/book/TripCanvas.vue'
import DateInput from '@/components/admin/DateInput.vue'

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
      form.value = { title: '', country: '', slug: '', startDate: '', endDate: '' }
    } else {
      const trip = diary.trips.find(t => t.id === route.params.id)
      form.value = trip ? JSON.parse(JSON.stringify(trip)) : null
      slugTouched.value = true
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

// --- Speichern / Löschen ---

// "Kollage gestalten": Formular prüfen, speichern und danach den Canvas-Editor öffnen
function saveAndDesign(event) {
  if (event.target.form.reportValidity()) save(true)
}

async function save(openPage = false) {
  if (problems.value.length) return
  saving.value = true
  message.value = ''
  try {
    const id = await diary.saveTrip({ ...form.value, slug: slugify(form.value.slug) })
    router.push(openPage ? `/admin/reise/${id}/seite` : '/admin')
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
  // alle Bilder dieser Reise mitlöschen (cover = frühere Kollage)
  const images = [...(form.value.gallery || []), ...(form.value.cover || [])]
  await Promise.all(images.map(img => deleteImage(img?.path)))
  router.push('/admin')
}
</script>

<template>
  <div class="max-w-xl">
    <RouterLink to="/admin" class="text-sm text-stone-500 hover:underline">← zurück zur Übersicht</RouterLink>
    <h1 class="mt-2 font-koulen text-3xl">{{ isNew ? 'Neue Reise' : 'Reise bearbeiten' }}</h1>

    <p v-if="!diary.loaded" class="mt-6 text-stone-500">Wird geladen …</p>
    <p v-else-if="!form" class="mt-6 text-red-700">Diese Reise gibt es nicht.</p>

    <form v-else @submit.prevent="save()" class="mt-6 space-y-4 rounded-xl bg-white p-5 shadow-sm">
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
          <DateInput v-model="form.startDate" />
        </label>
        <label class="block">
          <span class="text-sm text-stone-600">Bis</span>
          <DateInput v-model="form.endDate" />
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

      <!-- Kollage: wird im Canvas-Editor gestaltet -->
      <fieldset>
        <legend class="text-sm text-stone-600">Kollage (unter Land und Datum)</legend>
        <TripCanvas v-if="form.canvas || form.cover?.some(Boolean)" :trip="form" class="mt-2 border border-stone-200" />
        <button type="button" @click="saveAndDesign" :disabled="saving || problems.length"
          class="mt-2 cursor-pointer rounded border border-[#765030] px-3 py-1 text-sm text-[#765030] hover:bg-[#765030] hover:text-white disabled:opacity-50">
          Speichern &amp; Kollage gestalten →
        </button>
      </fieldset>

      <ul v-if="problems.length" class="space-y-1 text-sm text-red-700">
        <li v-for="p in problems" :key="p">{{ p }}</li>
      </ul>
      <p v-if="message" class="text-sm text-red-700">{{ message }}</p>

      <div class="flex items-center gap-3 pt-2">
        <button :disabled="saving || problems.length"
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