<template>
  <nav class="navbar">
    <div class="navbar-container">
      <div class="navbar-brand">
        <i class="pi pi-wallet"></i>
        <span class="brand-text">Banking <span class="highlight">MFE</span></span>
      </div>
      
      <div class="navbar-menu">
        <router-link to="/dashboard" class="nav-link" active-class="active">
          <i class="pi pi-home"></i>
          <span>Dashboard</span>
        </router-link>
        
        <router-link to="/accounts" class="nav-link" active-class="active">
          <i class="pi pi-wallet"></i>
          <span>Contas</span>
        </router-link>
        
        <router-link to="/transactions" class="nav-link" active-class="active">
          <i class="pi pi-arrow-right-arrow-left"></i>
          <span>Transações</span>
        </router-link>
        
        <router-link to="/reports" class="nav-link" active-class="active">
          <i class="pi pi-chart-bar"></i>
          <span>Relatórios</span>
        </router-link>
      </div>
      
      <div class="navbar-user">
        <div class="user-info">
          <i class="pi pi-user"></i>
          <span>{{ authStore.user?.fullName }}</span>
        </div>
        <Button 
          icon="pi pi-sign-out" 
          text
          rounded
          @click="handleLogout"
          v-tooltip.bottom="'Sair'"
        />
      </div>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import Button from 'primevue/button'

const router = useRouter()
const authStore = useAuthStore()

const handleLogout = () => {
  authStore.logout()
  router.push('/login')
}
</script>

<style scoped>
.navbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 70px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  z-index: 1000;
}

.navbar-container {
  max-width: 1400px;
  margin: 0 auto;
  height: 100%;
  padding: 0 2rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 2rem;
}

.navbar-brand {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  color: white;
  font-size: 1.5rem;
  font-weight: 700;
}

.brand-text {
  font-size: 1.25rem;
}

.highlight {
  color: #fbbf24;
}

.navbar-menu {
  display: flex;
  gap: 0.5rem;
  flex: 1;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.25rem;
  color: rgba(255, 255, 255, 0.9);
  text-decoration: none;
  border-radius: 8px;
  transition: all 0.3s;
  font-weight: 500;
}

.nav-link:hover {
  background: rgba(255, 255, 255, 0.15);
  color: white;
}

.nav-link.active {
  background: rgba(255, 255, 255, 0.25);
  color: white;
}

.navbar-user {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: white;
  font-weight: 500;
}

@media (max-width: 768px) {
  .navbar-container {
    padding: 0 1rem;
  }
  
  .nav-link span {
    display: none;
  }
  
  .user-info span {
    display: none;
  }
}
</style>
