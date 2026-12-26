<script setup>
import { useRoute, useRouter } from 'vue-router'
import { useBookPages } from '@/composables/useBookPages'

const route = useRoute()
const router = useRouter()
const { prevPage, nextPage } = useBookPages(route)
</script>

<template>
  <div class="flex justify-center bg-stone-100 px-4 py-8">
    <div class="w-full max-w-6xl">
      <RouterLink v-if="route.name !== 'inhalt'" to="/reisetagebuch"
        class="mb-3 inline-block text-red-700 hover:underline">← zum Inhaltsverzeichnis</RouterLink>

      <div class="flex items-center gap-4">
        <button :disabled="!prevPage" @click="router.push(prevPage)"
          class="grid size-12 shrink-0 place-items-center rounded-full border-2 border-green-600 text-2xl text-green-700 hover:bg-green-50 disabled:invisible">‹</button>

        <!-- das Buch -->
        <div class="flex min-w-0 flex-1 justify-center">
          <div class="book rounded-2xl bg-stone-300 shadow-2xl">
            <div class="h-full p-2 text-base">
              <RouterView />
            </div>
          </div>
        </div>

        <button :disabled="!nextPage" @click="router.push(nextPage)"
          class="grid size-12 shrink-0 place-items-center rounded-full border-2 border-green-600 text-2xl text-green-700 hover:bg-green-50 disabled:invisible">›</button>
      </div>
    </div>
  </div>
</template>