import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import LoginView from '../views/LoginView.vue'
import RegisterView from '../views/RegisterView.vue'
import DashboardView from '../views/DashboardView.vue'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/dashboard'
  },
  {
    path: '/login',
    name: 'login',
    component: LoginView,
    meta: { requiresGuest: true }
  },
  {
    path: '/register',
    name: 'register',
    component: RegisterView,
    meta: { requiresGuest: true }
  },
  {
    path: '/dashboard',
    name: 'dashboard',
    component: DashboardView,
    meta: { requiresAuth: true }
  },
  {
    path: '/accounts/:pathMatch(.*)*',
    name: 'accounts',
    component: () => import('../views/MfeContainer.vue'),
    meta: { 
      requiresAuth: true,
      mfe: 'mfeAccounts'
    }
  },
  {
    path: '/transactions/:pathMatch(.*)*',
    name: 'transactions',
    component: () => import('../views/MfeContainer.vue'),
    meta: { 
      requiresAuth: true,
      mfe: 'mfeTransactions'
    }
  },
  {
    path: '/reports/:pathMatch(.*)*',
    name: 'reports',
    component: () => import('../views/MfeContainer.vue'),
    meta: { 
      requiresAuth: true,
      mfe: 'mfeReports'
    }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// Navigation Guards
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()
  
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next('/login')
  } else if (to.meta.requiresGuest && authStore.isAuthenticated) {
    next('/dashboard')
  } else {
    next()
  }
})

export default router
