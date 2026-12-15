<script setup>
import { useRoute, useRouter } from 'vue-router'
import { useBookPages } from '@/composables/useBookPages'

const route = useRoute()
const router = useRouter()
const { prevPage, nextPage } = useBookPages(route)
</script>

<template>
  <main>
    <div>
      <RouterLink v-if="route.name !== 'inhalt'" to="/reisetagebuch">← zum Inhaltsverzeichnis</RouterLink>

      <div>
        <button :disabled="!prevPage" @click="router.push(prevPage)">‹</button>

        <!-- das Buch -->
        <div>
          <RouterView />
        </div>

        <button :disabled="!nextPage" @click="router.push(nextPage)">›</button>
      </div>
    </div>
  </main>
</template>