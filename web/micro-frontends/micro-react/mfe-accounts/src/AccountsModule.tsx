import { useState, useEffect, useRef } from 'react'
import axios from 'axios'
import { Card } from 'primereact/card'
import { Button } from 'primereact/button'
import { Tag } from 'primereact/tag'
import { Dialog } from 'primereact/dialog'
import { Dropdown } from 'primereact/dropdown'
import { ProgressSpinner } from 'primereact/progressspinner'
import { Toast } from 'primereact/toast'

import 'primereact/resources/themes/lara-light-blue/theme.css'
import 'primereact/resources/primereact.min.css'
import 'primeicons/primeicons.css'
import 'primeflex/primeflex.css'

export default function AccountsModule() {
  const toast = useRef<Toast>(null)
  const [accounts, setAccounts] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [showDialog, setShowDialog] = useState(false)
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState({
    accountType: 'Checking',
    currency: 'BRL'
  })

  const accountTypes = [
    { label: 'Conta Corrente', value: 'Checking' },
    { label: 'Conta Poupança', value: 'Savings' }
  ]

  const currencies = [
    { label: 'Real (BRL)', value: 'BRL' },
    { label: 'Dólar (USD)', value: 'USD' },
    { label: 'Euro (EUR)', value: 'EUR' },
    { label: 'Libra (GBP)', value: 'GBP' }
  ]

  const getAccountTypeLabel = (type: string) => {
    return type === 'Checking' ? 'Conta Corrente' : 'Conta Poupança'
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('pt-BR')
  }

  const loadAccounts = async () => {
    setLoading(true)
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}')
      const token = localStorage.getItem('token')
      
      const { data } = await axios.get(
        `http://localhost:5001/api/accounts/user/${user.userId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      )
      
      setAccounts(data)
    } catch (error) {
      console.error('Error loading accounts:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = async () => {
    setCreating(true)
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}')
      const token = localStorage.getItem('token')
      
      await axios.post(
        'http://localhost:5001/api/accounts',
        {
          userId: user.userId,
          ...form
        },
        { headers: { Authorization: `Bearer ${token}` } }
      )
      
      toast.current?.show({
        severity: 'success',
        summary: 'Sucesso',
        detail: 'Conta criada com sucesso!',
        life: 3000
      })
      
      setShowDialog(false)
      await loadAccounts()
    } catch (error: any) {
      toast.current?.show({
        severity: 'error',
        summary: 'Erro',
        detail: error.response?.data || 'Erro ao criar conta',
        life: 5000
      })
    } finally {
      setCreating(false)
    }
  }

  useEffect(() => {
    loadAccounts()
  }, [])

  return (
    <>
      <Toast ref={toast} />
      
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '2rem',
          padding: '1.5rem',
          background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
          borderRadius: '16px',
          color: 'white'
        }}>
          <div>
            <h1 style={{ marginBottom: '0.5rem' }}>📦 Contas - Micro-Frontend</h1>
            <p style={{ opacity: 0.9 }}>Módulo independente rodando na porta 4001</p>
          </div>
          <Button 
            label="Nova Conta" 
            icon="pi pi-plus"
            onClick={() => setShowDialog(true)}
            style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none' }}
          />
        </div>
        
        {loading ? (
          <div className="flex align-items-center justify-content-center" style={{ padding: '4rem' }}>
            <ProgressSpinner />
          </div>
        ) : accounts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
            <Card>
              <i className="pi pi-wallet" style={{ fontSize: '5rem', color: '#cbd5e1', marginBottom: '1rem', display: 'block' }}></i>
              <h3>Nenhuma conta encontrada</h3>
              <p>Este é o Micro-Frontend de Contas</p>
              <Button 
                label="Criar Primeira Conta" 
                icon="pi pi-plus"
                onClick={() => setShowDialog(true)}
                style={{ marginTop: '1rem', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none' }}
              />
            </Card>
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
            gap: '1.5rem'
          }}>
            {accounts.map((account) => (
              <Card key={account.accountId} style={{ borderRadius: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem', background: '#f8fafc' }}>
                  <Tag value={getAccountTypeLabel(account.accountType)} severity="info" />
                  <Tag value={account.isActive ? 'Ativa' : 'Inativa'} severity={account.isActive ? 'success' : 'danger'} />
                </div>
                <div style={{ fontFamily: 'monospace', fontSize: '1.25rem', color: '#1e293b', margin: '1rem 0' }}>
                  {account.accountNumber}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: '#64748b', fontWeight: 600 }}>Moeda:</span>
                    <Tag value={account.currency} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: '#64748b', fontWeight: 600 }}>Criada em:</span>
                    <span>{formatDate(account.createdAt)}</span>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
        
        <Dialog 
          visible={showDialog} 
          onHide={() => setShowDialog(false)}
          header="Nova Conta" 
          style={{ width: '500px' }}
          modal
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', padding: '1rem 0' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontWeight: 600, color: '#334155' }}>Tipo de Conta</label>
              <Dropdown 
                value={form.accountType}
                onChange={(e) => setForm({ ...form, accountType: e.value })}
                options={accountTypes}
                optionLabel="label"
                optionValue="value"
                placeholder="Selecione"
                className="w-full"
              />
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontWeight: 600, color: '#334155' }}>Moeda</label>
              <Dropdown 
                value={form.currency}
                onChange={(e) => setForm({ ...form, currency: e.value })}
                options={currencies}
                optionLabel="label"
                optionValue="value"
                placeholder="Selecione"
                className="w-full"
              />
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
              <Button label="Cancelar" severity="secondary" text onClick={() => setShowDialog(false)} />
              <Button 
                label="Criar" 
                onClick={handleCreate}
                loading={creating}
                style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none' }}
              />
            </div>
          </div>
        </Dialog>
      </div>
    </>
  )
}
