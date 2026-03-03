<template>
  <div class="reports-view">
    <div class="page-header">
      <div>
        <h1>Relatório de Transações</h1>
        <p>Visualize e analise todas as suas transações</p>
      </div>
      
      <div class="header-actions">
        <Button 
          label="Exportar CSV" 
          icon="pi pi-download"
          severity="secondary"
          outlined
          @click="exportToCSV"
        />
        <Button 
          label="Nova Transação" 
          icon="pi pi-plus"
          @click="router.push('/transactions/new')"
          class="btn-gradient"
        />
      </div>
    </div>
    
    <!-- Filtros -->
    <Card class="filters-card">
      <template #content>
        <div class="filters-grid">
          <div class="filter-group">
            <label for="account-filter">Conta</label>
            <Dropdown 
              id="account-filter"
              v-model="filters.accountNumber" 
              :options="accountOptions"
              optionLabel="label"
              optionValue="value"
              placeholder="Todas as contas"
              class="w-full"
              showClear
            />
          </div>
          
          <div class="filter-group">
            <label for="type-filter">Tipo</label>
            <Dropdown 
              id="type-filter"
              v-model="filters.type" 
              :options="typeOptions"
              optionLabel="label"
              optionValue="value"
              placeholder="Todos os tipos"
              class="w-full"
              showClear
            />
          </div>
          
          <div class="filter-group">
            <label for="date-from">Data Inicial</label>
            <Calendar 
              id="date-from"
              v-model="filters.dateFrom"
              dateFormat="dd/mm/yy"
              placeholder="Selecione"
              class="w-full"
              showIcon
            />
          </div>
          
          <div class="filter-group">
            <label for="date-to">Data Final</label>
            <Calendar 
              id="date-to"
              v-model="filters.dateTo"
              dateFormat="dd/mm/yy"
              placeholder="Selecione"
              class="w-full"
              showIcon
            />
          </div>
          
          <div class="filter-actions">
            <Button 
              label="Limpar Filtros" 
              icon="pi pi-filter-slash"
              text
              @click="clearFilters"
            />
            <Button 
              label="Aplicar" 
              icon="pi pi-filter"
              @click="applyFilters"
              class="btn-gradient"
            />
          </div>
        </div>
      </template>
    </Card>
    
    <!-- Estatísticas Resumidas -->
    <div class="stats-grid">
      <Card class="stat-card">
        <template #content>
          <div class="stat-content">
            <div class="stat-icon success">
              <i class="pi pi-arrow-down"></i>
            </div>
            <div class="stat-info">
              <span class="stat-label">Total Créditos</span>
              <h3 class="stat-value success">{{ formatCurrency(stats.totalCredits) }}</h3>
              <span class="stat-detail">{{ stats.creditCount }} transações</span>
            </div>
          </div>
        </template>
      </Card>
      
      <Card class="stat-card">
        <template #content>
          <div class="stat-content">
            <div class="stat-icon danger">
              <i class="pi pi-arrow-up"></i>
            </div>
            <div class="stat-info">
              <span class="stat-label">Total Débitos</span>
              <h3 class="stat-value danger">{{ formatCurrency(stats.totalDebits) }}</h3>
              <span class="stat-detail">{{ stats.debitCount }} transações</span>
            </div>
          </div>
        </template>
      </Card>
      
      <Card class="stat-card">
        <template #content>
          <div class="stat-content">
            <div class="stat-icon info">
              <i class="pi pi-chart-line"></i>
            </div>
            <div class="stat-info">
              <span class="stat-label">Saldo Líquido</span>
              <h3 class="stat-value" :class="stats.netBalance >= 0 ? 'success' : 'danger'">
                {{ formatCurrency(stats.netBalance) }}
              </h3>
              <span class="stat-detail">{{ stats.totalCount }} transações</span>
            </div>
          </div>
        </template>
      </Card>
      
      <Card class="stat-card">
        <template #content>
          <div class="stat-content">
            <div class="stat-icon warning">
              <i class="pi pi-wallet"></i>
            </div>
            <div class="stat-info">
              <span class="stat-label">Ticket Médio</span>
              <h3 class="stat-value">{{ formatCurrency(stats.averageAmount) }}</h3>
              <span class="stat-detail">Por transação</span>
            </div>
          </div>
        </template>
      </Card>
    </div>
    
    <!-- Tabela de Transações -->
    <Card class="transactions-table-card">
      <template #title>
        <div class="table-header">
          <div class="table-title">
            <i class="pi pi-list"></i>
            <span>Transações ({{ filteredTransactions.length }})</span>
          </div>
          
          <div class="table-search">
            <InputText
              v-model="searchQuery"
              placeholder="Buscar por descrição..."
              class="search-input"
            >
              <template #prefix>
                <i class="pi pi-search"></i>
              </template>
            </InputText>
          </div>
        </div>
      </template>
      
      <template #content>
        <div v-if="loading" class="loading-container">
          <ProgressSpinner />
        </div>
        
        <div v-else-if="filteredTransactions.length === 0" class="empty-state">
          <i class="pi pi-inbox"></i>
          <h3>Nenhuma transação encontrada</h3>
          <p v-if="hasActiveFilters">Tente ajustar os filtros ou limpar a busca</p>
          <p v-else>Você ainda não possui transações registradas</p>
        </div>
        
        <DataTable 
          v-else
          :value="paginatedTransactions" 
          :rows="pageSize"
          :paginator="true"
          :rowsPerPageOptions="[10, 25, 50, 100]"
          v-model:rows="pageSize"
          :totalRecords="filteredTransactions.length"
          stripedRows
          class="transactions-table"
          sortField="createdAt"
          :sortOrder="-1"
        >
          <Column field="createdAt" header="Data/Hora" sortable>
            <template #body="slotProps">
              <div class="date-cell">
                <i class="pi pi-calendar"></i>
                <span>{{ formatDateTime(slotProps.data.createdAt) }}</span>
              </div>
            </template>
          </Column>
          
          <Column field="accountNumber" header="Conta" sortable>
            <template #body="slotProps">
              <div class="account-cell">
                <i class="pi pi-credit-card"></i>
                <span>{{ slotProps.data.accountNumber }}</span>
              </div>
            </template>
          </Column>
          
          <Column field="type" header="Tipo" sortable>
            <template #body="slotProps">
              <Tag 
                :value="slotProps.data.type === 'Credit' ? 'Crédito' : 'Débito'"
                :severity="slotProps.data.type === 'Credit' ? 'success' : 'danger'"
                :icon="slotProps.data.type === 'Credit' ? 'pi pi-arrow-down' : 'pi pi-arrow-up'"
              />
            </template>
          </Column>
          
          <Column field="amount" header="Valor" sortable>
            <template #body="slotProps">
              <div class="amount-cell" :class="slotProps.data.type">
                {{ slotProps.data.type === 'Credit' ? '+' : '-' }} 
                {{ formatCurrency(slotProps.data.amount) }}
              </div>
            </template>
          </Column>
          
          <Column field="description" header="Descrição">
            <template #body="slotProps">
              <div class="description-cell">
                {{ slotProps.data.description || 'Sem descrição' }}
              </div>
            </template>
          </Column>
          
          <Column header="Ações" style="width: 120px">
            <template #body="slotProps">
              <div class="action-buttons">
                <Button 
                  icon="pi pi-eye" 
                  text
                  rounded
                  severity="info"
                  @click="viewDetails(slotProps.data)"
                  v-tooltip="'Ver detalhes'"
                />
                <Button 
                  icon="pi pi-list" 
                  text
                  rounded
                  @click="router.push(`/accounts/${slotProps.data.accountNumber}/transactions`)"
                  v-tooltip="'Ver histórico da conta'"
                />
              </div>
            </template>
          </Column>
        </DataTable>
      </template>
    </Card>
    
    <!-- Dialog de Detalhes -->
    <Dialog 
      v-model:visible="showDetailsDialog" 
      modal 
      header="Detalhes da Transação"
      :style="{ width: '600px' }"
    >
      <div v-if="selectedTransaction" class="transaction-details">
        <div class="detail-row">
          <span class="detail-label">ID da Transação:</span>
          <span class="detail-value mono">{{ selectedTransaction.transactionId }}</span>
        </div>
        
        <div class="detail-row">
          <span class="detail-label">Data e Hora:</span>
          <span class="detail-value">{{ formatDateTime(selectedTransaction.createdAt) }}</span>
        </div>
        
        <div class="detail-row">
          <span class="detail-label">Conta:</span>
          <span class="detail-value mono">{{ selectedTransaction.accountNumber }}</span>
        </div>
        
        <div class="detail-row">
          <span class="detail-label">Tipo:</span>
          <Tag 
            :value="selectedTransaction.type === 'Credit' ? 'Crédito' : 'Débito'"
            :severity="selectedTransaction.type === 'Credit' ? 'success' : 'danger'"
          />
        </div>
        
        <div class="detail-row">
          <span class="detail-label">Valor:</span>
          <span class="detail-value amount" :class="selectedTransaction.type">
            {{ selectedTransaction.type === 'Credit' ? '+' : '-' }} 
            {{ formatCurrency(selectedTransaction.amount) }}
          </span>
        </div>
        
        <div class="detail-row vertical">
          <span class="detail-label">Descrição:</span>
          <span class="detail-value">{{ selectedTransaction.description || 'Sem descrição' }}</span>
        </div>
      </div>
      
      <template #footer>
        <Button 
          label="Fechar" 
          icon="pi pi-times"
          @click="showDetailsDialog = false"
          autofocus
        />
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from 'primevue/usetoast'
import { storeToRefs } from 'pinia'
import { useAccountsStore } from '@/stores/accounts'
import { transactionsService } from '@/services/api'
import { formatCurrency, formatDateTime } from '@/utils/helpers'
import type { TransactionDto } from '@/types'
import Card from 'primevue/card'
import Button from 'primevue/button'
import Dropdown from 'primevue/dropdown'
import Calendar from 'primevue/calendar'
import InputText from 'primevue/inputtext'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import Dialog from 'primevue/dialog'
import ProgressSpinner from 'primevue/progressspinner'

