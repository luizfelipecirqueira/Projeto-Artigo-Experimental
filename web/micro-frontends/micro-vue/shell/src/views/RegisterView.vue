<template>
  <div class="register-view">
    <Card class="register-card">
      <template #header>
        <div class="card-header">
          <i class="pi pi-user-plus"></i>
          <h1>Criar Conta</h1>
          <p>Preencha os dados para começar</p>
        </div>
      </template>
      
      <template #content>
        <form @submit.prevent="handleSubmit" class="register-form">
          <div class="form-group">
            <label for="fullName">Nome Completo</label>
            <InputText
              id="fullName"
              v-model="form.fullName"
              placeholder="Seu nome completo"
              :class="{ 'p-invalid': errors.fullName }"
              class="w-full"
            />
            <small v-if="errors.fullName" class="p-error">{{ errors.fullName }}</small>
          </div>
          
          <div class="form-group">
            <label for="email">E-mail</label>
            <InputText
              id="email"
              v-model="form.email"
              type="email"
              placeholder="seu@email.com"
              :class="{ 'p-invalid': errors.email }"
              class="w-full"
            />
            <small v-if="errors.email" class="p-error">{{ errors.email }}</small>
          </div>
          
          <div class="form-group">
            <label for="password">Senha</label>
            <Password
              id="password"
              v-model="form.password"
              placeholder="Crie uma senha forte"
              :class="{ 'p-invalid': errors.password }"
              toggleMask
              class="w-full"
            >
              <template #footer>
                <p class="password-requirements">
                  A senha deve conter no mínimo 8 caracteres
                </p>
              </template>
            </Password>
            <small v-if="errors.password" class="p-error">{{ errors.password }}</small>
          </div>
          
          <Button
            label="Criar Conta"
            type="submit"
            :loading="loading"
            class="btn-gradient w-full"
          />
          
          <div class="login-link">
            <span>Já tem uma conta?</span>
            <router-link to="/login">Fazer login</router-link>
          </div>
        </form>
      </template>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from 'primevue/usetoast'
import { useAuthStore } from '../stores/auth'
import Card from 'primevue/card'
import InputText from 'primevue/inputtext'
import Password from 'primevue/password'
import Button from 'primevue/button'

const router = useRouter()
const toast = useToast()
const authStore = useAuthStore()

const form = ref({
  fullName: '',
  email: '',
  password: ''
})

const errors = ref({
  fullName: '',
  email: '',
  password: ''
})

const loading = ref(false)

const handleSubmit = async () => {
  errors.value = { fullName: '', email: '', password: '' }
  
  if (!form.value.fullName) {
    errors.value.fullName = 'Nome completo é obrigatório'
  }
  
  if (!form.value.email) {
    errors.value.email = 'E-mail é obrigatório'
  }
  
  if (!form.value.password || form.value.password.length < 8) {
    errors.value.password = 'Senha deve ter no mínimo 8 caracteres'
  }
  
  if (Object.values(errors.value).some(e => e)) {
    return
  }
  
  loading.value = true
  try {
    await authStore.register(form.value)
    
    toast.add({
      severity: 'success',
      summary: 'Conta Criada!',
      detail: 'Bem-vindo ao Banking MFE',
      life: 3000
    })
    
    router.push('/dashboard')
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
.register-view {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 2rem;
}

.register-card {
  width: 100%;
  max-width: 450px;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.card-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 3rem 2rem;
  text-align: center;
  color: white;
}

.card-header i {
  font-size: 4rem;
  margin-bottom: 1rem;
}

.card-header h1 {
  font-size: 2rem;
  margin-bottom: 0.5rem;
}

.card-header p {
  opacity: 0.9;
}

.register-form {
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

.btn-gradient {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  font-weight: 600;
  padding: 0.75rem;
}

.login-link {
  text-align: center;
  color: #64748b;
  font-size: 0.9rem;
}

.login-link a {
  color: #667eea;
  font-weight: 600;
  text-decoration: none;
  margin-left: 0.5rem;
}

.password-requirements {
  margin: 0;
  font-size: 0.85rem;
  color: #64748b;
}

.w-full {
  width: 100%;
}
</style>
