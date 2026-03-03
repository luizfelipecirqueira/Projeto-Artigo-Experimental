<template>
  <div class="reports-mfe">
    <div class="mfe-header">
      <div>
        <h1>📊 Relatórios - Micro-Frontend</h1>
        <p>Módulo independente rodando na porta 3003</p>
      </div>
      <Button 
        label="Exportar CSV" 
        icon="pi pi-download"
        @click="exportToCSV"
        :disabled="filteredTransactions.length === 0"
        severity="secondary"
      />
    </div>
    
    <Card class="filters-card">
      <template #title>Filtros</template>
      <template #content>
        <div class="filters-grid">
          <div class="filter-group">
            <label>Conta</label>
            <Dropdown 
              v-model="filters.accountId" 
              :options="[{ accountId: null, accountNumber: 'Todas' }, ...accounts]"
              optionLabel="accountNumber"
              optionValue="accountId"
              placeholder="Selecione"
              class="w-full"
            />
          </div>
          
          <div class="filter-group">
            <label>Tipo</label>
            <Dropdown 
              v-model="filters.transactionType" 
              :options="transactionTypes"
              optionLabel="label"
              optionValue="value"
              placeholder="Selecione"
              class="w-full"
            />
          </div>
          
          <div class="filter-group">
            <label>Data Início</label>
            <Calendar 
              v-model="filters.startDate" 
              dateFormat="dd/mm/yy"
              placeholder="Selecione"
              class="w-full"
            />
          </div>
          
          <div class="filter-group">
            <label>Data Fim</label>
            <Calendar 
              v-model="filters.endDate" 
              dateFormat="dd/mm/yy"
              placeholder="Selecione"
              class="w-full"
            />
          </div>
        </div>
        
        <div class="filter-actions">
          <Button label="Limpar Filtros" severity="secondary" text @click="clearFilters" />
          <Button label="Aplicar Filtros" @click="applyFilters" class="btn-gradient" />
        </div>
      </template>
    </Card>
    
    <div class="stats-grid">
      <Card class="stat-card credit">
        <template #content>
          <div class="stat-content">
            <i class="pi pi-arrow-down stat-icon"></i>
            <div>
              <div class="stat-label">Total Créditos</div>
              <div class="stat-value">{{ formatCurrency(stats.totalCredit) }}</div>
            </div>
          </div>
        </template>
      </Card>
      
      <Card class="stat-card debit">
        <template #content>
          <div class="stat-content">
            <i class="pi pi-arrow-up stat-icon"></i>
            <div>
              <div class="stat-label">Total Débitos</div>
              <div class="stat-value">{{ formatCurrency(stats.totalDebit) }}</div>
            </div>
          </div>
        </template>
      </Card>
      
      <Card class="stat-card balance">
        <template #content>
          <div class="stat-content">
            <i class="pi pi-wallet stat-icon"></i>
            <div>
              <div class="stat-label">Saldo Líquido</div>
              <div class="stat-value" :class="stats.balance >= 0 ? 'positive' : 'negative'">
                {{ formatCurrency(stats.balance) }}
              </div>
            </div>
          </div>
        </template>
      </Card>
      
      <Card class="stat-card count">
        <template #content>
          <div class="stat-content">
            <i class="pi pi-list stat-icon"></i>
            <div>
              <div class="stat-label">Total Transações</div>
              <div class="stat-value">{{ stats.count }}</div>
            </div>
          </div>
        </template>
      </Card>
    </div>
    
    <Card class="table-card">
      <template #title>Transações</template>
      <template #content>
        <DataTable 
          :value="filteredTransactions" 
          paginator 
          :rows="10"
          :rowsPerPageOptions="[5, 10, 20, 50]"
          stripedRows
          class="transactions-table"
        >
          <template #empty>
            <div class="empty-message">
              <i class="pi pi-info-circle"></i>
              Nenhuma transação encontrada
            </div>
          </template>
          
          <Column field="createdAt" header="Data" sortable>
            <template #body="{ data }">
              {{ formatDate(data.createdAt) }}
            </template>
          </Column>
          
          <Column field="accountNumber" header="Conta" sortable>
            <template #body="{ data }">
              <code>{{ data.accountNumber }}</code>
            </template>
          </Column>
          
          <Column field="transactionType" header="Tipo" sortable>
            <template #body="{ data }">
              <Tag 
                :value="data.transactionType === 'Credit' ? 'Crédito' : 'Débito'"
                :severity="data.transactionType === 'Credit' ? 'success' : 'danger'"
              />
            </template>
          </Column>
          
          <Column field="amount" header="Valor" sortable>
            <template #body="{ data }">
              <span :class="data.transactionType === 'Credit' ? 'credit-amount' : 'debit-amount'">
                {{ data.transactionType === 'Credit' ? '+' : '-' }} 
                {{ formatCurrency(data.amount) }}
              </span>
            </template>
          </Column>
        </DataTable>
      </template>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useNotification } from '../composables/useNotification'