const router = useRouter()
const toast = useToast()
const accountsStore = useAccountsStore()
const { accounts } = storeToRefs(accountsStore)

const allTransactions = ref<TransactionDto[]>([])
const loading = ref(false)
const searchQuery = ref('')
const pageSize = ref(25)
const showDetailsDialog = ref(false)
const selectedTransaction = ref<TransactionDto | null>(null)

const filters = ref({
  accountNumber: null as string | null,
  type: null as string | null,
  dateFrom: null as Date | null,
  dateTo: null as Date | null
})

const typeOptions = [
  { label: 'Crédito', value: 'Credit' },
  { label: 'Débito', value: 'Debit' }
]

const accountOptions = computed(() => {
  return accounts.value.map(acc => ({
    label: `${acc.accountNumber} - ${acc.accountType}`,
    value: acc.accountNumber
  }))
})

const filteredTransactions = computed(() => {
  let result = allTransactions.value

  // Filtro por busca de texto
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(t => 
      t.description?.toLowerCase().includes(query) ||
      t.accountNumber.toLowerCase().includes(query)
    )
  }

  // Filtro por conta
  if (filters.value.accountNumber) {
    result = result.filter(t => t.accountNumber === filters.value.accountNumber)
  }

  // Filtro por tipo
  if (filters.value.type) {
    result = result.filter(t => t.type === filters.value.type)
  }

  // Filtro por data inicial
  if (filters.value.dateFrom) {
    result = result.filter(t => new Date(t.createdAt) >= filters.value.dateFrom!)
  }

  // Filtro por data final
  if (filters.value.dateTo) {
    const endOfDay = new Date(filters.value.dateTo)
    endOfDay.setHours(23, 59, 59, 999)
    result = result.filter(t => new Date(t.createdAt) <= endOfDay)
  }

  // Ordenar por data (mais recentes primeiro)
  return result.sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )
})

