import { ref, computed } from 'vue'

const MAX_STEPS = 100

// Zustand mit Rückgängig / Wiederholen.
// Nach jeder fertigen Änderung an "state" einmal record() aufrufen.
export function useHistory(initial) {
  const state = ref(initial)
  const snapshot = ref(JSON.stringify(initial)) // aktueller Stand als Text
  const past = ref([])
  const future = ref([])

  function record() {
    const now = JSON.stringify(state.value)
    if (now === snapshot.value) return
    past.value = [...past.value, snapshot.value].slice(-MAX_STEPS)
    future.value = []
    snapshot.value = now
  }

  function restore(from, to) {
    if (!from.value.length) return
    to.value = [...to.value, snapshot.value]
    snapshot.value = from.value.at(-1)
    from.value = from.value.slice(0, -1)
    state.value = JSON.parse(snapshot.value)
  }

  function clear() {
    past.value = []
    future.value = []
  }

  return {
    state,
    snapshot,
    record,
    clear,
    undo: () => restore(past, future),
    redo: () => restore(future, past),
    canUndo: computed(() => past.value.length > 0),
    canRedo: computed(() => future.value.length > 0),
  }
}
