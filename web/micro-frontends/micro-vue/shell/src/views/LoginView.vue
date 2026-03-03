<template>
  <div class="login-view">
    <Card class="login-card">
      <template #header>
        <div class="card-header">
          <i class="pi pi-wallet"></i>
          <h1>Banking MFE</h1>
          <p>Faça login para continuar</p>
        </div>
      </template>
      
      <template #content>
        <form @submit.prevent="handleSubmit" class="login-form">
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
              placeholder="Digite sua senha"
              :class="{ 'p-invalid': errors.password }"
              :feedback="false"
              toggleMask
              class="w-full"
            />
            <small v-if="errors.password" class="p-error">{{ errors.password }}</small>
          </div>
          
          <Message v-if="errorMessage" severity="error" :closable="false">
            {{ errorMessage }}
          </Message>
          
          <Button
            label="Entrar"
            type="submit"
            :loading="loading"
            class="btn-gradient w-full"
          />
          
          <div class="register-link">
            <span>Não tem uma conta?</span>
            <router-link to="/register">Criar conta</router-link>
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
import Message from 'primevue/message'

const router = useRouter()
const toast = useToast()
const authStore = useAuthStore()

const form = ref({
  email: '',
  password: ''
})

const errors = ref({
  email: '',
  password: ''
})

const loading = ref(false)
const errorMessage = ref('')

const handleSubmit = async () => {
  errors.value = { email: '', password: '' }
  errorMessage.value = ''
  
  if (!form.value.email) {
    errors.value.email = 'E-mail é obrigatório'
  }
  
  if (!form.value.password) {
    errors.value.password = 'Senha é obrigatória'
  }
  
  if (Object.values(errors.value).some(e => e)) {
    return
  }
  
  loading.value = true
  try {
    await authStore.login(form.value)
    
    toast.add({
      severity: 'success',
      summary: 'Bem-vindo!',
      detail: 'Login realizado com sucesso',
      life: 3000
    })
    
    router.push('/dashboard')
  } catch (error: any) {
    errorMessage.value = error.response?.data || 'Erro ao fazer login. Verifique suas credenciais.'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-view {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 2rem;
}

.login-card {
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

.login-form {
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

.register-link {
  text-align: center;
  color: #64748b;
  font-size: 0.9rem;
}

.register-link a {
  color: #667eea;
  font-weight: 600;
  text-decoration: none;
  margin-left: 0.5rem;
}

.register-link a:hover {
  text-decoration: underline;
}

.w-full {
  width: 100%;
}
</style>
