<template>
  <div class="create-account-view">
    <Card class="create-card">
      <template #header>
        <div class="card-header-gradient">
          <i class="pi pi-plus-circle"></i>
          <h1>Criar Nova Conta</h1>
          <p>Preencha as informações abaixo para criar uma nova conta bancária</p>
        </div>
      </template>
      
      <template #content>
        <form @submit.prevent="handleSubmit" class="account-form">
          <div class="form-grid">
            <div class="form-group">
              <label for="accountType">Tipo de Conta *</label>
              <Dropdown 
                id="accountType"
                v-model="form.accountType" 
                :options="accountTypes"
                optionLabel="label"
                optionValue="value"
                placeholder="Selecione o tipo de conta"
                :class="{ 'p-invalid': errors.accountType }"
                class="w-full"
              >
                <template #value="slotProps">
                  <div v-if="slotProps.value" class="dropdown-value">
                    <i :class="getAccountIcon(slotProps.value)"></i>
                    <span>{{ getAccountLabel(slotProps.value) }}</span>
                  </div>
                  <span v-else>{{ slotProps.placeholder }}</span>
                </template>
                <template #option="slotProps">
                  <div class="dropdown-option">
                    <i :class="slotProps.option.icon"></i>
                    <div>
                      <div class="option-label">{{ slotProps.option.label }}</div>
                      <div class="option-desc">{{ slotProps.option.description }}</div>
                    </div>
                  </div>
                </template>
              </Dropdown>
              <small v-if="errors.accountType" class="p-error">{{ errors.accountType }}</small>
            </div>
            
            <div class="form-group">
              <label for="currency">Moeda *</label>
              <Dropdown 
                id="currency"
                v-model="form.currency" 
                :options="currencies"
                optionLabel="label"
                optionValue="value"
                placeholder="Selecione a moeda"
                :class="{ 'p-invalid': errors.currency }"
                class="w-full"
              >
                <template #value="slotProps">
                  <div v-if="slotProps.value" class="dropdown-value">
                    <span class="currency-flag">{{ getCurrencyFlag(slotProps.value) }}</span>
                    <span>{{ slotProps.value }}</span>
                  </div>
                  <span v-else>{{ slotProps.placeholder }}</span>
                </template>
                <template #option="slotProps">
                  <div class="dropdown-option">
                    <span class="currency-flag">{{ slotProps.option.flag }}</span>
                    <div>
                      <div class="option-label">{{ slotProps.option.label }}</div>
                      <div class="option-desc">{{ slotProps.option.value }}</div>
                    </div>
                  </div>
                </template>
              </Dropdown>
              <small v-if="errors.currency" class="p-error">{{ errors.currency }}</small>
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
              label="Criar Conta" 
              icon="pi pi-check"
              type="submit"
              :loading="loading"
              class="btn-gradient"
            />
          </div>
        </form>
      </template>
    </Card>
    
    <Card class="info-card">
      <template #title>
        <div class="info-title">
          <i class="pi pi-info-circle"></i>
          <span>Informações Importantes</span>
        </div>
      </template>
      <template #content>
        <div class="info-list">
          <div class="info-item">
            <i class="pi pi-check-circle"></i>
            <p>Sua conta será criada instantaneamente</p>
          </div>
          <div class="info-item">
            <i class="pi pi-check-circle"></i>
            <p>Número da conta será gerado automaticamente</p>
          </div>
          <div class="info-item">
            <i class="pi pi-check-circle"></i>
            <p>Você poderá gerenciar suas contas a qualquer momento</p>
          </div>
          <div class="info-item">
            <i class="pi pi-check-circle"></i>
            <p>Todas as transações são registradas com segurança</p>
          </div>
        </div>
      </template>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from 'primevue/usetoast'
import { useAuthStore } from '@/stores/auth'
import { useAccountsStore } from '@/stores/accounts'
import Card from 'primevue/card'
import Button from 'primevue/button'
import Dropdown from 'primevue/dropdown'
import Message from 'primevue/message'

