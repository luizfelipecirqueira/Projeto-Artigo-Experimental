<template>
  <div class="transactions-view">
    <div class="page-header">
      <div class="header-content">
        <Button 
          icon="pi pi-arrow-left" 
          text
          @click="router.push('/accounts')"
        />
        <div>
          <h1>Transações</h1>
          <p class="account-number">Conta: {{ route.params.accountNumber }}</p>
        </div>
      </div>
      
      <Button 
        label="Nova Transação" 
        icon="pi pi-plus"
        @click="showTransactionDialog = true"
        class="btn-gradient"
      />
    </div>
    
    <Card class="balance-card" v-if="balance">
      <template #content>
        <div class="balance-content">
          <div class="balance-info">
            <span class="balance-label">Saldo Atual</span>
            <h2 class="balance-value" :class="{ 'negative': balance.currentBalance < 0 }">
              {{ formatCurrency(balance.currentBalance) }}
            </h2>
          </div>
          
          <div class="balance-stats">
            <div class="stat-item">
              <i class="pi pi-arrow-up success"></i>
              <div>
                <span class="stat-label">Créditos</span>
                <span class="stat-value">{{ formatCurrency(balance.totalCredits || 0) }}</span>
              </div>
            </div>
            
            <div class="stat-item">
              <i class="pi pi-arrow-down danger"></i>
              <div>
                <span class="stat-label">Débitos</span>
                <span class="stat-value">{{ formatCurrency(balance.totalDebits || 0) }}</span>
              </div>
            </div>
            
            <div class="stat-item">
              <i class="pi pi-list"></i>
              <div>
                <span class="stat-label">Transações</span>
                <span class="stat-value">{{ balance.transactionCount || 0 }}</span>
              </div>
            </div>
          </div>
        </div>
      </template>
    </Card>
    
    <Card class="transactions-list-card">
      <template #title>
        <div class="card-title">
          <i class="pi pi-history"></i>
          <span>Histórico de Transações</span>
        </div>
      </template>
      
      <template #content>
        <div v-if="loading" class="loading-container">
          <ProgressSpinner />
        </div>
        
        <div v-else-if="transactions.length === 0" class="empty-state">
          <i class="pi pi-inbox"></i>
          <h3>Nenhuma transação encontrada</h3>
          <p>Esta conta ainda não possui transações</p>
        </div>
        
        <div v-else class="transactions-list">
          <div 
            v-for="transaction in transactions" 
            :key="transaction.transactionId"
            class="transaction-item"
            :class="transaction.type"
          >
            <div class="transaction-icon">
              <i :class="transaction.type === 'Credit' ? 'pi pi-arrow-down' : 'pi pi-arrow-up'"></i>
            </div>
            
            <div class="transaction-info">
              <h4>{{ transaction.type === 'Credit' ? 'Crédito' : 'Débito' }}</h4>
              <p>{{ transaction.description || 'Sem descrição' }}</p>
              <span class="transaction-date">{{ formatDateTime(transaction.createdAt) }}</span>
            </div>
            
            <div class="transaction-amount" :class="transaction.type">
              {{ transaction.type === 'Credit' ? '+' : '-' }} {{ formatCurrency(transaction.amount) }}
            </div>
          </div>
        </div>
      </template>
    </Card>
    
    <Dialog 
      v-model:visible="showTransactionDialog" 
      modal 
      header="Nova Transação"
      :style="{ width: '500px' }"
    >
      <form @submit.prevent="handleTransaction" class="transaction-form">
        <div class="form-group">
          <label>Tipo de Transação</label>
          <div class="transaction-type-buttons">
            <Button
              :label="'Crédito'"
              :icon="'pi pi-arrow-down'"
              :severity="transactionForm.type === 'Credit' ? 'success' : 'secondary'"
              :outlined="transactionForm.type !== 'Credit'"
              @click="transactionForm.type = 'Credit'"
              type="button"
              class="w-full"
            />
            <Button
              :label="'Débito'"
              :icon="'pi pi-arrow-up'"
              :severity="transactionForm.type === 'Debit' ? 'danger' : 'secondary'"
              :outlined="transactionForm.type !== 'Debit'"
              @click="transactionForm.type = 'Debit'"
              type="button"
              class="w-full"
            />
          </div>
        </div>
        
        <div class="form-group">
          <label for="amount">Valor</label>
          <InputNumber
            id="amount"
            v-model="transactionForm.amount"
            mode="currency"
            currency="BRL"
            locale="pt-BR"
            :minFractionDigits="2"
            class="w-full"
          />
        </div>
        
        <div class="form-group">
          <label for="description">Descrição</label>
          <Textarea
            id="description"
            v-model="transactionForm.description"
            rows="3"
            placeholder="Descreva a transação..."
            class="w-full"
          />
        </div>
        
        <div class="dialog-actions">
          <Button 
            label="Cancelar" 
            severity="secondary"
            text
            @click="showTransactionDialog = false"
            type="button"
          />
          <Button 
            :label="transactionForm.type === 'Credit' ? 'Creditar' : 'Debitar'"
            :loading="transactionLoading"
            type="submit"
            class="btn-gradient"
          />
        </div>
      </form>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useToast } from 'primevue/usetoast'
import { storeToRefs } from 'pinia'
import { useTransactionsStore } from '@/stores/transactions'
import Card from 'primevue/card'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import InputNumber from 'primevue/inputnumber'
import Textarea from 'primevue/textarea'
import ProgressSpinner from 'primevue/progressspinner'