const paginatedTransactions = computed(() => {
  return filteredTransactions.value
})

const hasActiveFilters = computed(() => {
  return searchQuery.value !== '' ||
    filters.value.accountNumber !== null ||
    filters.value.type !== null ||
    filters.value.dateFrom !== null ||
    filters.value.dateTo !== null
})

const stats = computed(() => {
  const transactions = filteredTransactions.value
  
  const credits = transactions.filter(t => t.type === 'Credit')
  const debits = transactions.filter(t => t.type === 'Debit')
  
  const totalCredits = credits.reduce((sum, t) => sum + t.amount, 0)
  const totalDebits = debits.reduce((sum, t) => sum + t.amount, 0)
  const netBalance = totalCredits - totalDebits
  const averageAmount = transactions.length > 0 
    ? transactions.reduce((sum, t) => sum + t.amount, 0) / transactions.length 
    : 0
  
  return {
    totalCredits,
    totalDebits,
    netBalance,
    averageAmount,
    creditCount: credits.length,
    debitCount: debits.length,
    totalCount: transactions.length
  }
})

onMounted(async () => {
  await loadData()
})

const loadData = async () => {
  loading.value = true
  try {
    // Carregar contas se ainda não carregou
    if (accounts.value.length === 0) {
      await accountsStore.fetchUserAccounts()
    }
    
    // Carregar transações de todas as contas
    const allAccountTransactions: TransactionDto[] = []
    
    for (const account of accounts.value) {
      try {
        const transactions = await transactionsService.getAccountTransactions(account.accountNumber)
        allAccountTransactions.push(...transactions)
      } catch (error) {
        console.error(`Erro ao carregar transações da conta ${account.accountNumber}:`, error)
      }
    }
    
    allTransactions.value = allAccountTransactions
    
  } catch (error: any) {
    toast.add({
      severity: 'error',
      summary: 'Erro',
      detail: 'Erro ao carregar transações',
      life: 5000
    })
  } finally {
    loading.value = false
  }
}

