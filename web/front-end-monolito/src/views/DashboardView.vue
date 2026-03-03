<template>
  <div class="dashboard">
    <div class="welcome-banner">
      <div class="banner-content">
        <h1>Bem-vindo, {{ authStore.user?.fullName }}!</h1>
        <p>Gerencie suas contas e transações de forma simples e segura</p>
      </div>
      <div class="banner-stats">
        <div class="stat-card">
          <i class="pi pi-wallet"></i>
          <div class="stat-info">
            <h3>{{ accounts.length }}</h3>
            <span>Contas Ativas</span>
          </div>
        </div>
      </div>
    </div>
    
    <div class="dashboard-grid">
      <Card class="feature-card">
        <template #header>
          <div class="feature-icon">
            <i class="pi pi-plus-circle"></i>
          </div>
        </template>
        <template #title>Criar Nova Conta</template>
        <template #content>
          <p>Abra uma nova conta bancária de forma rápida e segura</p>
        </template>
        <template #footer>
          <Button 
            label="Criar Conta" 
            icon="pi pi-arrow-right"
            @click="router.push('/accounts/create')"
            class="btn-gradient w-full"
          />
        </template>
      </Card>
      
      <Card class="feature-card">
        <template #header>
          <div class="feature-icon">
            <i class="pi pi-list"></i>
          </div>
        </template>
        <template #title>Minhas Contas</template>
        <template #content>
          <p>Visualize e gerencie todas as suas contas bancárias</p>
        </template>
        <template #footer>
          <Button 
            label="Ver Contas" 
            icon="pi pi-arrow-right"
            @click="router.push('/accounts')"
            class="btn-gradient w-full"
          />
        </template>
      </Card>
    </div>
    
    <Card v-if="accounts.length > 0" class="recent-accounts">
      <template #title>
        <div class="card-title">
          <i class="pi pi-wallet"></i>
          <span>Suas Contas</span>
        </div>
      </template>
      <template #content>
        <div class="accounts-list">
          <div 
            v-for="account in accounts" 
            :key="account.accountId"
            class="account-item"
          >
            <div class="account-info">
              <div class="account-icon">
                <i class="pi pi-credit-card"></i>
              </div>
              <div>
                <h4>{{ getAccountTypeLabel(account.accountType) }}</h4>
                <p>{{ account.accountNumber }}</p>
              </div>
            </div>
            <div class="account-meta">
              <Tag :value="account.currency" severity="info" />
              <Tag 
                :value="account.isActive ? 'Ativa' : 'Inativa'" 
                :severity="account.isActive ? 'success' : 'danger'"
              />
            </div>
          </div>
        </div>
      </template>
    </Card>
    
    <Card v-else class="empty-state">
      <template #content>
        <div class="empty-content">
          <i class="pi pi-wallet"></i>
          <h3>Nenhuma conta cadastrada</h3>
          <p>Crie sua primeira conta para começar</p>
          <Button 
            label="Criar Primeira Conta" 
            icon="pi pi-plus"
            @click="router.push('/accounts/create')"
            class="btn-gradient"
          />
        </div>
      </template>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useAuthStore } from '@/stores/auth'
import { useAccountsStore } from '@/stores/accounts'
import { getAccountTypeLabel } from '@/utils/helpers'
import Card from 'primevue/card'
import Button from 'primevue/button'
import Tag from 'primevue/tag'

const router = useRouter()
const authStore = useAuthStore()
const accountsStore = useAccountsStore()
const { accounts } = storeToRefs(accountsStore)

onMounted(async () => {
  authStore.initializeAuth()
  await accountsStore.fetchUserAccounts()
})
</script>

<style scoped>
.dashboard {
  max-width: 1200px;
  margin: 0 auto;
}

.welcome-banner {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 20px;
  padding: 3rem;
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
  font-weight: 700;
}

.banner-content p {
  font-size: 1.1rem;
  opacity: 0.9;
}

.banner-stats {
  display: flex;
  gap: 1.5rem;
}

.stat-card {
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  padding: 1.5rem;
  border-radius: 16px;
  display: flex;
  align-items: center;
  gap: 1rem;
  min-width: 200px;
}

.stat-card i {
  font-size: 2.5rem;
}

.stat-info h3 {
  font-size: 2rem;
  margin: 0;
}

.stat-info span {
  font-size: 0.9rem;
  opacity: 0.9;
}

.dashboard-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
  margin-bottom: 2rem;
}

.feature-card {
  border-radius: 16px;
  overflow: hidden;
  transition: transform 0.3s, box-shadow 0.3s;
}

.feature-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 15px 40px rgba(0, 0, 0, 0.15);
}

.feature-icon {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 3rem;
  display: flex;
  justify-content: center;
  align-items: center;
}

.feature-icon i {
  font-size: 4rem;
  color: white;
}

.btn-gradient {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  font-weight: 600;
}

.btn-gradient:hover {
  background: linear-gradient(135deg, #5568d3 0%, #6b3f8e 100%);
}

.w-full {
  width: 100%;
}

.recent-accounts,
.empty-state {
  border-radius: 16px;
  overflow: hidden;
}

.card-title {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 1.5rem;
}

.card-title i {
  color: #667eea;
}

.accounts-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.account-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  background: #f8fafc;
  border-radius: 12px;
  transition: background 0.2s;
}

.account-item:hover {
  background: #f1f5f9;
}

.account-info {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.account-icon {
  width: 50px;
  height: 50px;
  border-radius: 12px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 1.5rem;
}

.account-info h4 {
  margin: 0;
  color: #1e293b;
  font-size: 1.1rem;
}

.account-info p {
  margin: 0.25rem 0 0 0;
  color: #64748b;
  font-size: 0.9rem;
}

.account-meta {
  display: flex;
  gap: 0.5rem;
}

.empty-content {
  text-align: center;
  padding: 4rem 2rem;
}

.empty-content i {
  font-size: 5rem;
  color: #cbd5e1;
  margin-bottom: 1.5rem;
}

.empty-content h3 {
  color: #475569;
  margin-bottom: 0.5rem;
}

.empty-content p {
  color: #94a3b8;
  margin-bottom: 2rem;
}

@media (max-width: 768px) {
  .welcome-banner {
    padding: 2rem;
  }
  
  .banner-content h1 {
    font-size: 1.75rem;
  }
  
  .dashboard-grid {
    grid-template-columns: 1fr;
  }
}
</style>
