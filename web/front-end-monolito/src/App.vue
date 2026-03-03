<template>
  <Toast />
  <ConfirmDialog />
  
  <div class="app-container">
    <nav class="navbar" v-if="authStore.isAuthenticated">
      <div class="navbar-content">
        <div class="logo">
          <i class="pi pi-building"></i>
          <span>Banking System</span>
        </div>
        
        <div class="nav-links">
          <router-link to="/dashboard" class="nav-link">
            <i class="pi pi-home"></i>
            Dashboard
          </router-link>
          <router-link to="/accounts" class="nav-link">
            <i class="pi pi-wallet"></i>
            Contas
          </router-link>
          <router-link to="/transactions/new" class="nav-link">
            <i class="pi pi-arrow-right-arrow-left"></i>
            Transações
          </router-link>
          <router-link to="/reports" class="nav-link">
            <i class="pi pi-chart-bar"></i>
            Relatórios
          </router-link>
        </div>
        
        <div class="user-section">
          <span class="user-name">{{ authStore.user?.fullName }}</span>
          <Button 
            icon="pi pi-sign-out" 
            label="Sair" 
            @click="logout"
            text
            severity="secondary"
          />
        </div>
      </div>
    </nav>
    
    <main class="main-content">
      <router-view v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </main>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import Toast from 'primevue/toast'
import ConfirmDialog from 'primevue/confirmdialog'
import Button from 'primevue/button'

const router = useRouter()
const authStore = useAuthStore()

const logout = () => {
  authStore.logout()
  router.push('/login')
}
</script>

<style scoped>
.app-container {
  min-height: 100vh;
  background: #f5f7fa;
}

.navbar {
  background: white;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 1000;
}

.navbar-content {
  max-width: 1400px;
  margin: 0 auto;
  padding: 1rem 2rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.logo {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 1.5rem;
  font-weight: 700;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.logo i {
  font-size: 2rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.nav-links {
  display: flex;
  gap: 1rem;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  text-decoration: none;
  color: #64748b;
  font-weight: 500;
  transition: all 0.3s;
}

.nav-link:hover {
  background: #f1f5f9;
  color: #667eea;
}

.nav-link.router-link-active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.user-section {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.user-name {
  font-weight: 600;
  color: #334155;
}

.main-content {
  max-width: 1400px;
  margin: 0 auto;
  padding: 2rem;
}
</style>
