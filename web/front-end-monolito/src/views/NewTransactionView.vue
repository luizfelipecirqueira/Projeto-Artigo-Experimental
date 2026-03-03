<template>
  <div class="new-transaction-view">
    <Card class="transaction-card">
      <template #header>
        <div class="card-header-gradient">
          <i class="pi pi-arrow-right-arrow-left"></i>
          <h1>Nova Transação</h1>
          <p>Realize créditos ou débitos em suas contas</p>
        </div>
      </template>
      
      <template #content>
        <form @submit.prevent="handleSubmit" class="transaction-form">
          <div class="form-grid">
            <div class="form-group full-width">
              <label for="account">Conta *</label>
              <Dropdown 
                id="account"
                v-model="form.accountNumber" 
                :options="accounts"
                optionLabel="accountNumber"
                optionValue="accountNumber"
                placeholder="Selecione a conta"
                :class="{ 'p-invalid': errors.accountNumber }"
                class="w-full"
                :loading="accountsLoading"
              >
                <template #value="slotProps">
                  <div v-if="slotProps.value" class="dropdown-value">
                    <i class="pi pi-credit-card"></i>
                    <span>{{ slotProps.value }}</span>
                  </div>
                  <span v-else>{{ slotProps.placeholder }}</span>
                </template>
                <template #option="slotProps">
                  <div class="dropdown-option">
                    <i class="pi pi-credit-card"></i>
                    <div>
                      <div class="option-label">{{ slotProps.option.accountNumber }}</div>
                      <div class="option-desc">{{ slotProps.option.accountType }} - {{ slotProps.option.currency }}</div>
                    </div>
                  </div>
                </template>
              </Dropdown>
              <small v-if="errors.accountNumber" class="p-error">{{ errors.accountNumber }}</small>
            </div>
            
            <div class="form-group full-width">
              <label>Tipo de Transação *</label>
              <div class="transaction-type-grid">
                <div 
                  class="type-card"
                  :class="{ active: form.type === 'Credit' }"
                  @click="form.type = 'Credit'"
                >
                  <div class="type-icon credit">
                    <i class="pi pi-arrow-down"></i>
                  </div>
                  <h3>Crédito</h3>
                  <p>Adicionar valores à conta</p>
                </div>
                
                <div 
                  class="type-card"
                  :class="{ active: form.type === 'Debit' }"
                  @click="form.type = 'Debit'"
                >
                  <div class="type-icon debit">
                    <i class="pi pi-arrow-up"></i>
                  </div>
                  <h3>Débito</h3>
                  <p>Remover valores da conta</p>
                </div>
              </div>
              <small v-if="errors.type" class="p-error">{{ errors.type }}</small>
            </div>
            
            <div class="form-group">
              <label for="amount">Valor *</label>
              <InputNumber
                id="amount"
                v-model="form.amount"
                mode="currency"
                currency="BRL"
                locale="pt-BR"
                :minFractionDigits="2"
                :class="{ 'p-invalid': errors.amount }"
                class="w-full"
                placeholder="R$ 0,00"
              />
              <small v-if="errors.amount" class="p-error">{{ errors.amount }}</small>
            </div>
            
            <div class="form-group full-width">
              <label for="description">Descrição</label>
              <Textarea
                id="description"
                v-model="form.description"
                rows="4"
                placeholder="Descrição da transação (opcional)"
                class="w-full"
              />
            </div>
          </div>
          
          <Message v-if="Object.values(errors).some(e => e)" severity="error" :closable="false">
            Por favor, preencha todos os campos obrigatórios
          </Message>
          
          <div class="form-actions">
            <Button 
              label="Cancelar" 
              icon="pi pi-times"
              severity="secondary"
              text
              @click="router.push('/accounts')"
              type="button"
            />
            <Button 
              :label="form.type === 'Credit' ? 'Processar Crédito' : 'Processar Débito'"
              :icon="form.type === 'Credit' ? 'pi pi-arrow-down' : 'pi pi-arrow-up'"
              type="submit"
              :loading="loading"
              :class="form.type === 'Credit' ? 'btn-success' : 'btn-danger'"
            />
          </div>
        </form>
      </template>
    </Card>
    
    <Card class="summary-card">
      <template #title>
        <div class="summary-title">
          <i class="pi pi-info-circle"></i>
          <span>Resumo da Transação</span>
        </div>
      </template>
      <template #content>
        <div class="summary-list">
          <div class="summary-item">
            <span class="summary-label">Tipo:</span>
            <Tag 
              :value="form.type === 'Credit' ? 'Crédito' : 'Débito'"
              :severity="form.type === 'Credit' ? 'success' : 'danger'"
            />
          </div>
          
          <div class="summary-item">
            <span class="summary-label">Conta:</span>
            <span class="summary-value">{{ form.accountNumber || 'Não selecionada' }}</span>
          </div>
          
          <div class="summary-item">
            <span class="summary-label">Valor:</span>
            <span class="summary-value amount" :class="form.type">
              {{ formatCurrency(form.amount || 0) }}
            </span>
          </div>
          
          <div v-if="form.description" class="summary-item vertical">
            <span class="summary-label">Descrição:</span>
            <span class="summary-value">{{ form.description }}</span>
          </div>
        </div>
      </template>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from 'primevue/usetoast'