import axios from 'axios'
import Card from 'primevue/card'
import Button from 'primevue/button'
import Dropdown from 'primevue/dropdown'
import Calendar from 'primevue/calendar'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'

const { notify } = useNotification()

const transactions = ref<any[]>([])
const accounts = ref<any[]>([])

const filters = ref({
  accountId: null as number | null,
  transactionType: null as string | null,
  startDate: null as Date | null,
  endDate: null as Date | null
})

const transactionTypes = [
  { label: 'Todos', value: null },
  { label: 'Crédito', value: 'Credit' },
  { label: 'Débito', value: 'Debit' }
]

const filteredTransactions = computed(() => {
  return transactions.value.filter(t => {
    if (filters.value.accountId && t.accountId !== filters.value.accountId) return false
    if (filters.value.transactionType && t.transactionType !== filters.value.transactionType) return false
    if (filters.value.startDate && new Date(t.createdAt) < filters.value.startDate) return false
    if (filters.value.endDate && new Date(t.createdAt) > filters.value.endDate) return false
    return true
  })
})

const stats = computed(() => {
  const totalCredit = filteredTransactions.value
    .filter(t => t.transactionType === 'Credit')
    .reduce((sum, t) => sum + t.amount, 0)
    
  const totalDebit = filteredTransactions.value
    .filter(t => t.transactionType === 'Debit')
    .reduce((sum, t) => sum + t.amount, 0)
    
  return {
    totalCredit,
    totalDebit,
    balance: totalCredit - totalDebit,
    count: filteredTransactions.value.length
  }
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

const loadData = async () => {
  try {
    const user = JSON.parse(localStorage.getItem('user') || '{}')
    const token = localStorage.getItem('token')
    
    const [accountsRes, transactionsRes] = await Promise.all([
      axios.get(`http://localhost:5001/api/accounts/user/${user.userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      }),
      axios.get(`http://localhost:5002/api/transactions/user/${user.userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
    ])
    
    accounts.value = accountsRes.data
    transactions.value = transactionsRes.data.sort((a: any, b: any) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
  } catch (error) {
    console.error('Error loading data:', error)
  }
}

const applyFilters = () => {
  toast.add({
    severity: 'info',
    summary: 'Filtros Aplicados',
    detail: `${filteredTransactions.value.length} transações encontradas`,
    life: 3000
  })
}

const clearFilters = () => {
  filters.value = {
    accountId: null,
    transactionType: null,
    startDate: null,
    endDate: null
  }
}

const exportToCSV = () => {
  const headers = ['Data', 'Conta', 'Tipo', 'Valor']
  const rows = filteredTransactions.value.map(t => [
    formatDate(t.createdAt),
    t.accountNumber,
    t.transactionType === 'Credit' ? 'Crédito' : 'Débito',
    t.amount.toFixed(2)
  ])
  
  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.join(','))
  ].join('\n')
  
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `relatorio_transacoes_${new Date().getTime()}.csv`
  link.click()
  
  toast.add({
    severity: 'success',
    summary: 'Exportado',
    detail: 'Relatório exportado com sucesso!',
    life: 3000
  })
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.reports-mfe {
  max-width: 1400px;
  margin: 0 auto;
}

.mfe-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  padding: 1.5rem;
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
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

.filters-card {
  margin-bottom: 2rem;
}

.filters-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 1.5rem;
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.filter-group label {
  font-weight: 600;
  color: #334155;
}

.filter-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.stat-card {
  border-radius: 12px;
}

.stat-card.credit {
  border-left: 4px solid #16a34a;
}

.stat-card.debit {
  border-left: 4px solid #dc2626;
}

.stat-card.balance {
  border-left: 4px solid #3b82f6;
}

.stat-card.count {
  border-left: 4px solid #8b5cf6;
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.stat-icon {
  font-size: 2.5rem;
  color: #94a3b8;
}

.stat-label {
  font-size: 0.9rem;
  color: #64748b;
  margin-bottom: 0.25rem;
}

.stat-value {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1e293b;
}

.stat-value.positive {
  color: #16a34a;
}

.stat-value.negative {
  color: #dc2626;
}

.table-card {
  border-radius: 12px;
}

.empty-message {
  text-align: center;
  padding: 2rem;
  color: #64748b;
}

.empty-message i {
  font-size: 2rem;
  margin-bottom: 0.5rem;
  display: block;
}

.credit-amount {
  color: #16a34a;
  font-weight: 600;
}

.debit-amount {
  color: #dc2626;
  font-weight: 600;
}

.w-full {
  width: 100%;
}

code {
  background: #f1f5f9;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-family: monospace;
  font-size: 0.9rem;
}
</style>
