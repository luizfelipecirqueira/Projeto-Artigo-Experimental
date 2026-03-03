<template>
  <div class="transactions-mfe">
    <div class="mfe-header">
      <div>
        <h1>💸 Transações - Micro-Frontend</h1>
        <p>Módulo independente rodando na porta 3002</p>
      </div>
      <Button 
        label="Nova Transação" 
        icon="pi pi-plus"
        @click="showDialog = true"
        class="btn-gradient"
      />
    </div>
    
    <div v-if="loading" class="loading">
      <ProgressSpinner />
    </div>
    
    <div v-else-if="transactions.length === 0" class="empty-state">
      <Card>
        <template #content>
          <i class="pi pi-money-bill"></i>
          <h3>Nenhuma transação encontrada</h3>
          <p>Este é o Micro-Frontend de Transações</p>
          <Button 
            label="Criar Primeira Transação" 
            icon="pi pi-plus"
            @click="showDialog = true"
            class="btn-gradient"
          />
        </template>
      </Card>
    </div>
    
    <div v-else class="transactions-list">
      <Card v-for="transaction in transactions" :key="transaction.transactionId" class="transaction-card">
        <template #content>
          <div class="transaction-row">
            <div class="transaction-icon" :class="transaction.transactionType.toLowerCase()">
              <i :class="transaction.transactionType === 'Credit' ? 'pi pi-arrow-down' : 'pi pi-arrow-up'"></i>
            </div>
            
            <div class="transaction-details">
              <div class="transaction-type">
                {{ transaction.transactionType === 'Credit' ? 'Crédito' : 'Débito' }}
              </div>
              <div class="transaction-account">Conta: {{ transaction.accountNumber }}</div>
              <div class="transaction-date">{{ formatDate(transaction.createdAt) }}</div>
            </div>
            
            <div class="transaction-amount" :class="transaction.transactionType.toLowerCase()">
              {{ transaction.transactionType === 'Credit' ? '+' : '-' }} 
              {{ formatCurrency(transaction.amount) }}
            </div>
          </div>
        </template>
      </Card>
    </div>
    
    <Dialog v-model:visible="showDialog" modal header="Nova Transação" :style="{ width: '500px' }">
      <form @submit.prevent="handleCreate" class="create-form">
        <div class="form-group">
          <label>Conta</label>
          <Dropdown 
            v-model="form.accountId" 
            :options="accounts"
            optionLabel="accountNumber"
            optionValue="accountId"
            placeholder="Selecione uma conta"
            class="w-full"
            :loading="loadingAccounts"
          />
        </div>
        
        <div class="form-group">
          <label>Tipo de Transação</label>
          <div class="transaction-type-selector">
            <Button 
              :label="'Crédito'"
              :severity="form.transactionType === 'Credit' ? 'success' : 'secondary'"
              :outlined="form.transactionType !== 'Credit'"
              @click="form.transactionType = 'Credit'"
              type="button"
              class="w-full"
            />
            <Button 
              label="Débito"
              :severity="form.transactionType === 'Debit' ? 'danger' : 'secondary'"
              :outlined="form.transactionType !== 'Debit'"
              @click="form.transactionType = 'Debit'"
              type="button"
              class="w-full"
            />
          </div>
        </div>
        
        <div class="form-group">
          <label>Valor</label>
          <InputNumber 
            v-model="form.amount" 
            mode="currency" 
            currency="BRL" 
            locale="pt-BR"
            class="w-full"
            :min="0.01"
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
import Dialog from 'primevue/dialog'
import Dropdown from 'primevue/dropdown'
import InputNumber from 'primevue/inputnumber'
import ProgressSpinner from 'primevue/progressspinner'

const { notify } = useNotification()

const transactions = ref<any[]>([])
const accounts = ref<any[]>([])
const loading = ref(false)
const loadingAccounts = ref(false)
const showDialog = ref(false)
const creating = ref(false)

const form = ref({
  accountId: null as number | null,
  transactionType: 'Credit' as 'Credit' | 'Debit',
  amount: 0
})

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value)
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleString('pt-BR')
}

const loadAccounts = async () => {
  loadingAccounts.value = true
  try {
    const user = JSON.parse(localStorage.getItem('user') || '{}')
    const token = localStorage.getItem('token')
    
    const { data } = await axios.get(
      `http://localhost:5001/api/accounts/user/${user.userId}`,
      { headers: { Authorization: `Bearer ${token}` } }
    )
    
    accounts.value = data.filter((acc: any) => acc.isActive)
  } catch (error) {
    console.error('Error loading accounts:', error)
  } finally {
    loadingAccounts.value = false
  }
}

const loadTransactions = async () => {
  loading.value = true
  try {
    const user = JSON.parse(localStorage.getItem('user') || '{}')
    const token = localStorage.getItem('token')
    
    const { data } = await axios.get(
      `http://localhost:5002/api/transactions/user/${user.userId}`,
      { headers: { Authorization: `Bearer ${token}` } }
    )
    
    transactions.value = data.sort((a: any, b: any) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
  } catch (error) {
    console.error('Error loading transactions:', error)
  } finally {
    loading.value = false
  }
}

const handleCreate = async () => {
  if (!form.value.accountId || form.value.amount <= 0) {
    notify({
      severity: 'warn',
      summary: 'Atenção',
      detail: 'Preencha todos os campos corretamente',
      life: 3000
    })
    return
  }
  
  creating.value = true
  try {
    const token = localStorage.getItem('token')
    
    await axios.post(
      'http://localhost:5002/api/transactions',
      form.value,
      { headers: { Authorization: `Bearer ${token}` } }
    )
    
    notify({
      severity: 'success',
      summary: 'Sucesso',
      detail: 'Transação criada com sucesso!',
      life: 3000
    })
    
    showDialog.value = false
    form.value = {
      accountId: null,
      transactionType: 'Credit',
      amount: 0
    }
    await loadTransactions()
  } catch (error: any) {
    notify({
      severity: 'error',
      summary: 'Erro',
      detail: error.response?.data || 'Erro ao criar transação',
      life: 5000
    })
  } finally {
    creating.value = false
  }
}

onMounted(() => {
  loadAccounts()
  loadTransactions()
})
</script>

<style scoped>
.transactions-mfe {
  max-width: 1200px;
  margin: 0 auto;
}

.mfe-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  padding: 1.5rem;
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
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

.transactions-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.transaction-card {
  border-radius: 12px;
}

.transaction-row {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.transaction-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
}

.transaction-icon.credit {
  background: #dcfce7;
  color: #16a34a;
}

.transaction-icon.debit {
  background: #fee2e2;
  color: #dc2626;
}

.transaction-details {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.transaction-type {
  font-weight: 600;
  font-size: 1.1rem;
  color: #1e293b;
}

.transaction-account {
  font-size: 0.9rem;
  color: #64748b;
  font-family: monospace;
}

.transaction-date {
  font-size: 0.85rem;
  color: #94a3b8;
}

.transaction-amount {
  font-size: 1.5rem;
  font-weight: 700;
}

.transaction-amount.credit {
  color: #16a34a;
}

.transaction-amount.debit {
  color: #dc2626;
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

.transaction-type-selector {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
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

