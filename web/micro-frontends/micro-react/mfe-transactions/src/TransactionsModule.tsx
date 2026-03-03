import { useState, useEffect, useRef } from 'react'
import axios from 'axios'
import { Card } from 'primereact/card'
import { Button } from 'primereact/button'
import { Dialog } from 'primereact/dialog'
import { Dropdown } from 'primereact/dropdown'
import { InputNumber } from 'primereact/inputnumber'
import { ProgressSpinner } from 'primereact/progressspinner'
import { Toast } from 'primereact/toast'

import 'primereact/resources/themes/lara-light-blue/theme.css'
import 'primereact/resources/primereact.min.css'
import 'primeicons/primeicons.css'
import 'primeflex/primeflex.css'

export default function TransactionsModule() {
  const toast = useRef<Toast>(null)
  const [transactions, setTransactions] = useState<any[]>([])
  const [accounts, setAccounts] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [loadingAccounts, setLoadingAccounts] = useState(false)
  const [showDialog, setShowDialog] = useState(false)
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState({
    accountId: null as number | null,
    transactionType: 'Credit' as 'Credit' | 'Debit',
    amount: 0
  })

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString('pt-BR')
  }

  const loadAccounts = async () => {
    setLoadingAccounts(true)
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}')
      const token = localStorage.getItem('token')
      
      const { data } = await axios.get(
        `http://localhost:5001/api/accounts/user/${user.userId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      )
      
      setAccounts(data.filter((acc: any) => acc.isActive))
    } catch (error) {
      console.error('Error loading accounts:', error)
    } finally {
      setLoadingAccounts(false)
    }
  }

  const loadTransactions = async () => {
    setLoading(true)
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}')
      const token = localStorage.getItem('token')
      
      const { data } = await axios.get(
        `http://localhost:5002/api/transactions/user/${user.userId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      )
      
      setTransactions(data.sort((a: any, b: any) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ))
    } catch (error) {
      console.error('Error loading transactions:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = async () => {
    if (!form.accountId || form.amount <= 0) {
      toast.current?.show({
        severity: 'warn',
        summary: 'Atenção',
        detail: 'Preencha todos os campos corretamente',
        life: 3000
      })
      return
    }
    
    setCreating(true)
    try {
      const token = localStorage.getItem('token')
      
      await axios.post(
        'http://localhost:5002/api/transactions',
        form,
        { headers: { Authorization: `Bearer ${token}` } }
      )
      
      toast.current?.show({
        severity: 'success',
        summary: 'Sucesso',
        detail: 'Transação criada com sucesso!',
        life: 3000
      })
      
      setShowDialog(false)
      setForm({ accountId: null, transactionType: 'Credit', amount: 0 })
      await loadTransactions()
    } catch (error: any) {
      toast.current?.show({
        severity: 'error',
        summary: 'Erro',
        detail: error.response?.data || 'Erro ao criar transação',
        life: 5000
      })
    } finally {
      setCreating(false)
    }
  }

  useEffect(() => {
    loadAccounts()
    loadTransactions()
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
          background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
          borderRadius: '16px',
          color: 'white'
        }}>
          <div>
            <h1 style={{ marginBottom: '0.5rem' }}>💸 Transações - Micro-Frontend</h1>
            <p style={{ opacity: 0.9 }}>Módulo independente rodando na porta 4002</p>
          </div>
          <Button 
            label="Nova Transação" 
            icon="pi pi-plus"
            onClick={() => setShowDialog(true)}
            style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none' }}
          />
        </div>
        
        {loading ? (
          <div className="flex align-items-center justify-content-center" style={{ padding: '4rem' }}>
            <ProgressSpinner />
          </div>
        ) : transactions.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
            <Card>
              <i className="pi pi-money-bill" style={{ fontSize: '5rem', color: '#cbd5e1', marginBottom: '1rem', display: 'block' }}></i>
              <h3>Nenhuma transação encontrada</h3>
              <p>Este é o Micro-Frontend de Transações</p>
              <Button 
                label="Criar Primeira Transação" 
                icon="pi pi-plus"
                onClick={() => setShowDialog(true)}
                style={{ marginTop: '1rem', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none' }}
              />
            </Card>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {transactions.map((transaction) => (
              <Card key={transaction.transactionId} style={{ borderRadius: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                  <div style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.5rem',
                    background: transaction.transactionType === 'Credit' ? '#dcfce7' : '#fee2e2',
                    color: transaction.transactionType === 'Credit' ? '#16a34a' : '#dc2626'
                  }}>
                    <i className={transaction.transactionType === 'Credit' ? 'pi pi-arrow-down' : 'pi pi-arrow-up'}></i>
                  </div>
                  
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: '1.1rem', color: '#1e293b' }}>
                      {transaction.transactionType === 'Credit' ? 'Crédito' : 'Débito'}
                    </div>
                    <div style={{ fontSize: '0.9rem', color: '#64748b', fontFamily: 'monospace' }}>
                      Conta: {transaction.accountNumber}
                    </div>
                    <div style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
                      {formatDate(transaction.createdAt)}
                    </div>
                  </div>
                  
                  <div style={{
                    fontSize: '1.5rem',
                    fontWeight: 700,
                    color: transaction.transactionType === 'Credit' ? '#16a34a' : '#dc2626'
                  }}>
                    {transaction.transactionType === 'Credit' ? '+' : '-'} {formatCurrency(transaction.amount)}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
        
        <Dialog 
          visible={showDialog} 
          onHide={() => setShowDialog(false)}
          header="Nova Transação" 
          style={{ width: '500px' }}
          modal
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', padding: '1rem 0' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontWeight: 600, color: '#334155' }}>Conta</label>
              <Dropdown 
                value={form.accountId}
                onChange={(e) => setForm({ ...form, accountId: e.value })}
                options={accounts}
                optionLabel="accountNumber"
                optionValue="accountId"
                placeholder="Selecione uma conta"
                className="w-full"
                loading={loadingAccounts}
              />
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontWeight: 600, color: '#334155' }}>Tipo de Transação</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <Button 
                  label="Crédito"
                  severity={form.transactionType === 'Credit' ? 'success' : 'secondary'}
                  outlined={form.transactionType !== 'Credit'}
                  onClick={() => setForm({ ...form, transactionType: 'Credit' })}
                  className="w-full"
                />
                <Button 
                  label="Débito"
                  severity={form.transactionType === 'Debit' ? 'danger' : 'secondary'}
                  outlined={form.transactionType !== 'Debit'}
                  onClick={() => setForm({ ...form, transactionType: 'Debit' })}
                  className="w-full"
                />
              </div>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontWeight: 600, color: '#334155' }}>Valor</label>
              <InputNumber 
                value={form.amount}
                onValueChange={(e) => setForm({ ...form, amount: e.value || 0 })}
                mode="currency" 
                currency="BRL" 
                locale="pt-BR"
                className="w-full"
                min={0.01}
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