const router = useRouter()
const toast = useToast()
const authStore = useAuthStore()
const accountsStore = useAccountsStore()

const form = ref({
  accountType: '',
  currency: ''
})

const errors = ref({
  accountType: '',
  currency: ''
})

const loading = ref(false)

const accountTypes = [
  { 
    value: 'Checking', 
    label: 'Conta Corrente', 
    icon: 'pi pi-wallet',
    description: 'Para movimentações do dia a dia'
  },
  { 
    value: 'Savings', 
    label: 'Conta Poupança', 
    icon: 'pi pi-money-bill',
    description: 'Para guardar e render dinheiro'
  }
]

const currencies = [
  { value: 'BRL', label: 'Real Brasileiro', flag: '🇧🇷' },
  { value: 'USD', label: 'Dólar Americano', flag: '🇺🇸' },
  { value: 'EUR', label: 'Euro', flag: '🇪🇺' },
  { value: 'GBP', label: 'Libra Esterlina', flag: '🇬🇧' }
]

const getAccountIcon = (value: string) => {
  return accountTypes.find(t => t.value === value)?.icon || 'pi pi-wallet'
}

const getAccountLabel = (value: string) => {
  return accountTypes.find(t => t.value === value)?.label || value
}

const getCurrencyFlag = (value: string) => {
  return currencies.find(c => c.value === value)?.flag || ''
}

const handleSubmit = async () => {
  errors.value = { accountType: '', currency: '' }
  
  if (!form.value.accountType) {
    errors.value.accountType = 'Tipo de conta é obrigatório'
  }
  
  if (!form.value.currency) {
    errors.value.currency = 'Moeda é obrigatória'
  }
  
  if (Object.values(errors.value).some(e => e)) {
    return
  }
  
  if (!authStore.user?.userId) {
    toast.add({
      severity: 'error',
      summary: 'Erro',
      detail: 'Usuário não autenticado',
      life: 3000
    })
    return
  }
  
  loading.value = true
  try {
    await accountsStore.createAccount({
      userId: authStore.user.userId,
      accountType: form.value.accountType,
      currency: form.value.currency
    })
    
    toast.add({
      severity: 'success',
      summary: 'Sucesso',
      detail: 'Conta criada com sucesso!',
      life: 3000
    })
    
    router.push('/accounts')
  } catch (error: any) {
    toast.add({
      severity: 'error',
      summary: 'Erro',
      detail: error.response?.data || 'Erro ao criar conta',
      life: 5000
    })
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.create-account-view {
  max-width: 900px;
  margin: 0 auto;
  display: grid;
  gap: 2rem;
}

.create-card,
.info-card {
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
  font-size: 1rem;
}

.account-form {
  padding: 1rem 0;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-group label {
  font-weight: 600;
  color: #334155;
  font-size: 0.95rem;
}

.w-full {
  width: 100%;
}

.dropdown-value,
.dropdown-option {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.dropdown-option {
  padding: 0.5rem 0;
}

.option-label {
  font-weight: 600;
  color: #1e293b;
}

.option-desc {
  font-size: 0.85rem;
  color: #64748b;
}

.currency-flag {
  font-size: 1.5rem;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 2rem;
  padding-top: 2rem;
  border-top: 1px solid #e2e8f0;
}

.btn-gradient {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  font-weight: 600;
}

.btn-gradient:hover {
  background: linear-gradient(135deg, #5568d3 0%, #6b3f8e 100%);
}

.info-title {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  color: #667eea;
}

.info-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.info-item {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 0.75rem;
  background: #f8fafc;
  border-radius: 8px;
}

.info-item i {
  color: #10b981;
  font-size: 1.25rem;
  margin-top: 0.1rem;
}

.info-item p {
  margin: 0;
  color: #475569;
  line-height: 1.6;
}

@media (max-width: 768px) {
  .form-grid {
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
