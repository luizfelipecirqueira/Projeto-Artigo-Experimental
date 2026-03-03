<template>
  <div class="mfe-container">
    <Suspense>
      <template #default>
        <component :is="mfeComponent" />
      </template>
      <template #fallback>
        <div class="loading-container">
          <ProgressSpinner />
          <p>Carregando {{ mfeName }}...</p>
        </div>
      </template>
    </Suspense>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onErrorCaptured } from 'vue'
import { useRoute } from 'vue-router'
import { useToast } from 'primevue/usetoast'
import { eventBus } from '../utils/eventBus'
import ProgressSpinner from 'primevue/progressspinner'

const route = useRoute()
const toast = useToast()

const mfeName = ref('')
const mfeComponent = ref<any>(null)

onMounted(async () => {
  const mfe = route.meta.mfe as string
  mfeName.value = mfe
  
  try {
    console.log(`🔄 Loading MFE: ${mfe}`)
    
    // Importar micro-frontend dinamicamente
    let module
    if (mfe === 'mfeAccounts') {
      module = await import('mfeAccounts/AccountsModule')
    } else if (mfe === 'mfeTransactions') {
      module = await import('mfeTransactions/TransactionsModule')
    } else if (mfe === 'mfeReports') {
      module = await import('mfeReports/ReportsModule')
    }
    
    mfeComponent.value = module.default
    
    eventBus.emit('mfe-loaded', { name: mfe })
    console.log(`✅ MFE loaded: ${mfe}`)
    
  } catch (error: any) {
    console.error(`❌ Error loading MFE ${mfe}:`, error)
    
    eventBus.emit('mfe-error', { 
      name: mfe, 
      error: error.message 
    })
    
    toast.add({
      severity: 'error',
      summary: 'Erro ao Carregar Módulo',
      detail: `Não foi possível carregar ${mfeName.value}. Verifique se o serviço está rodando.`,
      life: 5000
    })
  }
})

onErrorCaptured((error) => {
  console.error('MFE Runtime Error:', error)
  toast.add({
    severity: 'error',
    summary: 'Erro no Módulo',
    detail: 'Ocorreu um erro ao executar o módulo',
    life: 5000
  })
  return false
})
</script>

<style scoped>
.mfe-container {
  min-height: 400px;
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  gap: 1.5rem;
}

.loading-container p {
  color: #64748b;
  font-size: 1.1rem;
}
</style>
