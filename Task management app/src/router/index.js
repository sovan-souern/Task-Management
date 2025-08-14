import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/TaskView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'tasks',
      component: HomeView,
    },
    
  ],
})

export default router