const applyFilters = () => {
  // Filtros são reativos, então apenas forçar atualização
  toast.add({
    severity: 'info',
    summary: 'Filtros Aplicados',
    detail: `${filteredTransactions.value.length} transação(ões) encontrada(s)`,
    life: 3000
  })
}

const clearFilters = () => {
  filters.value = {
    accountNumber: null,
    type: null,
    dateFrom: null,
    dateTo: null
  }
  searchQuery.value = ''
  
  toast.add({
    severity: 'info',
    summary: 'Filtros Limpos',
    detail: 'Exibindo todas as transações',
    life: 3000
  })
}

const viewDetails = (transaction: TransactionDto) => {
  selectedTransaction.value = transaction
  showDetailsDialog.value = true
}

const exportToCSV = () => {
  const transactions = filteredTransactions.value
  
  if (transactions.length === 0) {
    toast.add({
      severity: 'warn',
      summary: 'Aviso',
      detail: 'Nenhuma transação para exportar',
      life: 3000
    })
    return
  }
  
  // Cabeçalho do CSV
  const headers = ['Data/Hora', 'Conta', 'Tipo', 'Valor', 'Descrição', 'ID']
  
  // Linhas do CSV
  const rows = transactions.map(t => [
    formatDateTime(t.createdAt),
    t.accountNumber,
    t.type === 'Credit' ? 'Crédito' : 'Débito',
    t.amount.toFixed(2),
    t.description || 'Sem descrição',
    t.transactionId
  ])
  
  // Montar CSV
  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n')
  
  // Download
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)
  
  link.setAttribute('href', url)
  link.setAttribute('download', `transacoes_${new Date().toISOString().split('T')[0]}.csv`)
  link.style.visibility = 'hidden'
  
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  
  toast.add({
    severity: 'success',
    summary: 'Exportado',
    detail: `${transactions.length} transação(ões) exportada(s)`,
    life: 3000
  })
}
</script>

