import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card } from 'primereact/card'
import { InputText } from 'primereact/inputtext'
import { Password } from 'primereact/password'
import { Button } from 'primereact/button'
import { useAuth } from '../contexts/AuthContext'
import { useToastRef } from '../contexts/ToastContext'

export default function RegisterView() {
  const navigate = useNavigate()
  const { register } = useAuth()
  const toast = useToastRef()
  
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (password.length < 8) {
      toast.current?.show({
        severity: 'warn',
        summary: 'Atenção',
        detail: 'A senha deve ter no mínimo 8 caracteres',
        life: 3000
      })
      return
    }
    
    setLoading(true)
    
    try {
      await register(fullName, email, password)
      navigate('/dashboard')
    } catch (error: any) {
      toast.current?.show({
        severity: 'error',
        summary: 'Erro',
        detail: error.response?.data || 'Erro ao criar conta',
        life: 5000
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-container">
      <Card className="login-card">
        <div className="login-header">
          <i className="pi pi-user-plus"></i>
          <h1>Criar Conta</h1>
          <p>Micro-Frontends React</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="field">
            <label htmlFor="fullName">Nome Completo</label>
            <InputText
              id="fullName"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Seu nome completo"
              className="w-full"
              required
            />
          </div>

          <div className="field">
            <label htmlFor="email">E-mail</label>
            <InputText
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com"
              className="w-full"
              required
            />
          </div>

          <div className="field">
            <label htmlFor="password">Senha</label>
            <Password
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mínimo 8 caracteres"
              className="w-full"
              toggleMask
              required
            />
          </div>

          <Button
            type="submit"
            label="Registrar"
            icon="pi pi-user-plus"
            className="w-full btn-gradient"
            loading={loading}
          />

          <div className="text-center mt-3">
            <span className="text-secondary">Já tem conta? </span>
            <Button
              label="Faça login"
              link
              onClick={() => navigate('/login')}
            />
          </div>
        </form>
      </Card>
    </div>
  )
}
