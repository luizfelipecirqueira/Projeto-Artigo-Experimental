<template>
  <div class="accounts-view">
    <div class="page-header">
      <div>
        <h1>Minhas Contas</h1>
        <p>Gerencie todas as suas contas bancárias</p>
      </div>
      <Button 
        label="Nova Conta" 
        icon="pi pi-plus"
        @click="router.push('/accounts/create')"
        class="btn-gradient"
      />
    </div>
    
    <div v-if="loading" class="loading-container">
      <ProgressSpinner />
    </div>
    
    <div v-else-if="accounts.length === 0" class="empty-state">
      <Card>
        <template #content>
          <div class="empty-content">
            <i class="pi pi-wallet"></i>
            <h3>Nenhuma conta encontrada</h3>
            <p>Você ainda não possui contas cadastradas</p>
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
    
    <div v-else class="accounts-grid">
      <Card 
        v-for="account in accounts" 
        :key="account.accountId"
        class="account-card"
      >
        <template #header>
          <div class="card-header-custom">
            <div class="account-type-badge">
              <i class="pi pi-credit-card"></i>
              <span>{{ getAccountTypeLabel(account.accountType) }}</span>
            </div>
            <Tag 
              :value="account.isActive ? 'Ativa' : 'Inativa'" 
              :severity="account.isActive ? 'success' : 'danger'"
            />
          </div>
        </template>
        
        <template #title>
          <div class="account-number">
            {{ account.accountNumber }}
          </div>
        </template>
        
        <template #content>
          <div class="account-details">
            <div class="detail-item">
              <span class="detail-label">Moeda:</span>
              <Tag :value="account.currency" severity="info" />
            </div>
            
            <div class="detail-item">
              <span class="detail-label">Criada em:</span>
              <span class="detail-value">
                {{ formatDate(account.createdAt) }}
              </span>
            </div>
            
            <div class="detail-item">
              <span class="detail-label">ID da Conta:</span>
              <span class="detail-value small">
                {{ account.accountId }}
              </span>
            </div>
          </div>
        </template>
        
        <template #footer>
          <div class="card-actions">
            <Button 
              label="Ver Detalhes" 
              icon="pi pi-eye"
              text
              @click="viewAccount(account.accountId)"
            />
            <Button 
              label="Transações" 
              icon="pi pi-list"
              text
              @click="router.push(`/accounts/${account.accountNumber}/transactions`)"
            />
          </div>
        </template>
      </Card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useAccountsStore } from '@/stores/accounts'
import { getAccountTypeLabel } from '@/utils/helpers'
import Card from 'primevue/card'
import Button from 'primevue/button'
import Tag from 'primevue/tag'
import ProgressSpinner from 'primevue/progressspinner'

const router = useRouter()
const accountsStore = useAccountsStore()
const { accounts, loading } = storeToRefs(accountsStore)

onMounted(async () => {
  await accountsStore.fetchUserAccounts()
})

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  })
}

const viewAccount = (accountId: string) => {
  console.log('Ver detalhes da conta:', accountId)
}
</script>

<style scoped>
.accounts-view {
  max-width: 1400px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 2rem;
  flex-wrap: wrap;
  gap: 1rem;
}

.page-header h1 {
  font-size: 2.5rem;
  color: #1e293b;
  margin-bottom: 0.5rem;
}

.page-header p {
  color: #64748b;
  font-size: 1.1rem;
}

.btn-gradient {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  font-weight: 600;
}

.btn-gradient:hover {
  background: linear-gradient(135deg, #5568d3 0%, #6b3f8e 100%);
}

.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
}

.empty-state {
  margin-top: 2rem;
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
  font-size: 1.5rem;
}

.empty-content p {
  color: #94a3b8;
  margin-bottom: 2rem;
}

.accounts-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 2rem;
}

.account-card {
  border-radius: 16px;
  overflow: hidden;
  transition: transform 0.3s, box-shadow 0.3s;
  border: 2px solid transparent;
}

.account-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 15px 40px rgba(0, 0, 0, 0.15);
  border-color: #667eea;
}

.card-header-custom {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 1.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.account-type-badge {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  color: white;
  font-size: 1.1rem;
  font-weight: 600;
}

.account-type-badge i {
  font-size: 1.5rem;
}

.account-number {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1e293b;
  font-family: 'Courier New', monospace;
  letter-spacing: 1px;
}

.account-details {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-top: 1rem;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem;
  background: #f8fafc;
  border-radius: 8px;
}

.detail-label {
  font-weight: 600;
  color: #64748b;
  font-size: 0.9rem;
}

.detail-value {
  color: #1e293b;
  font-weight: 500;
}

.detail-value.small {
  font-size: 0.75rem;
  font-family: monospace;
  color: #64748b;
}

.card-actions {
  display: flex;
  gap: 0.5rem;
  justify-content: flex-end;
  padding-top: 1rem;
  border-top: 1px solid #e2e8f0;
}

@media (max-width: 768px) {
  .page-header h1 {
    font-size: 2rem;
  }
  
  .accounts-grid {
    grid-template-columns: 1fr;
  }
}
</style>
