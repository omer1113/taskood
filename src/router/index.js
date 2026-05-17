import { createRouter, createWebHistory } from 'vue-router'
import HomeView     from '@/views/HomeView.vue'
import ChatView     from '@/views/ChatView.vue'
import SettingsView from '@/views/SettingsView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/',         component: HomeView,     meta: { title: 'Quests' } },
    { path: '/chat',     component: ChatView,     meta: { title: 'Oracle' } },
    { path: '/settings', component: SettingsView, meta: { title: 'Sanctum' } },
  ]
})

export default router
