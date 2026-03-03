import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card } from 'primereact/card'
import { InputText } from 'primereact/inputtext'
import { Password } from 'primereact/password'
import { Button } from 'primereact/button'
import { useAuth } from '../contexts/AuthContext'
import { useToastRef } from '../contexts/ToastContext'

export default function LoginView() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const toast = useToastRef()
  
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    
    try {
      await login(email, password)
      navigate('/dashboard')
    } catch (error: any) {
      toast.current?.show({
        severity: 'error',
        summary: 'Erro',
        detail: error.response?.data || 'Credenciais inválidas',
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
          <i className="pi pi-building"></i>
          <h1>Banking System</h1>
          <p>Micro-Frontends React</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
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
              placeholder="Sua senha"
              className="w-full"
              feedback={false}
              toggleMask
              required
            />
          </div>

          <Button
            type="submit"
            label="Entrar"
            icon="pi pi-sign-in"
            className="w-full btn-gradient"
            loading={loading}
          />

          <div className="text-center mt-3">
            <span className="text-secondary">Não tem conta? </span>
            <Button
              label="Registre-se"
              link
              onClick={() => navigate('/register')}
            />
          </div>
        </form>
      </Card>
    </div>
  )
}