const route = useRoute()
const router = useRouter()
const toast = useToast()
const transactionsStore = useTransactionsStore()
const { transactions, currentBalance: balance, loading } = storeToRefs(transactionsStore)

const showTransactionDialog = ref(false)
const transactionLoading = ref(false)
const transactionForm = ref({
  type: 'Credit',
  amount: 0,
  description: ''
})

onMounted(async () => {
  const accountNumber = route.params.accountNumber as string
  await Promise.all([
    transactionsStore.fetchAccountTransactions(accountNumber),
    transactionsStore.fetchBalance(accountNumber)
  ])
})

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value)
}

const formatDateTime = (dateString: string) => {
  return new Date(dateString).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const handleTransaction = async () => {
  if (transactionForm.value.amount <= 0) {
    toast.add({
      severity: 'error',
      summary: 'Erro',
      detail: 'Valor deve ser maior que zero',
      life: 3000
    })
    return
  }
  
  transactionLoading.value = true
  try {
    const accountNumber = route.params.accountNumber as string
    const data = {
      accountNumber,
      amount: transactionForm.value.amount,
      description: transactionForm.value.description
    }
    
    if (transactionForm.value.type === 'Credit') {
      await transactionsStore.processCredit(data)
    } else {
      await transactionsStore.processDebit(data)
    }
    
    await transactionsStore.fetchBalance(accountNumber)
    
    toast.add({
      severity: 'success',
      summary: 'Sucesso',
      detail: `${transactionForm.value.type === 'Credit' ? 'Crédito' : 'Débito'} processado com sucesso!`,
      life: 3000
    })
    
    showTransactionDialog.value = false
    transactionForm.value = {
      type: 'Credit',
      amount: 0,
      description: ''
    }
  } catch (error: any) {
    toast.add({
      severity: 'error',
      summary: 'Erro',
      detail: error.response?.data || 'Erro ao processar transação',
      life: 5000
    })
  } finally {
    transactionLoading.value = false
  }
}
</script>

<style scoped>
.transactions-view {
  max-width: 1200px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 2rem;
  gap: 1rem;
}

.header-content {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.page-header h1 {
  font-size: 2.5rem;
  color: #1e293b;
  margin-bottom: 0.25rem;
}

.account-number {
  color: #64748b;
  font-size: 1rem;
  font-family: monospace;
}

.btn-gradient {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  font-weight: 600;
}

.balance-card {
  border-radius: 16px;
  overflow: hidden;
  margin-bottom: 2rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.balance-content {
  color: white;
}

.balance-info {
  text-align: center;
  padding: 2rem 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
}

.balance-label {
  font-size: 1rem;
  opacity: 0.9;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.balance-value {
  font-size: 3rem;
  font-weight: 700;
  margin: 0.5rem 0 0 0;
}

.balance-value.negative {
  color: #fca5a5;
}

.balance-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 2rem;
  padding: 2rem;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.stat-item i {
  font-size: 2rem;
  padding: 1rem;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 12px;
}

.stat-item i.success {
  color: #86efac;
}

.stat-item i.danger {
  color: #fca5a5;
}

.stat-label {
  display: block;
  font-size: 0.9rem;
  opacity: 0.9;
}

.stat-value {
  display: block;
  font-size: 1.25rem;
  font-weight: 600;
}

.transactions-list-card {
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

.loading-container {
  display: flex;
  justify-content: center;
  padding: 3rem;
}

.empty-state {
  text-align: center;
  padding: 4rem 2rem;
}

.empty-state i {
  font-size: 5rem;
  color: #cbd5e1;
  margin-bottom: 1.5rem;
}

.empty-state h3 {
  color: #475569;
  margin-bottom: 0.5rem;
}

.empty-state p {
  color: #94a3b8;
}

.transactions-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.transaction-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.5rem;
  background: #f8fafc;
  border-radius: 12px;
  border-left: 4px solid transparent;
  transition: all 0.2s;
}

.transaction-item:hover {
  background: #f1f5f9;
  transform: translateX(5px);
}

.transaction-item.Credit {
  border-left-color: #10b981;
}

.transaction-item.Debit {
  border-left-color: #ef4444;
}

.transaction-icon {
  width: 50px;
  height: 50px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  color: white;
}

.transaction-item.Credit .transaction-icon {
  background: linear-gradient(135deg, #10b981, #059669);
}

.transaction-item.Debit .transaction-icon {
  background: linear-gradient(135deg, #ef4444, #dc2626);
}

.transaction-info {
  flex: 1;
}

.transaction-info h4 {
  margin: 0 0 0.25rem 0;
  color: #1e293b;
  font-size: 1.1rem;
}

.transaction-info p {
  margin: 0 0 0.25rem 0;
  color: #64748b;
  font-size: 0.9rem;
}

.transaction-date {
  font-size: 0.85rem;
  color: #94a3b8;
}

.transaction-amount {
  font-size: 1.5rem;
  font-weight: 700;
  font-family: monospace;
}

.transaction-amount.Credit {
  color: #10b981;
}

.transaction-amount.Debit {
  color: #ef4444;
}

.transaction-form {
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

.transaction-type-buttons {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.dialog-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 1rem;
}

.w-full {
  width: 100%;
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
  }
  
  .balance-stats {
    grid-template-columns: 1fr;
  }
}
</style>
