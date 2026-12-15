<script setup>
// TODO: Editor zum Erstellen UND Bearbeiten von Beiträgen programmieren
// Diese Seite wird für zwei Routen verwendet:
//   /admin/posts/new        -> neuer Beitrag (keine id)
//   /admin/posts/:id/edit   -> bestehender Beitrag (id über useRoute().params.id)
// - Wenn eine id vorhanden ist: Beitrag aus Firestore laden (getDoc) und Formular befüllen
// - Formularfelder z.B. Titel, Text, Datum, Bilder (Upload über storage aus '@/firebase')
// - Speichern: neu -> addDoc, bearbeiten -> updateDoc
// - Danach zurück zu /admin/posts weiterleiten
</script>

<template>
  <div>
    <!-- Formular für den Beitrag -->
  </div>
</template>
