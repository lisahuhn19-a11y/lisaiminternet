import { ref, computed } from 'vue'
import { defineStore } from 'pinia'

export const useAuthStore = defineStore('auth', () => {
  // TODO: Hier den eingeloggten Firebase-User speichern.
  // - Mit onAuthStateChanged(auth, ...) aus 'firebase/auth' (auth aus '@/firebase') den User aktuell halten
  // - login(email, passwort) mit signInWithEmailAndPassword programmieren
  // - logout() mit signOut programmieren
  // - isAdmin richtig berechnen (z.B. UID oder E-Mail mit deiner Admin-UID vergleichen,
  //   oder über Custom Claims / ein Firestore-Dokument prüfen)
  const user = ref(null)

  // Solange das nicht programmiert ist, ist niemand Admin -> /admin leitet auf /login um
  const isAdmin = computed(() => false)

  return { user, isAdmin }
})
