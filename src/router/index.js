import { createRouter, createWebHistory } from 'vue-router'
import StartseiteView from '@/views/StartseiteView.vue'
import UeberMichView from '@/views/UeberMichView.vue'
import ReisetagebuchView from '@/views/ReisetagebuchView.vue'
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
        {path: 'posts', component: () => import('@/views/admin/PostList.vue')},
        {path: 'posts/new', component: () => import('@/views/admin/PostEditor.vue')},
        {path: 'posts/:id/edit', component: () => import('@/views/admin/PostEditor.vue')},
      ],
    },
    {path: '/login', component: () => import('@/views/LoginView.vue')},
  ],
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  if (to.matched.some(r => r.meta.requiresAdmin) && !auth.isAdmin) {
    return {path: '/login', query: {redirect: to.fullPath}}
  }
})


export default router
