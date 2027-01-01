<script setup>
import { ref, onBeforeUnmount } from 'vue'
import { useLibraryStore, LIBRARY_TYPES } from '@/stores/library'
import { useDiaryStore } from '@/stores/diary'
import { detectMainColor } from '@/utils/colors'
import { parseTags } from '@/utils/tags'
import ColorSelect from '@/components/admin/ColorSelect.vue'
import LibraryBrowser from '@/components/admin/LibraryBrowser.vue'

const library = useLibraryStore()
const diary = useDiaryStore()
diary.load() // um vor dem Löschen zu prüfen, ob ein Bild verwendet wird

const type = ref('background') // welcher Reiter offen ist
const message = ref('')

// --- Hochladen ---
// Gewählte Dateien warten hier, bis Farben und Stichwörter stimmen: { key, file, type, preview, colors, tags }
const pending = ref([])
const uploading = ref(false)
let nextKey = 0

async function onFilesSelected(event) {
  const files = [...event.target.files]
  event.target.value = '' // damit man dasselbe Bild nochmals wählen kann
  const selectedType = type.value
  message.value = ''
  for (const file of files) {
    try {
      const color = await detectMainColor(file)
      pending.value.push({
        key: nextKey++,
        file,
        type: selectedType,
        preview: URL.createObjectURL(file),
        colors: color ? [color] : [],
        tags: '',
      })
    } catch {
      message.value += `«${file.name}» kann nicht gelesen werden. Nimm am besten PNG, JPG oder WebP. `
    }
  }
}

function removePending(item) {
  URL.revokeObjectURL(item.preview)
  pending.value = pending.value.filter(p => p.key !== item.key)
}

// Was fertig ist, verschwindet aus der Liste. Bei einem Fehler bleibt der Rest stehen.
async function uploadAll() {
  uploading.value = true
  message.value = ''
  try {
    for (const item of pending.value) {
      await library.addItem(item.file, { type: item.type, colors: item.colors, tags: parseTags(item.tags) })
      removePending(item)
    }
  } catch (e) {
    message.value = 'Hochladen hat nicht geklappt: ' + e.message
  } finally {
    uploading.value = false
  }
}

onBeforeUnmount(() => pending.value.forEach(p => URL.revokeObjectURL(p.preview)))

// --- Ansehen / Bearbeiten ---
const dialog = ref(null)
const selected = ref(null) // Kopie des angeklickten Bildes, tags als Text
const busy = ref(false)
const dialogMessage = ref('')

function open(item) {
  selected.value = { ...item, tags: item.tags.join(', ') }
  dialogMessage.value = ''
  dialog.value.showModal()
}

async function save() {
  busy.value = true
  dialogMessage.value = ''
  try {
    await library.saveItem({ ...selected.value, tags: parseTags(selected.value.tags) })
    dialog.value.close()
  } catch (e) {
    dialogMessage.value = 'Speichern hat nicht geklappt: ' + e.message
  } finally {
    busy.value = false
  }
}