import { storeToRefs } from 'pinia'
import { useAccountsStore } from '@/stores/accounts'
import { useTransactionsStore } from '@/stores/transactions'
import Card from 'primevue/card'
import Button from 'primevue/button'
import Dropdown from 'primevue/dropdown'
import InputNumber from 'primevue/inputnumber'
import Textarea from 'primevue/textarea'
import Message from 'primevue/message'
import Tag from 'primevue/tag'

const router = useRouter()
const toast = useToast()
const accountsStore = useAccountsStore()
const transactionsStore = useTransactionsStore()
const { accounts, loading: accountsLoading } = storeToRefs(accountsStore)

const form = ref({
  accountNumber: '',
  type: 'Credit',
  amount: 0,
  description: ''
})

const errors = ref({
  accountNumber: '',
  type: '',
  amount: ''
})

const loading = ref(false)

onMounted(async () => {
  await accountsStore.fetchUserAccounts()
})

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value)
}

const handleSubmit = async () => {
  errors.value = { accountNumber: '', type: '', amount: '' }
  
  if (!form.value.accountNumber) {
    errors.value.accountNumber = 'Selecione uma conta'
  }
  
  if (!form.value.type) {
    errors.value.type = 'Selecione o tipo de transação'
  }
  
  if (!form.value.amount || form.value.amount <= 0) {
    errors.value.amount = 'Valor deve ser maior que zero'
  }
  
  if (Object.values(errors.value).some(e => e)) {
    return
  }
  
  loading.value = true
  try {
    const data = {
      accountNumber: form.value.accountNumber,
      amount: form.value.amount,
      description: form.value.description
    }
    
    if (form.value.type === 'Credit') {
      await transactionsStore.processCredit(data)
    } else {
      await transactionsStore.processDebit(data)
    }
    
    toast.add({
      severity: 'success',
      summary: 'Sucesso',
      detail: `${form.value.type === 'Credit' ? 'Crédito' : 'Débito'} processado com sucesso!`,
      life: 3000
    })
    
    router.push(`/accounts/${form.value.accountNumber}/transactions`)
  } catch (error: any) {
    toast.add({
      severity: 'error',
      summary: 'Erro',
      detail: error.response?.data || 'Erro ao processar transação',
      life: 5000
    })
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.new-transaction-view {
  max-width: 1200px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 2rem;
}

.transaction-card,
.summary-card {
  border-radius: 16px;
  overflow: hidden;
}

.card-header-gradient {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 3rem 2rem;
  text-align: center;
  color: white;
}

.card-header-gradient i {
  font-size: 4rem;
  margin-bottom: 1rem;
}

.card-header-gradient h1 {
  font-size: 2rem;
  margin-bottom: 0.5rem;
}

.card-header-gradient p {
  opacity: 0.9;
}

.transaction-form {
  padding: 1rem 0;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-group.full-width {
  grid-column: 1 / -1;
}

.form-group label {
  font-weight: 600;
  color: #334155;
}

.transaction-type-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.type-card {
  padding: 2rem 1.5rem;
  border: 2px solid #e2e8f0;
  border-radius: 12px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s;
}

.type-card:hover {
  border-color: #cbd5e1;
  transform: translateY(-2px);
}

.type-card.active {
  border-color: #667eea;
  background: #f8f9ff;
}

.type-icon {
  width: 60px;
  height: 60px;
  margin: 0 auto 1rem;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.75rem;
  color: white;
}

.type-icon.credit {
  background: linear-gradient(135deg, #10b981, #059669);
}

.type-icon.debit {
  background: linear-gradient(135deg, #ef4444, #dc2626);
}

.type-card h3 {
  margin: 0 0 0.5rem 0;
  color: #1e293b;
  font-size: 1.25rem;
}

.type-card p {
  margin: 0;
  color: #64748b;
  font-size: 0.9rem;
}

.dropdown-value,
.dropdown-option {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.option-label {
  font-weight: 600;
  color: #1e293b;
  font-family: monospace;
}

.option-desc {
  font-size: 0.85rem;
  color: #64748b;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 2rem;
  padding-top: 2rem;
  border-top: 1px solid #e2e8f0;
}

.btn-success {
  background: linear-gradient(135deg, #10b981, #059669);
  border: none;
  font-weight: 600;
}

.btn-danger {
  background: linear-gradient(135deg, #ef4444, #dc2626);
  border: none;
  font-weight: 600;
}

.w-full {
  width: 100%;
}

.summary-title {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  color: #667eea;
}

.summary-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  background: #f8fafc;
  border-radius: 8px;
}

.summary-item.vertical {
  flex-direction: column;
  align-items: flex-start;
  gap: 0.5rem;
}

.summary-label {
  font-weight: 600;
  color: #64748b;
  font-size: 0.9rem;
}

.summary-value {
  color: #1e293b;
  font-weight: 500;
}

.summary-value.amount {
  font-size: 1.5rem;
  font-weight: 700;
  font-family: monospace;
}

.summary-value.amount.Credit {
  color: #10b981;
}

.summary-value.amount.Debit {
  color: #ef4444;
}

@media (max-width: 1024px) {
  .new-transaction-view {
    grid-template-columns: 1fr;
  }
  
  .summary-card {
    order: -1;
  }
}

@media (max-width: 768px) {
  .form-grid {
    grid-template-columns: 1fr;
  }
  
  .transaction-type-grid {
    grid-template-columns: 1fr;
  }
  
  .form-actions {
    flex-direction: column-reverse;
  }
  
  .form-actions button {
    width: 100%;
  }
}
</style>
