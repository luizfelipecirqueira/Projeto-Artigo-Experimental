import { useState, useEffect, useRef, useMemo } from 'react'
import axios from 'axios'
import { Card } from 'primereact/card'
import { Button } from 'primereact/button'
import { Dropdown } from 'primereact/dropdown'
import { Calendar } from 'primereact/calendar'
import { DataTable } from 'primereact/datatable'
import { Column } from 'primereact/column'
import { Tag } from 'primereact/tag'
import { Toast } from 'primereact/toast'

import 'primereact/resources/themes/lara-light-blue/theme.css'
import 'primereact/resources/primereact.min.css'
import 'primeicons/primeicons.css'
import 'primeflex/primeflex.css'

export default function ReportsModule() {
  const toast = useRef<Toast>(null)
  const [transactions, setTransactions] = useState<any[]>([])
  const [accounts, setAccounts] = useState<any[]>([])
  const [filters, setFilters] = useState({
    accountId: null as number | null,
    transactionType: null as string | null,
    startDate: null as Date | null,
    endDate: null as Date | null
  })

  const transactionTypes = [
    { label: 'Todos', value: null },
    { label: 'Crédito', value: 'Credit' },
    { label: 'Débito', value: 'Debit' }
  ]

  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      if (filters.accountId && t.accountId !== filters.accountId) return false
      if (filters.transactionType && t.transactionType !== filters.transactionType) return false
      if (filters.startDate && new Date(t.createdAt) < filters.startDate) return false
      if (filters.endDate && new Date(t.createdAt) > filters.endDate) return false
      return true
    })
  }, [transactions, filters])

  const stats = useMemo(() => {
    const totalCredit = filteredTransactions
      .filter(t => t.transactionType === 'Credit')
      .reduce((sum, t) => sum + t.amount, 0)
    
    const totalDebit = filteredTransactions
      .filter(t => t.transactionType === 'Debit')
      .reduce((sum, t) => sum + t.amount, 0)
    
    return {
      totalCredit,
      totalDebit,
      balance: totalCredit - totalDebit,
      count: filteredTransactions.length
    }
  }, [filteredTransactions])

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString('pt-BR')
  }

  const loadData = async () => {
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}')
      const token = localStorage.getItem('token')
      
      const [accountsRes, transactionsRes] = await Promise.all([
        axios.get(`http://localhost:5001/api/accounts/user/${user.userId}`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`http://localhost:5002/api/transactions/user/${user.userId}`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ])
      
      setAccounts(accountsRes.data)
      setTransactions(transactionsRes.data.sort((a: any, b: any) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ))
    } catch (error) {
      console.error('Error loading data:', error)
    }
  }

  const applyFilters = () => {
    toast.current?.show({
      severity: 'info',
      summary: 'Filtros Aplicados',
      detail: `${filteredTransactions.length} transações encontradas`,
      life: 3000
    })
  }

  const clearFilters = () => {
    setFilters({
      accountId: null,
      transactionType: null,
      startDate: null,
      endDate: null
    })
  }

  const exportToCSV = () => {
    const headers = ['Data', 'Conta', 'Tipo', 'Valor']
    const rows = filteredTransactions.map(t => [
      formatDate(t.createdAt),
      t.accountNumber,
      t.transactionType === 'Credit' ? 'Crédito' : 'Débito',
      t.amount.toFixed(2)
    ])
    
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n')
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `relatorio_transacoes_${new Date().getTime()}.csv`
    link.click()
    
    toast.current?.show({
      severity: 'success',
      summary: 'Exportado',
      detail: 'Relatório exportado com sucesso!',
      life: 3000
    })
  }

  useEffect(() => {
    loadData()
  }, [])

  return (
    <>
      <Toast ref={toast} />
      
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '2rem',
          padding: '1.5rem',
          background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
          borderRadius: '16px',
          color: 'white'
        }}>
          <div>
            <h1 style={{ marginBottom: '0.5rem' }}>📊 Relatórios - Micro-Frontend</h1>
            <p style={{ opacity: 0.9 }}>Módulo independente rodando na porta 4003</p>
          </div>
          <Button 
            label="Exportar CSV" 
            icon="pi pi-download"
            onClick={exportToCSV}
            disabled={filteredTransactions.length === 0}
            severity="secondary"
          />
        </div>
        
        <Card style={{ marginBottom: '2rem' }}>
          <h3>Filtros</h3>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '1.5rem',
            marginTop: '1.5rem',
            marginBottom: '1.5rem'
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontWeight: 600, color: '#334155' }}>Conta</label>
              <Dropdown 
                value={filters.accountId}
                onChange={(e) => setFilters({ ...filters, accountId: e.value })}
                options={[{ accountId: null, accountNumber: 'Todas' }, ...accounts]}
                optionLabel="accountNumber"
                optionValue="accountId"
                placeholder="Selecione"
                className="w-full"
              />
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontWeight: 600, color: '#334155' }}>Tipo</label>
              <Dropdown 
                value={filters.transactionType}
                onChange={(e) => setFilters({ ...filters, transactionType: e.value })}
                options={transactionTypes}
                optionLabel="label"
                optionValue="value"
                placeholder="Selecione"
                className="w-full"
              />
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontWeight: 600, color: '#334155' }}>Data Início</label>
              <Calendar 
                value={filters.startDate}
                onChange={(e) => setFilters({ ...filters, startDate: e.value as Date })}
                dateFormat="dd/mm/yy"
                placeholder="Selecione"
                className="w-full"
              />
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontWeight: 600, color: '#334155' }}>Data Fim</label>
              <Calendar 
                value={filters.endDate}
                onChange={(e) => setFilters({ ...filters, endDate: e.value as Date })}
                dateFormat="dd/mm/yy"
                placeholder="Selecione"
                className="w-full"
              />
            </div>
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
            <Button label="Limpar Filtros" severity="secondary" text onClick={clearFilters} />
            <Button 
              label="Aplicar Filtros" 
              onClick={applyFilters}
              style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none' }}
            />
          </div>
        </Card>
        
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '1.5rem',
          marginBottom: '2rem'
        }}>
          <Card style={{ borderLeft: '4px solid #16a34a' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <i className="pi pi-arrow-down" style={{ fontSize: '2.5rem', color: '#94a3b8' }}></i>
              <div>
                <div style={{ fontSize: '0.9rem', color: '#64748b', marginBottom: '0.25rem' }}>Total Créditos</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#1e293b' }}>{formatCurrency(stats.totalCredit)}</div>
              </div>
            </div>
          </Card>
          
          <Card style={{ borderLeft: '4px solid #dc2626' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <i className="pi pi-arrow-up" style={{ fontSize: '2.5rem', color: '#94a3b8' }}></i>
              <div>
                <div style={{ fontSize: '0.9rem', color: '#64748b', marginBottom: '0.25rem' }}>Total Débitos</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#1e293b' }}>{formatCurrency(stats.totalDebit)}</div>
              </div>
            </div>
          </Card>
          
          <Card style={{ borderLeft: '4px solid #3b82f6' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <i className="pi pi-wallet" style={{ fontSize: '2.5rem', color: '#94a3b8' }}></i>
              <div>
                <div style={{ fontSize: '0.9rem', color: '#64748b', marginBottom: '0.25rem' }}>Saldo Líquido</div>
                <div style={{
                  fontSize: '1.5rem',
                  fontWeight: 700,
                  color: stats.balance >= 0 ? '#16a34a' : '#dc2626'
                }}>
                  {formatCurrency(stats.balance)}
                </div>
              </div>
            </div>
          </Card>
          
          <Card style={{ borderLeft: '4px solid #8b5cf6' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <i className="pi pi-list" style={{ fontSize: '2.5rem', color: '#94a3b8' }}></i>
              <div>
                <div style={{ fontSize: '0.9rem', color: '#64748b', marginBottom: '0.25rem' }}>Total Transações</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#1e293b' }}>{stats.count}</div>
              </div>
            </div>
          </Card>
        </div>
        
        <Card style={{ borderRadius: '12px' }}>
          <h3 style={{ marginBottom: '1rem' }}>Transações</h3>
          <DataTable 
            value={filteredTransactions}
            paginator 
            rows={10}
            rowsPerPageOptions={[5, 10, 20, 50]}
            stripedRows
            emptyMessage={
              <div style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>
                <i className="pi pi-info-circle" style={{ fontSize: '2rem', marginBottom: '0.5rem', display: 'block' }}></i>
                Nenhuma transação encontrada
              </div>
            }
          >
            <Column 
              field="createdAt" 
              header="Data" 
              sortable
              body={(rowData) => formatDate(rowData.createdAt)}
            />
            <Column 
              field="accountNumber" 
              header="Conta" 
              sortable
              body={(rowData) => (
                <code style={{
                  background: '#f1f5f9',
                  padding: '0.25rem 0.5rem',
                  borderRadius: '4px',
                  fontFamily: 'monospace',
                  fontSize: '0.9rem'
                }}>
                  {rowData.accountNumber}
                </code>
              )}
            />
            <Column 
              field="transactionType" 
              header="Tipo" 
              sortable
              body={(rowData) => (
                <Tag 
                  value={rowData.transactionType === 'Credit' ? 'Crédito' : 'Débito'}
                  severity={rowData.transactionType === 'Credit' ? 'success' : 'danger'}
                />
              )}
            />
            <Column 
              field="amount" 
              header="Valor" 
              sortable
              body={(rowData) => (
                <span style={{
                  color: rowData.transactionType === 'Credit' ? '#16a34a' : '#dc2626',
                  fontWeight: 600
                }}>
                  {rowData.transactionType === 'Credit' ? '+' : '-'} {formatCurrency(rowData.amount)}
                </span>
              )}
            />
          </DataTable>
        </Card>
      </div>
    </>
  )
}