async function remove() {
  const { path } = selected.value
  const used = [...diary.trips, ...diary.entries].filter(e => e.canvas?.elements?.some(el => el.path === path)).map(e => `«${e.title}»`)
  const warning = used.length ? ` Es fehlt dann auf diesen Seiten: ${used.join(', ')}.` : ''
  if (!confirm('Dieses Bild wirklich aus der Bibliothek löschen?' + warning)) return
  busy.value = true
  dialogMessage.value = ''
  try {
    await library.deleteItem(selected.value)
    dialog.value.close()
  } catch (e) {
    dialogMessage.value = 'Löschen hat nicht geklappt: ' + e.message
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div>
    <div class="flex items-center justify-between">
      <h1 class="font-koulen text-3xl">Bibliothek</h1>
      <label class="cursor-pointer rounded bg-[#765030] px-4 py-2 text-white hover:opacity-90">
        + {{ LIBRARY_TYPES[type].label }} hinzufügen
        <input type="file" accept="image/*" multiple @change="onFilesSelected" class="hidden">
      </label>
    </div>

    <!-- Reiter -->
    <div class="mt-4 flex gap-2">
      <button v-for="(info, key) in LIBRARY_TYPES" :key="key" type="button" @click="type = key"
        class="cursor-pointer rounded border border-[#765030] px-3 py-1 text-sm"
        :class="type === key ? 'bg-[#765030] text-white' : 'text-[#765030]'">
        {{ info.label }}
      </button>
    </div>

    <p v-if="message" class="mt-4 text-sm text-red-700">{{ message }}</p>

    <!-- Neue Bilder: Farben und Stichwörter wählen, dann hochladen -->
    <section v-if="pending.length" class="mt-4 rounded-xl bg-white p-5 shadow-sm">
      <h2 class="font-koulen text-2xl">Neue Bilder</h2>
      <p class="text-sm text-stone-500">Die Hauptfarbe ist vorgeschlagen. Du kannst sie ändern und weitere dazunehmen.</p>

      <fieldset :disabled="uploading" class="divide-y divide-stone-100">
        <div v-for="item in pending" :key="item.key" class="flex items-center gap-4 py-4">
          <img :src="item.preview" alt="" class="size-24 shrink-0 rounded bg-stone-100 object-contain">
          <div class="min-w-0 flex-1 space-y-3">
            <p class="truncate text-sm text-stone-500">{{ LIBRARY_TYPES[item.type].label }} · {{ item.file.name }}</p>
            <ColorSelect v-model="item.colors" />
            <input v-model="item.tags" placeholder="Stichwörter, mit Komma getrennt (optional)" aria-label="Stichwörter" class="input">
          </div>
          <button type="button" @click="removePending(item)" title="entfernen" aria-label="entfernen"
            class="shrink-0 rounded px-2 text-stone-400 hover:bg-stone-100 hover:text-red-700">✕</button>
        </div>
      </fieldset>

      <button type="button" @click="uploadAll" :disabled="uploading"
        class="rounded bg-[#765030] px-4 py-2 text-white hover:opacity-90 disabled:opacity-50">
        {{ uploading ? `Wird hochgeladen … (noch ${pending.length})` : 'Hochladen' }}
      </button>
    </section>

    <section class="mt-4 rounded-xl bg-white p-5 shadow-sm">
      <LibraryBrowser :type="type" @select="open" />
    </section>

    <!-- Grossansicht -->
    <dialog ref="dialog" @close="selected = null"
      class="m-auto w-full max-w-2xl rounded-xl bg-white p-5 shadow-xl backdrop:bg-black/50">
      <form v-if="selected" @submit.prevent="save" class="space-y-4">
        <img :src="selected.url" alt="" class="max-h-[55vh] w-full rounded bg-stone-100 object-contain">
        <ColorSelect v-model="selected.colors" />
        <label class="block">
          <span class="text-sm text-stone-600">Stichwörter (mit Komma getrennt)</span>
          <input v-model="selected.tags" placeholder="z.B. papier, alt" class="input mt-1">
        </label>
        <p v-if="dialogMessage" class="text-sm text-red-700">{{ dialogMessage }}</p>
        <div class="flex items-center gap-3">
          <button :disabled="busy" class="rounded bg-[#765030] px-4 py-2 text-white hover:opacity-90 disabled:opacity-50">
            Speichern
          </button>
          <button type="button" @click="dialog.close()" class="text-sm text-stone-500 hover:underline">Schliessen</button>
          <button type="button" @click="remove" :disabled="busy" class="ml-auto text-sm text-red-700 hover:underline">
            Löschen
          </button>
        </div>
      </form>
    </dialog>
  </div>
</template>

<style scoped>
@reference "@/assets/main.css";

.input {
  @apply w-full rounded border border-stone-300 px-3 py-2 focus:border-stone-500 focus:outline-none;
}
</style>
