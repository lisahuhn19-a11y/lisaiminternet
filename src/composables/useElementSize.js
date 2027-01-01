import { ref, onMounted, onBeforeUnmount } from 'vue'

// Misst Breite und Höhe eines HTML-Elements und bleibt aktuell, wenn sich die Grösse ändert.
// (Animationen wie das Blättern zählen nicht als Grössenänderung.)
export function useElementSize(elementRef) {
  const width = ref(0)
  const height = ref(0)
  let observer

  function measure() {
    width.value = elementRef.value.clientWidth
    height.value = elementRef.value.clientHeight
  }

  onMounted(() => {
    measure()
    observer = new ResizeObserver(measure)
    observer.observe(elementRef.value)
  })
  onBeforeUnmount(() => observer?.disconnect())

  return { width, height }
}
