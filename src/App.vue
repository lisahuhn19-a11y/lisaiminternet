<!-- src/App.vue -->
<script setup>
import { RouterLink, RouterView } from 'vue-router'
import AppFooter from '@/components/AppFooter.vue'
//import logo from './assets/Logos/MLogoMiauMass.svg'
</script>

<template>

  <div>
    <header>
      <div>
        <div>
          <!--<img :src="logo" alt="Logo"/>-->
        </div>
      
        <nav>
          <RouterLink to="/">Startseite</RouterLink>
          <RouterLink to="/uebermich">über mich</RouterLink>
          <RouterLink to="/reisetagebuch">Reisetagebuch</RouterLink>
        </nav>
      </div>
    </header>

    <main>
      <RouterView />
    </main>

    <footer>
      <!--<img :src="logo" alt="Logo"/>-->
      <p>eine Webseite von Lisa Bucher | Kontakt: lisahuhn19@gmail.com</p>
      <p>&copy; 2026 Alle Rechte vorbehalten</p>
      <p><router-link to="/impressum">Impressum</router-link> | <router-link to="/datenschutz">Datenschutz</router-link> </p>
    </footer>
  </div>
</template>
