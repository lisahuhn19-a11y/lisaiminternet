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
  <div class="mx-auto my-16 max-w-sm rounded-xl bg-white p-8 shadow">
    <h1 class="font-koulen text-3xl">Login</h1>

    <form @submit.prevent="submit" class="mt-6 space-y-4">
      <label class="block">
        <span class="text-sm text-stone-600">E-Mail</span>
        <input v-model="email" type="email" required autocomplete="username"
          class="mt-1 w-full rounded border border-stone-300 px-3 py-2 focus:border-stone-500 focus:outline-none">
      </label>

      <label class="block">
        <span class="text-sm text-stone-600">Passwort</span>
        <input v-model="password" type="password" required autocomplete="current-password"
          class="mt-1 w-full rounded border border-stone-300 px-3 py-2 focus:border-stone-500 focus:outline-none">
      </label>

      <p v-if="error" class="text-sm text-red-700">{{ error }}</p>

      <button :disabled="busy"
        class="w-full rounded bg-[#765030] px-4 py-2 text-white hover:opacity-90 disabled:opacity-50">
        {{ busy ? 'Einloggen …' : 'Einloggen' }}
      </button>
    </form>
  </div>
</template>