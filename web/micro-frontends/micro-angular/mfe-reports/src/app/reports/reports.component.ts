import { Component, OnInit } from '@angular/core';
import axios from 'axios';

interface Transaction {
  transactionId: number;
  accountId: number;
  accountNumber: string;
  transactionType: 'Credit' | 'Debit';
  amount: number;
  createdAt: string;
}

interface Account {
  accountId: number;
  accountNumber: string;
}

interface Stats {
  total: number;
  credits: number;
  debits: number;
  balance: number;
}

@Component({
  selector: 'app-reports',
  template: `
    <div style="max-width: 1200px; margin: 0 auto;">
      <div class="mfe-header">
        <div>
          <h1>📊 Relatórios - Micro-Frontend</h1>
          <p>Módulo independente rodando na porta 5003</p>
        </div>
      </div>
      
      <p-card class="filters-card">
        <ng-template pTemplate="header">
          <div class="filters-header">
            <h3>Filtros</h3>
            <p-button 
              label="Buscar" 
              icon="pi pi-search"
              (onClick)="handleSearch()"
              [loading]="loading"
              styleClass="btn-gradient">
            </p-button>
          </div>
        </ng-template>
        
        <div class="filters-grid">
          <div class="field">
            <label>Conta</label>
            <p-dropdown 
              [(ngModel)]="filters.accountId"
              [options]="accounts"
              optionLabel="accountNumber"
              optionValue="accountId"
              placeholder="Todas"
              [showClear]="true"
              styleClass="w-full">
            </p-dropdown>
          </div>
          
          <div class="field">
            <label>Tipo</label>
            <p-dropdown 
              [(ngModel)]="filters.transactionType"
              [options]="transactionTypes"
              optionLabel="label"
              optionValue="value"
              placeholder="Todos"
              [showClear]="true"
              styleClass="w-full">
            </p-dropdown>
          </div>
          
          <div class="field">
            <label>Data Inicial</label>
            <p-calendar 
              [(ngModel)]="filters.startDate"
              [showIcon]="true"
              dateFormat="dd/mm/yy"
              placeholder="Selecione"
              styleClass="w-full">
            </p-calendar>
          </div>
          
          <div class="field">
            <label>Data Final</label>
            <p-calendar 
              [(ngModel)]="filters.endDate"
              [showIcon]="true"
              dateFormat="dd/mm/yy"
              placeholder="Selecione"
              styleClass="w-full">
            </p-calendar>
          </div>
        </div>
      </p-card>
      
      <div class="stats-grid">
        <p-card styleClass="stat-card">
          <div class="stat-content">
            <div class="stat-icon total">
              <i class="pi pi-chart-line"></i>
            </div>
            <div>
              <div class="stat-label">Total de Transações</div>
              <div class="stat-value">{{ stats.total }}</div>
            </div>
          </div>
        </p-card>
        
        <p-card styleClass="stat-card">
          <div class="stat-content">
            <div class="stat-icon credits">
              <i class="pi pi-arrow-down"></i>
            </div>
            <div>
              <div class="stat-label">Créditos</div>
              <div class="stat-value credit">{{ formatCurrency(stats.credits) }}</div>
            </div>
          </div>
        </p-card>
        
        <p-card styleClass="stat-card">
          <div class="stat-content">
            <div class="stat-icon debits">
              <i class="pi pi-arrow-up"></i>
            </div>
            <div>
              <div class="stat-label">Débitos</div>
              <div class="stat-value debit">{{ formatCurrency(stats.debits) }}</div>
            </div>
          </div>
        </p-card>
        
        <p-card styleClass="stat-card">
          <div class="stat-content">
            <div class="stat-icon balance">
              <i class="pi pi-wallet"></i>
            </div>
            <div>
              <div class="stat-label">Balanço</div>
              <div class="stat-value" [ngClass]="stats.balance >= 0 ? 'credit' : 'debit'">
                {{ formatCurrency(stats.balance) }}
              </div>
            </div>
          </div>
        </p-card>
      </div>
      
      <p-card>
        <ng-template pTemplate="header">
          <div class="table-header">
            <h3>Transações ({{ filteredTransactions.length }})</h3>
            <p-button 
              label="Exportar CSV" 
              icon="pi pi-download"
              severity="secondary"
              [outlined]="true"
              (onClick)="exportCSV()">
            </p-button>
          </div>
        </ng-template>
        
        <p-table 
          [value]="filteredTransactions"
          [paginator]="true"
          [rows]="10"
          [loading]="loading"
          [rowsPerPageOptions]="[5, 10, 20]"
          styleClass="p-datatable-sm">
          <ng-template pTemplate="header">
            <tr>
              <th>ID</th>
              <th>Conta</th>
              <th>Tipo</th>
              <th>Valor</th>
              <th>Data</th>
            </tr>
          </ng-template>
          <ng-template pTemplate="body" let-transaction>
            <tr>
              <td>{{ transaction.transactionId }}</td>
              <td><span class="account-number">{{ transaction.accountNumber }}</span></td>
              <td>
                <p-tag 
                  [value]="transaction.transactionType === 'Credit' ? 'Crédito' : 'Débito'"
                  [severity]="transaction.transactionType === 'Credit' ? 'success' : 'danger'">
                </p-tag>
              </td>
              <td>
                <span [ngClass]="transaction.transactionType === 'Credit' ? 'amount-credit' : 'amount-debit'">
                  {{ transaction.transactionType === 'Credit' ? '+' : '-' }}
                  {{ formatCurrency(transaction.amount) }}
                </span>
              </td>
              <td>{{ formatDate(transaction.createdAt) }}</td>
            </tr>
          </ng-template>
          <ng-template pTemplate="emptymessage">
            <tr>
              <td colspan="5" class="empty-message">
                Nenhuma transação encontrada
              </td>
            </tr>
          </ng-template>
        </p-table>
      </p-card>
    </div>
  `,
  styles: [`
    .mfe-header {
      margin-bottom: 2rem;
      padding: 1.5rem;
      background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
      border-radius: 16px;
      color: white;
    }

    .mfe-header h1 {
      margin-bottom: 0.5rem;
    }

    .mfe-header p {
      opacity: 0.9;
    }

    ::ng-deep .btn-gradient {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
      border: none !important;
    }

    ::ng-deep .filters-card {
      margin-bottom: 2rem;
    }

    .filters-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1rem;
      background: #f8fafc;
    }

    .filters-header h3 {
      margin: 0;
    }

    .filters-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1.5rem;
      padding: 1.5rem;
    }

    .field {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .field label {
      font-weight: 600;
      color: #334155;
    }

    ::ng-deep .w-full {
      width: 100%;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1.5rem;
      margin-bottom: 2rem;
    }

    ::ng-deep .stat-card {
      border-radius: 12px;
    }

    .stat-content {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .stat-icon {
      width: 56px;
      height: 56px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.75rem;
    }

    .stat-icon.total {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
    }

    .stat-icon.credits {
      background: #dcfce7;
      color: #16a34a;
    }

    .stat-icon.debits {
      background: #fee2e2;
      color: #dc2626;
    }

    .stat-icon.balance {
      background: #dbeafe;
      color: #2563eb;
    }

    .stat-label {
      font-size: 0.875rem;
      color: #64748b;
      margin-bottom: 0.25rem;
    }

    .stat-value {
      font-size: 1.5rem;
      font-weight: 700;
      color: #1e293b;
    }

    .stat-value.credit {
      color: #16a34a;
    }

    .stat-value.debit {
      color: #dc2626;
    }

    .table-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1rem;
      background: #f8fafc;
    }

    .table-header h3 {
      margin: 0;
    }

    .account-number {
      font-family: monospace;
      background: #f1f5f9;
      padding: 0.25rem 0.5rem;
      border-radius: 4px;
      font-size: 0.9rem;
    }

    .amount-credit {
      color: #16a34a;
      font-weight: 600;
    }

    .amount-debit {
      color: #dc2626;
      font-weight: 600;
    }

    .empty-message {
      text-align: center;
      padding: 3rem;
      color: #94a3b8;
    }
  `]
})
export class ReportsComponent implements OnInit {
  transactions: Transaction[] = [];
  filteredTransactions: Transaction[] = [];
  accounts: Account[] = [];
  loading = false;

