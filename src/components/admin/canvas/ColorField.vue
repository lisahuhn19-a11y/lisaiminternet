<script setup>
// Farbwahl wie bei der Seitenfarbe. Mit "accent" kann man die Seitenfarbe übernehmen:
// Der Wert ist dann 'accent' und ändert sich mit, wenn die Seitenfarbe geändert wird.
defineProps({
  label: { type: String, required: true },
  color: { type: String, required: true }, // z.B. '#b91c1c' oder 'accent'
  accent: { type: String, default: null }, // Seitenfarbe (null = es gibt keine)
})
// preview: während dem Auswählen. commit: fertig ausgewählt
const emit = defineEmits(['preview', 'commit'])

function choose(color) {
  emit('preview', color)
  emit('commit')
}
</script>

<template>
  <div>
    <label class="flex items-center gap-3">
      <input type="color" :value="color === 'accent' ? accent : color"
        @input="emit('preview', $event.target.value)" @change="emit('commit')"
        class="h-10 w-14 shrink-0 cursor-pointer rounded border border-stone-300">
      <span class="text-sm text-stone-600">{{ label }}
        <span class="text-stone-400">{{ color === 'accent' ? 'Seitenfarbe' : color }}</span>
      </span>
    </label>
    <button v-if="accent && color !== 'accent'" type="button" @click="choose('accent')"
      class="mt-1 cursor-pointer text-sm text-[#765030] hover:underline">Seitenfarbe verwenden</button>
  </div>
</template>
