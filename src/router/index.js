import { createRouter, createWebHistory } from 'vue-router'
import StartseiteView from '@/views/StartseiteView.vue'
import UeberMichView from '@/views/UeberMichView.vue'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // Öffentliche Routen
    {
      path: '/',
      name: 'Startseite',
      component: StartseiteView
    },
    {
      path: '/uebermich',
      name: 'Über mich',
      component: UeberMichView
    },
    {
      path: '/reisetagebuch',
      component: () => import('@/views/ReisetagebuchView.vue'),
      children: [
        { path: '', name: 'inhalt', component: () => import('@/components/book/TocSpread.vue') },
        { path: ':reise', name: 'reise', component: () => import('@/components/book/TripSpread.vue') },
        { path: ':reise/:eintrag', name: 'eintrag', component: () => import('@/components/book/EntrySpread.vue') },
        
      ],
    },

    // Admin Routen
    {
      path: '/admin',
      component: () => import('@/layouts/AdminLayout.vue'),
      meta: {requiresAdmin: true},
      children: [
        {path: '', component: () => import('@/views/admin/Dashboard.vue')},
        {path: 'eintrag/neu', component: () => import('@/views/admin/EntryEditor.vue')},
        {path: 'eintrag/:id', component: () => import('@/views/admin/EntryEditor.vue')},
        {path: 'eintrag/:id/seite', meta: {wide: true}, component: () => import('@/views/admin/PageEditor.vue')},
        {path: 'reise/neu', component: () => import('@/views/admin/TripEditor.vue')},
        {path: 'reise/:id', component: () => import('@/views/admin/TripEditor.vue')},
        {path: 'reise/:id/seite', meta: {wide: true, trip: true}, component: () => import('@/views/admin/PageEditor.vue')},
        {path: 'bibliothek', component: () => import('@/views/admin/LibraryManager.vue')},
      ],
    },
    {path: '/login', component: () => import('@/views/LoginView.vue')},
  ],
})

router.beforeEach(async(to) => {
  const auth = useAuthStore()
  await auth.init()
  if (to.matched.some(r => r.meta.requiresAdmin) && !auth.isAdmin) {
    return {path: '/login', query: {redirect: to.fullPath}}
  }
})


export default router
