<script setup>
// Foto-Ablage einer Seite: hochladen, in die Canvas einfügen, entfernen.
defineProps({
  photos: { type: Array, required: true }, // { url, path, caption, … }
  usedPaths: { type: Array, default: () => [] }, // Fotos, die schon auf der Seite sind
  uploading: { type: Boolean, default: false },
})
const emit = defineEmits(['upload', 'select', 'remove'])

function onFilesSelected(event) {
  const files = [...event.target.files]
  event.target.value = '' // damit man dasselbe Bild nochmals wählen kann
  if (files.length) emit('upload', files)
}
</script>

<template>
  <div>
    <label class="inline-block cursor-pointer text-sm text-[#765030] hover:underline">
      + Fotos hochladen
      <input type="file" accept="image/*" multiple :disabled="uploading" @change="onFilesSelected" class="hidden">
    </label>
    <p v-if="uploading" class="mt-2 text-sm text-stone-500">Wird hochgeladen …</p>
    <p v-else-if="!photos.length" class="mt-2 text-sm text-stone-400">Noch keine Fotos</p>

    <div class="mt-3 grid grid-cols-2 gap-3">
      <div v-for="photo in photos" :key="photo.path" class="relative">
        <button type="button" @click="emit('select', photo)" :title="photo.caption || 'Foto einfügen'" :aria-label="photo.caption || 'Foto einfügen'"
          class="block aspect-square w-full cursor-pointer overflow-hidden rounded-lg border border-stone-200 hover:border-[#765030]">
          <img :src="photo.url" alt="" class="size-full object-cover">
        </button>
        <button type="button" @click="emit('remove', photo)" title="Foto entfernen" aria-label="Foto entfernen"
          class="absolute top-1 right-1 grid size-6 cursor-pointer place-items-center rounded-full bg-white/90 text-xs text-stone-600 hover:text-red-700">✕</button>
        <span v-if="usedPaths.includes(photo.path)"
          class="pointer-events-none absolute bottom-1 left-1 rounded-full bg-white/90 px-2 text-xs text-stone-600">verwendet</span>
      </div>
    </div>
  </div>
</template>