  filters = {
    accountId: null as number | null,
    transactionType: null as 'Credit' | 'Debit' | null,
    startDate: null as Date | null,
    endDate: null as Date | null
  };

  transactionTypes = [
    { label: 'Crédito', value: 'Credit' },
    { label: 'Débito', value: 'Debit' }
  ];

  stats: Stats = {
    total: 0,
    credits: 0,
    debits: 0,
    balance: 0
  };

  ngOnInit(): void {
    this.loadAccounts();
    this.loadTransactions();
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleString('pt-BR');
  }

  async loadAccounts(): Promise<void> {
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const token = localStorage.getItem('token');

      const { data } = await axios.get(
        `http://localhost:5001/api/accounts/user/${user.userId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      this.accounts = data;
    } catch (error) {
      console.error('Error loading accounts:', error);
    }
  }

  async loadTransactions(): Promise<void> {
    this.loading = true;
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const token = localStorage.getItem('token');

      const { data } = await axios.get(
        `http://localhost:5002/api/transactions/user/${user.userId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      this.transactions = data;
      this.filteredTransactions = data;
      this.calculateStats();
    } catch (error) {
      console.error('Error loading transactions:', error);
    } finally {
      this.loading = false;
    }
  }

  handleSearch(): void {
    let filtered = [...this.transactions];

    if (this.filters.accountId) {
      filtered = filtered.filter(t => t.accountId === this.filters.accountId);
    }

    if (this.filters.transactionType) {
      filtered = filtered.filter(t => t.transactionType === this.filters.transactionType);
    }

    if (this.filters.startDate) {
      const start = this.filters.startDate.getTime();
      filtered = filtered.filter(t => new Date(t.createdAt).getTime() >= start);
    }

    if (this.filters.endDate) {
      const end = this.filters.endDate.getTime();
      filtered = filtered.filter(t => new Date(t.createdAt).getTime() <= end);
    }

    this.filteredTransactions = filtered;
    this.calculateStats();
  }

  calculateStats(): void {
    this.stats.total = this.filteredTransactions.length;
    this.stats.credits = this.filteredTransactions
      .filter(t => t.transactionType === 'Credit')
      .reduce((sum, t) => sum + t.amount, 0);
    this.stats.debits = this.filteredTransactions
      .filter(t => t.transactionType === 'Debit')
      .reduce((sum, t) => sum + t.amount, 0);
    this.stats.balance = this.stats.credits - this.stats.debits;
  }

  exportCSV(): void {
    const headers = ['ID', 'Conta', 'Tipo', 'Valor', 'Data'];
    const rows = this.filteredTransactions.map(t => [
      t.transactionId,
      t.accountNumber,
      t.transactionType === 'Credit' ? 'Crédito' : 'Débito',
      t.amount.toFixed(2),
      new Date(t.createdAt).toLocaleString('pt-BR')
    ]);

    const csv = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `relatorio-${new Date().getTime()}.csv`;
    link.click();
  }
}
