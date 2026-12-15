<script setup>
// TODO: Layout für den Admin-Bereich programmieren
// - Navigation/Sidebar mit Links zu /admin (Dashboard) und /admin/posts (Beiträge)
// - Logout-Button (logout() aus useAuthStore aufrufen, danach zu /login weiterleiten)
</script>

<template>
  <div>
    <!-- Hier kommt Navigation/Sidebar hin -->

    <!-- Hier werden die Admin-Unterseiten (Dashboard, PostList, PostEditor) angezeigt -->
    <RouterView />
  </div>
</template>
