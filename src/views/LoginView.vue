<script setup>
import {ref} from 'vue'
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()

const email = ref('')
const password = ref('')
const error = ref('')
const busy = ref(false)

async function submit() {
  error.value = ''
  busy.value = true
  try {
    await auth.login(email.value, password.value)
    // zurück dorthin, wo man hinwollte, sonst ins Dashboard
    router.push(route.query.redirect || '/admin')
  } catch (e) {
    error.value = 'E-Mail oder Passwort stimmt nicht.'
  } finally {
    busy.value = false
  }
}

</script>

<template>
  <div class="min-h-screen bg-stone-100">
    <!-- Navigation -->
    <nav class="flex items-center gap-6 bg-[#765030] px-6 py-3 text-white">
      <span class="font-koulen text-xl">Admin</span>
      <RouterLink to="/admin" class="hover:underline" exact-active-class="underline">Übersicht</RouterLink>
      <RouterLink to="/reisetagebuch" class="hover:underline">Zum Tagebuch</RouterLink>
      <span class="ml-auto text-sm opacity-80">{{ auth.user?.email }}</span>
      <button @click="logout" class="rounded border border-white/60 px-3 py-1 text-sm hover:bg-white/10">
        Logout
      </button>
    </nav>

    <!-- Hier erscheinen die Admin-Unterseiten -->
    <div class="mx-auto max-w-5xl p-6">
      <RouterView />
    </div>
  </div>
</template>
