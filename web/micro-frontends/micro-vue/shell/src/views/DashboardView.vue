<template>
  <div class="dashboard-view">
    <div class="welcome-banner">
      <div class="banner-content">
        <h1>Bem-vindo, {{ authStore.user?.fullName }}!</h1>
        <p>Arquitetura de Micro-Frontends em ação</p>
      </div>
      <div class="mfe-status">
        <Tag value="Shell" severity="success" icon="pi pi-check-circle" />
        <Tag value="Accounts MFE" severity="info" />
        <Tag value="Transactions MFE" severity="info" />
        <Tag value="Reports MFE" severity="info" />
      </div>
    </div>
    
    <div class="dashboard-grid">
      <Card class="feature-card" @click="router.push('/accounts')">
        <template #content>
          <div class="feature-icon accounts">
            <i class="pi pi-wallet"></i>
          </div>
          <h3>Contas</h3>
          <p>Micro-Frontend de Gestão de Contas</p>
          <div class="feature-meta">
            <i class="pi pi-server"></i>
            <span>Port 3001</span>
          </div>
        </template>
      </Card>
      
      <Card class="feature-card" @click="router.push('/transactions')">
        <template #content>
          <div class="feature-icon transactions">
            <i class="pi pi-arrow-right-arrow-left"></i>
          </div>
          <h3>Transações</h3>
          <p>Micro-Frontend de Transações</p>
          <div class="feature-meta">
            <i class="pi pi-server"></i>
            <span>Port 3002</span>
          </div>
        </template>
      </Card>
      
      <Card class="feature-card" @click="router.push('/reports')">
        <template #content>
          <div class="feature-icon reports">
            <i class="pi pi-chart-bar"></i>
          </div>
          <h3>Relatórios</h3>
          <p>Micro-Frontend de Analytics</p>
          <div class="feature-meta">
            <i class="pi pi-server"></i>
            <span>Port 3003</span>
          </div>
        </template>
      </Card>
    </div>
    
    <Card class="info-card">
      <template #title>
        <div class="card-title">
          <i class="pi pi-info-circle"></i>
          <span>Sobre a Arquitetura</span>
        </div>
      </template>
      <template #content>
        <div class="info-list">
          <div class="info-item">
            <i class="pi pi-check-circle"></i>
            <p><strong>Module Federation:</strong> Webpack 5 para carregamento dinâmico</p>
          </div>
          <div class="info-item">
            <i class="pi pi-check-circle"></i>
            <p><strong>Independência:</strong> Cada MFE pode ser deployado separadamente</p>
          </div>
          <div class="info-item">
            <i class="pi pi-check-circle"></i>
            <p><strong>Shared State:</strong> Pinia compartilhado entre todos os módulos</p>
          </div>
          <div class="info-item">
            <i class="pi pi-check-circle"></i>
            <p><strong>Event Bus:</strong> Comunicação assíncrona via mitt</p>
          </div>
        </div>
      </template>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import Card from 'primevue/card'
import Tag from 'primevue/tag'

const router = useRouter()
const authStore = useAuthStore()
</script>

<style scoped>
.dashboard-view {
  max-width: 1200px;
  margin: 0 auto;
}

.welcome-banner {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 16px;
  padding: 3rem 2rem;
  color: white;
  margin-bottom: 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 2rem;
}

.banner-content h1 {
  font-size: 2.5rem;
  margin-bottom: 0.5rem;
}

.banner-content p {
  opacity: 0.9;
  font-size: 1.1rem;
}

.mfe-status {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.dashboard-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.feature-card {
  cursor: pointer;
  transition: all 0.3s;
  border-radius: 16px;
  text-align: center;
}

.feature-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
}

.feature-icon {
  width: 80px;
  height: 80px;
  margin: 0 auto 1.5rem;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2.5rem;
  color: white;
}

.feature-icon.accounts {
  background: linear-gradient(135deg, #10b981, #059669);
}

.feature-icon.transactions {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
}

.feature-icon.reports {
  background: linear-gradient(135deg, #f59e0b, #d97706);
}

.feature-card h3 {
  font-size: 1.5rem;
  margin-bottom: 0.5rem;
  color: #1e293b;
}

.feature-card p {
  color: #64748b;
  margin-bottom: 1rem;
}

.feature-meta {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  color: #94a3b8;
  font-size: 0.9rem;
}

.info-card {
  border-radius: 16px;
}

.card-title {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  color: #667eea;
  font-size: 1.5rem;
}

.info-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.info-item {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  padding: 1rem;
  background: #f8fafc;
  border-radius: 8px;
}

.info-item i {
  color: #10b981;
  font-size: 1.25rem;
  flex-shrink: 0;
  margin-top: 0.25rem;
}

.info-item p {
  margin: 0;
  color: #475569;
  line-height: 1.6;
}

.info-item strong {
  color: #1e293b;
}

@media (max-width: 768px) {
  .welcome-banner {
    text-align: center;
    justify-content: center;
  }
  
  .dashboard-grid {
    grid-template-columns: 1fr;
  }
}
</style>
