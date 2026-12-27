<script setup>
import {ref, watch} from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useBookPages } from '@/composables/useBookPages'
import { useDiaryStore } from '@/stores/diary'

// Daten aus Firestore laden
const diary = useDiaryStore()
diary.load()

const route = useRoute()
const router = useRouter()
const { prevPage, nextPage, currentIndex } = useBookPages(route)

const direction = ref('flip-next')
watch(currentIndex, (newIndex, oldIndex) => {
  direction.value = newIndex < oldIndex ? 'flip-prev' : 'flip-next'
})

const opening = ref(true)

</script>

<template>
  <div class="flex justify-center bg-stone-100 px-4 py-8">
    <div class="w-full max-w-6xl">
      <RouterLink :class="{ invisible: route.name === 'inhalt' && !route.query.seite }" to="/reisetagebuch"
        class="mb-3 inline-block text-blue-700 hover:underline">← zum Inhaltsverzeichnis</RouterLink>

      <div class="flex items-center gap-4">
        <button :disabled="!prevPage" @click="router.push(prevPage)"
          class="grid size-12 shrink-0 place-items-center rounded-full border-2 border-green-600 text-2xl text-green-700 hover:bg-green-50 disabled:invisible">‹</button>

        <!-- das Buch -->
        <div class="flex min-w-0 flex-1 justify-center">
          <p v-if="!diary.loaded" class="text-stone-500">{{ diary.error ? 'Fehler beim Laden: ' + diary.error : 'Tagebuch wird geladen …' }}</p>
          <div v-else class="book relative" :class="{ 'book-opening': opening }">
            <!-- grauer Rahmen -->
            <div class="book-frame absolute inset-0 rounded-(--frame-radius) bg-[#765030] shadow-2xl"></div>

            <!-- die Seiten -->
            <div class="book-pages absolute inset-0 p-2 text-base">
              <div class="relative h-full">
                <RouterView v-slot="{ Component, route: r }">
                  <Transition :name="direction" :duration="800">
                    <component :is="Component" :key="r.fullPath" />
                  </Transition>
                </RouterView>
              </div>
            </div>

            <!-- Buchdeckel (verschwindet nach dem Aufklappen) -->
            <div v-if="opening" class="book-cover absolute inset-y-0 right-0 w-1/2"
                 @animationend="opening = false">
              <div class="cover-front cover shadow-2xl"></div>
              <div class="cover-back deckblatt"></div>
            </div>
          </div>
        </div>

        <button :disabled="!nextPage" @click="router.push(nextPage)"
          class="grid size-12 shrink-0 place-items-center rounded-full border-2 border-green-600 text-2xl text-green-700 hover:bg-green-50 disabled:invisible">›</button>
      </div>
    </div>
  </div>
</template>