<style scoped>
.reports-view {
  max-width: 1400px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 2rem;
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

.header-actions {
  display: flex;
  gap: 1rem;
}

.btn-gradient {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  font-weight: 600;
}

.filters-card {
  margin-bottom: 2rem;
  border-radius: 16px;
}

.filters-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
  align-items: end;
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.filter-group label {
  font-weight: 600;
  color: #334155;
  font-size: 0.9rem;
}

.filter-actions {
  display: flex;
  gap: 1rem;
  grid-column: 1 / -1;
  justify-content: flex-end;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.stat-card {
  border-radius: 16px;
  overflow: hidden;
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.stat-icon {
  width: 70px;
  height: 70px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
  color: white;
}

.stat-icon.success {
  background: linear-gradient(135deg, #10b981, #059669);
}

.stat-icon.danger {
  background: linear-gradient(135deg, #ef4444, #dc2626);
}

.stat-icon.info {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
}

.stat-icon.warning {
  background: linear-gradient(135deg, #f59e0b, #d97706);
}

.stat-info {
  flex: 1;
}

.stat-label {
  display: block;
  font-size: 0.9rem;
  color: #64748b;
  margin-bottom: 0.5rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  margin: 0;
  font-family: monospace;
}

.stat-value.success {
  color: #10b981;
}

.stat-value.danger {
  color: #ef4444;
}

.stat-detail {
  display: block;
  font-size: 0.85rem;
  color: #94a3b8;
  margin-top: 0.25rem;
}

.transactions-table-card {
  border-radius: 16px;
  overflow: hidden;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 2rem;
}

.table-title {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 1.5rem;
  color: #667eea;
}

.search-input {
  min-width: 300px;
}

.loading-container {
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
  margin-bottom: 1.5rem;
}

.empty-state h3 {
  color: #475569;
  margin-bottom: 0.5rem;
}

.empty-state p {
  color: #94a3b8;
}

.transactions-table {
  font-size: 0.95rem;
}

.date-cell,
.account-cell {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #475569;
}

.date-cell i,
.account-cell i {
  color: #94a3b8;
}

.amount-cell {
  font-weight: 700;
  font-family: monospace;
  font-size: 1.1rem;
}

.amount-cell.Credit {
  color: #10b981;
}

.amount-cell.Debit {
  color: #ef4444;
}

.description-cell {
  color: #64748b;
  max-width: 300px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.action-buttons {
  display: flex;
  gap: 0.5rem;
}

.transaction-details {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  padding: 1rem 0;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  background: #f8fafc;
  border-radius: 8px;
}

.detail-row.vertical {
  flex-direction: column;
  align-items: flex-start;
  gap: 0.5rem;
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

.detail-value.mono {
  font-family: monospace;
  font-size: 0.9rem;
}

.detail-value.amount {
  font-size: 1.5rem;
  font-weight: 700;
  font-family: monospace;
}

.detail-value.amount.Credit {
  color: #10b981;
}

.detail-value.amount.Debit {
  color: #ef4444;
}

.w-full {
  width: 100%;
}

@media (max-width: 1024px) {
  .filters-grid {
    grid-template-columns: 1fr 1fr;
  }
  
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
  }
  
  .header-actions {
    width: 100%;
    flex-direction: column;
  }
  
  .header-actions button {
    width: 100%;
  }
  
  .filters-grid {
    grid-template-columns: 1fr;
  }
  
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .table-header {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .search-input {
    width: 100%;
    min-width: auto;
  }
}
</style>
