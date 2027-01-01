<script setup>
// Footer: brauner Balken mit den wichtigsten Infos.

// Die E-Mail wird erst beim Klick zusammengesetzt.
// So steht sie nicht im HTML, und Spam-Programme finden sie viel schwerer.
function writeMail() {
  const user = 'lisahuhn19'
  const domain = 'gmail.com'
  window.location.href = `mailto:${user}@${domain}`
}

// Jahr automatisch, damit du es nie anpassen musst
const year = new Date().getFullYear()
</script>

<template>
  <footer class="bg-[#765030] text-sm text-white/90">
    <div class="flex flex-col items-center gap-2 px-4 py-4 sm:flex-row sm:justify-between sm:px-6">
      <p>© {{ year }} Lisa Bucher</p>

      <nav class="flex items-center gap-4">
        <button type="button" @click="writeMail" class="hover:text-white hover:underline">Kontakt</button>
        <span class="opacity-50">|</span>
        <RouterLink to="/impressum" class="hover:text-white hover:underline">Impressum</RouterLink>
        <span class="opacity-50">|</span>
        <RouterLink to="/datenschutz" class="hover:text-white hover:underline">Datenschutz</RouterLink>
      </nav>
    </div>
  </footer>
</template>
