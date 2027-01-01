<script setup>
import { ref, watch } from 'vue'
import { formatDate } from '@/utils/formatDate'

// Datumsfeld, das immer DD/MM/YYYY zeigt (type="date" richtet sich nach der Browsersprache).
// Nach aussen bleibt das Datum im Format "2026-12-27", so wie es gespeichert wird.
const model = defineModel({ type: String, default: '' })

const text = ref(formatDate(model.value, '/'))
const textInput = ref(null)
const picker = ref(null)

// "27/12/2026" (oder mit Punkten) → "2026-12-27", ungültig → ''
function parse(value) {
  const match = value.trim().match(/^(\d{1,2})[/.](\d{1,2})[/.](\d{4})$/)
  if (!match) return ''
  const [, d, m, y] = match
  const iso = `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`
  // gibt es den Tag wirklich? (z.B. nicht 31/02)
  const date = new Date(`${iso}T00:00:00Z`)
  return !isNaN(date) && date.toISOString().slice(0, 10) === iso ? iso : ''
}

function onInput() {
  model.value = parse(text.value)
}

// Beim Verlassen des Felds schön formatieren: 1.2.2027 → 01/02/2027
function onChange() {
  if (model.value) text.value = formatDate(model.value, '/')
}

// Datum kommt von aussen oder aus dem Kalender (beim Tippen den Text nicht überschreiben)
watch(model, value => {
  if (parse(text.value) !== (value || '')) text.value = formatDate(value, '/')
})

// Ungültiges Datum: der Browser verhindert das Speichern und zeigt diese Meldung
watch(text, value => {
  const invalid = value.trim() && !parse(value)
  textInput.value.setCustomValidity(invalid ? 'Bitte ein gültiges Datum eingeben: DD/MM/YYYY' : '')
}, { flush: 'post' })
</script>

<template>
  <div class="relative mt-1">
    <input ref="textInput" v-model="text" @input="onInput" @change="onChange" required
      placeholder="DD/MM/YYYY" autocomplete="off"
      class="w-full rounded border border-stone-300 py-2 pr-10 pl-3 focus:border-stone-500 focus:outline-none">
    <!-- unsichtbar, nur für den Kalender des Browsers -->
    <input ref="picker" v-model="model" type="date" tabindex="-1" aria-hidden="true"
      class="pointer-events-none absolute inset-0 -z-10 opacity-0">
    <button type="button" @click="picker.showPicker()" title="Kalender öffnen" aria-label="Kalender öffnen"
      class="absolute inset-y-0 right-0 cursor-pointer px-3 text-stone-500 hover:text-stone-800">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="size-4" aria-hidden="true">
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M3 10h18M8 2v5M16 2v5" />
      </svg>
    </button>
  </div>
</template>
