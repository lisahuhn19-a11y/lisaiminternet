<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useDiaryStore } from '@/stores/diary'
import EntryPages from '@/components/book/EntryPages.vue'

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
    highlights: [],
    recommendations: [],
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
    }
  },
  { immediate: true }
)

// Reise für die Vorschau (für Land und Link)
const previewTrip = computed(() => diary.trips.find(t => t.id === form.value?.tripId))

// --- Listen bearbeiten ---
function addHighlight() { form.value.highlights.push('') }
function removeHighlight(i) { form.value.highlights.splice(i, 1) }
function addRecommendation() { form.value.recommendations.push({ text: '', url: '' }) }
function removeRecommendation(i) { form.value.recommendations.splice(i, 1) }

// --- Speichern / Löschen ---
const saving = ref(false)
const message = ref('')

async function save() {
  saving.value = true
  message.value = ''
  try {
    // leere Zeilen weglassen, leere Links entfernen
    const entry = {
      ...form.value,
      highlights: form.value.highlights.map(h => h.trim()).filter(Boolean),
      recommendations: form.value.recommendations
        .filter(r => r.text.trim())
        .map(r => (r.url?.trim() ? { text: r.text.trim(), url: r.url.trim() } : { text: r.text.trim() })),
    }
    await diary.saveEntry(entry)
    router.push('/admin')
  } catch (e) {
    message.value = 'Speichern hat nicht geklappt: ' + e.message
  } finally {
    saving.value = false
  }
}

async function remove() {
  if (!confirm(`Eintrag «${form.value.title}» wirklich löschen? Das kann man nicht rückgängig machen.`)) return
  await diary.deleteEntry(form.value.id)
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
      <form @submit.prevent="save" class="space-y-4 rounded-xl bg-white p-5 shadow-sm">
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
            <input v-model="form.date" type="date" required class="input">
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

        <label class="block">
          <span class="text-sm text-stone-600">Text</span>
          <textarea v-model="form.text" rows="8" placeholder="Heute habe ich …" class="input"></textarea>
        </label>

        <!-- Highlights -->
        <fieldset>
          <legend class="text-sm text-stone-600">Persönliche Highlights</legend>
          <div v-for="(h, i) in form.highlights" :key="i" class="mt-2 flex gap-2">
            <input v-model="form.highlights[i]" placeholder="z.B. Himbeerglace" class="input mt-0">
            <button type="button" @click="removeHighlight(i)" class="btn-remove" title="entfernen">✕</button>
          </div>
          <button type="button" @click="addHighlight" class="btn-add">+ Highlight</button>
        </fieldset>

        <!-- Empfehlungen -->
        <fieldset>
          <legend class="text-sm text-stone-600">Empfehlungen (Link optional)</legend>
          <div v-for="(rec, i) in form.recommendations" :key="i" class="mt-2 flex gap-2">
            <input v-model="rec.text" placeholder="Tipp, z.B. Lamazoo" class="input mt-0">
            <input v-model="rec.url" type="url" placeholder="https://…" class="input mt-0">
            <button type="button" @click="removeRecommendation(i)" class="btn-remove" title="entfernen">✕</button>
          </div>
          <button type="button" @click="addRecommendation" class="btn-add">+ Empfehlung</button>
        </fieldset>

        <p v-if="message" class="text-sm text-red-700">{{ message }}</p>

        <div class="flex items-center gap-3 pt-2">
          <button :disabled="saving" class="rounded bg-[#765030] px-4 py-2 text-white hover:opacity-90 disabled:opacity-50">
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
        <p class="mb-2 text-sm text-stone-500">Vorschau</p>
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