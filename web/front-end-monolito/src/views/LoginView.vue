<template>
  <div class="auth-container">
    <div class="auth-card">
      <div class="auth-header">
        <i class="pi pi-building"></i>
        <h1>Banking System</h1>
        <p>Faça login para acessar sua conta</p>
      </div>
      
      <form @submit.prevent="handleLogin" class="auth-form">
        <div class="form-group">
          <label for="email">E-mail</label>
          <InputText 
            id="email"
            v-model="form.email" 
            type="email"
            placeholder="seu@email.com"
            :class="{ 'p-invalid': errors.email }"
            required
          />
          <small v-if="errors.email" class="p-error">{{ errors.email }}</small>
        </div>
        
        <div class="form-group">
          <label for="password">Senha</label>
          <Password 
            id="password"
            v-model="form.password" 
            placeholder="••••••••"
            :feedback="false"
            toggleMask
            :class="{ 'p-invalid': errors.password }"
            required
          />
          <small v-if="errors.password" class="p-error">{{ errors.password }}</small>
        </div>
        
        <Button 
          type="submit" 
          label="Entrar" 
          icon="pi pi-sign-in"
          :loading="loading"
          class="w-full btn-gradient"
        />
      </form>
      
      <div class="auth-footer">
        <span>Não tem uma conta?</span>
        <router-link to="/register" class="link-primary">Registre-se</router-link>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from 'primevue/usetoast'
import { useAuthStore } from '@/stores/auth'
import InputText from 'primevue/inputtext'
import Password from 'primevue/password'
import Button from 'primevue/button'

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

const handleLogin = async () => {
  errors.value = { email: '', password: '' }
  
  if (!form.value.email) {
    errors.value.email = 'E-mail é obrigatório'
    return
  }
  
  if (!form.value.password) {
    errors.value.password = 'Senha é obrigatória'
    return
  }
  
  loading.value = true
  try {
    await authStore.login(form.value)
    toast.add({
      severity: 'success',
      summary: 'Sucesso',
      detail: 'Login realizado com sucesso!',
      life: 3000
    })
    router.push('/dashboard')
  } catch (error: any) {
    toast.add({
      severity: 'error',
      summary: 'Erro',
      detail: error.response?.data || 'Credenciais inválidas',
      life: 5000
    })
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.auth-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 2rem;
}

.auth-card {
  background: white;
  border-radius: 20px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  padding: 3rem;
  width: 100%;
  max-width: 450px;
  animation: slideUp 0.5s ease;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.auth-header {
  text-align: center;
  margin-bottom: 2rem;
}

.auth-header i {
  font-size: 4rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  margin-bottom: 1rem;
}

.auth-header h1 {
  font-size: 2rem;
  color: #1e293b;
  margin-bottom: 0.5rem;
}

.auth-header p {
  color: #64748b;
  font-size: 1rem;
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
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

.btn-gradient {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  font-weight: 600;
  padding: 0.75rem;
  margin-top: 1rem;
}

.btn-gradient:hover {
  background: linear-gradient(135deg, #5568d3 0%, #6b3f8e 100%);
}

.auth-footer {
  text-align: center;
  margin-top: 2rem;
  color: #64748b;
  display: flex;
  gap: 0.5rem;
  justify-content: center;
}

.link-primary {
  color: #667eea;
  text-decoration: none;
  font-weight: 600;
}

.link-primary:hover {
  text-decoration: underline;
}

.w-full {
  width: 100%;
}
</style>
