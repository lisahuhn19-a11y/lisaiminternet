import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth'
import { auth } from '@/firebase'

const ADMIN_UID = 'bXvPXiOuM9SJbRnTunq0MBtOxLH2'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  let readyPromise = null

  function init() {
    if (!readyPromise) {
      readyPromise = new Promise(resolve => {
        onAuthStateChanged(auth, u => {
          user.value = u
          resolve()
        })
      })
    }
    return readyPromise
  }

  // Solange das nicht programmiert ist, ist niemand Admin -> /admin leitet auf /login um
  const isAdmin = computed(() => user.value?.uid ===ADMIN_UID)

  async function login(email, password) {
    await signInWithEmailAndPassword(auth, email, password)    
  }

  async function logout() {
    await signOut(auth)
  }

  return { user, isAdmin, init, login, logout }
})
