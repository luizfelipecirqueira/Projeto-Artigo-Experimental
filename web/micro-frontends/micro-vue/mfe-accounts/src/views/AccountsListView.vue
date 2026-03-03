<template>
  <div class="accounts-mfe">
    <div class="mfe-header">
      <div>
        <h1>📦 Contas - Micro-Frontend</h1>
        <p>Módulo independente rodando na porta 3001</p>
      </div>
      <Button 
        label="Nova Conta" 
        icon="pi pi-plus"
        @click="showDialog = true"
        class="btn-gradient"
      />
    </div>
    
    <div v-if="loading" class="loading">
      <ProgressSpinner />
    </div>
    
    <div v-else-if="accounts.length === 0" class="empty-state">
      <Card>
        <template #content>
          <i class="pi pi-wallet"></i>
          <h3>Nenhuma conta encontrada</h3>
          <p>Este é o Micro-Frontend de Contas</p>
          <Button 
            label="Criar Primeira Conta" 
            icon="pi pi-plus"
            @click="showDialog = true"
            class="btn-gradient"
          />
        </template>
      </Card>
    </div>
    
    <div v-else class="accounts-grid">
      <Card v-for="account in accounts" :key="account.accountId" class="account-card">
        <template #header>
          <div class="card-header">
            <Tag :value="getAccountTypeLabel(account.accountType)" severity="info" />
            <Tag :value="account.isActive ? 'Ativa' : 'Inativa'" :severity="account.isActive ? 'success' : 'danger'" />
          </div>
        </template>
        <template #title>
          <div class="account-number">{{ account.accountNumber }}</div>
        </template>
        <template #content>
          <div class="account-details">
            <div class="detail-item">
              <span class="label">Moeda:</span>
              <Tag :value="account.currency" />
            </div>
            <div class="detail-item">
              <span class="label">Criada em:</span>
              <span>{{ formatDate(account.createdAt) }}</span>
            </div>
          </div>
        </template>
      </Card>
    </div>
    
    <Dialog v-model:visible="showDialog" modal header="Nova Conta" :style="{ width: '500px' }">
      <form @submit.prevent="handleCreate" class="create-form">
        <div class="form-group">
          <label>Tipo de Conta</label>
          <Dropdown 
            v-model="form.accountType" 
            :options="accountTypes"
            optionLabel="label"
            optionValue="value"
            placeholder="Selecione"
            class="w-full"
          />
        </div>
        
        <div class="form-group">
          <label>Moeda</label>
          <Dropdown 
            v-model="form.currency" 
            :options="currencies"
            optionLabel="label"
            optionValue="value"
            placeholder="Selecione"
            class="w-full"
          />
        </div>
        
        <div class="dialog-actions">
          <Button label="Cancelar" severity="secondary" text @click="showDialog = false" type="button" />
          <Button label="Criar" type="submit" :loading="creating" class="btn-gradient" />
        </div>
      </form>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useNotification } from '../composables/useNotification'
import axios from 'axios'
import Card from 'primevue/card'
import Button from 'primevue/button'
import Tag from 'primevue/tag'
import Dialog from 'primevue/dialog'
import Dropdown from 'primevue/dropdown'
import ProgressSpinner from 'primevue/progressspinner'

const { notify } = useNotification()

const accounts = ref<any[]>([])
const loading = ref(false)
const showDialog = ref(false)
const creating = ref(false)

const form = ref({
  accountType: 'Checking',
  currency: 'BRL'
})

const accountTypes = [
  { label: 'Conta Corrente', value: 'Checking' },
  { label: 'Conta Poupança', value: 'Savings' }
]

const currencies = [
  { label: 'Real (BRL)', value: 'BRL' },
  { label: 'Dólar (USD)', value: 'USD' },
  { label: 'Euro (EUR)', value: 'EUR' },
  { label: 'Libra (GBP)', value: 'GBP' }
]

const getAccountTypeLabel = (type: string) => {
  return type === 'Checking' ? 'Conta Corrente' : 'Conta Poupança'
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('pt-BR')
}

const loadAccounts = async () => {
  loading.value = true
  try {
    const user = JSON.parse(localStorage.getItem('user') || '{}')
    const token = localStorage.getItem('token')
    
    const { data } = await axios.get(
      `http://localhost:5001/api/accounts/user/${user.userId}`,
      { headers: { Authorization: `Bearer ${token}` } }
    )
    
    accounts.value = data
  } catch (error) {
    console.error('Error loading accounts:', error)
  } finally {
    loading.value = false
  }
}

const handleCreate = async () => {
  creating.value = true
  try {
    const user = JSON.parse(localStorage.getItem('user') || '{}')
    const token = localStorage.getItem('token')
    
    await axios.post(
      'http://localhost:5001/api/accounts',
      {
        userId: user.userId,
        ...form.value
      },
      { headers: { Authorization: `Bearer ${token}` } }
    )
    
    notify({
      severity: 'success',
      summary: 'Sucesso',
      detail: 'Conta criada com sucesso!',
      life: 3000
    })
    
    showDialog.value = false
    await loadAccounts()
  } catch (error: any) {
    notify({
      severity: 'error',
      summary: 'Erro',
      detail: error.response?.data || 'Erro ao criar conta',
      life: 5000
    })
  } finally {
    creating.value = false
  }
}

onMounted(() => {
  loadAccounts()
})
</script>

<style scoped>
.accounts-mfe {
  max-width: 1200px;
  margin: 0 auto;
}

.mfe-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  padding: 1.5rem;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  border-radius: 16px;
  color: white;
}

.mfe-header h1 {
  margin-bottom: 0.5rem;
}

.mfe-header p {
  opacity: 0.9;
}

.btn-gradient {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
}

.loading {
  display: flex;
  justify-content: center;
  padding: 4rem;
}

.empty-state {
  text-align: center;
  padding: 4rem 2rem;
}

.empty-state i {
  font-size: 5rem;
  color: #cbd5e1;
  margin-bottom: 1rem;
}

.accounts-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 1.5rem;
}

.account-card {
  border-radius: 12px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  padding: 1rem;
  background: #f8fafc;
}

.account-number {
  font-family: monospace;
  font-size: 1.25rem;
  color: #1e293b;
}

.account-details {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.detail-item .label {
  color: #64748b;
  font-weight: 600;
}

.create-form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  padding: 1rem 0;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-group label {
  font-weight: 600;
  color: #334155;
}

.dialog-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
}

.w-full {
  width: 100%;
}
</style>
