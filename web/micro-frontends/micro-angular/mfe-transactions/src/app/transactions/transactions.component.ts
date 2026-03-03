import { Component, OnInit } from '@angular/core';
import { MessageService } from 'primeng/api';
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
  isActive: boolean;
}

@Component({
  selector: 'app-transactions',
  template: `
    <p-toast></p-toast>
    
    <div style="max-width: 1200px; margin: 0 auto;">
      <div class="mfe-header">
        <div>
          <h1>💸 Transações - Micro-Frontend</h1>
          <p>Módulo independente rodando na porta 5002</p>
        </div>
        <p-button 
          label="Nova Transação" 
          icon="pi pi-plus"
          (onClick)="showDialog = true"
          styleClass="btn-gradient">
        </p-button>
      </div>
      
      <div *ngIf="loading" class="loading">
        <p-progressSpinner></p-progressSpinner>
      </div>
      
      <div *ngIf="!loading && transactions.length === 0" class="empty-state">
        <p-card>
          <i class="pi pi-money-bill"></i>
          <h3>Nenhuma transação encontrada</h3>
          <p>Este é o Micro-Frontend de Transações</p>
          <p-button 
            label="Criar Primeira Transação" 
            icon="pi pi-plus"
            (onClick)="showDialog = true"
            styleClass="btn-gradient"
            [style]="{'margin-top': '1rem'}">
          </p-button>
        </p-card>
      </div>
      
      <div *ngIf="!loading && transactions.length > 0" class="transactions-list">
        <p-card *ngFor="let transaction of transactions" styleClass="transaction-card">
          <div class="transaction-row">
            <div class="transaction-icon" [ngClass]="transaction.transactionType.toLowerCase()">
              <i [class]="transaction.transactionType === 'Credit' ? 'pi pi-arrow-down' : 'pi pi-arrow-up'"></i>
            </div>
            
            <div class="transaction-details">
              <div class="transaction-type">
                {{ transaction.transactionType === 'Credit' ? 'Crédito' : 'Débito' }}
              </div>
              <div class="transaction-account">Conta: {{ transaction.accountNumber }}</div>
              <div class="transaction-date">{{ formatDate(transaction.createdAt) }}</div>
            </div>
            
            <div class="transaction-amount" [ngClass]="transaction.transactionType.toLowerCase()">
              {{ transaction.transactionType === 'Credit' ? '+' : '-' }} 
              {{ formatCurrency(transaction.amount) }}
            </div>
          </div>
        </p-card>
      </div>
      
      <p-dialog 
        [(visible)]="showDialog" 
        [modal]="true"
        header="Nova Transação" 
        [style]="{width: '500px'}">
        <div class="create-form">
          <div class="field">
            <label>Conta</label>
            <p-dropdown 
              [(ngModel)]="form.accountId"
              [options]="accounts"
              optionLabel="accountNumber"
              optionValue="accountId"
              placeholder="Selecione uma conta"
              styleClass="w-full"
              [loading]="loadingAccounts">
            </p-dropdown>
          </div>
          
          <div class="field">
            <label>Tipo de Transação</label>
            <div class="transaction-type-selector">
              <p-button 
                label="Crédito"
                [severity]="form.transactionType === 'Credit' ? 'success' : 'secondary'"
                [outlined]="form.transactionType !== 'Credit'"
                (onClick)="form.transactionType = 'Credit'"
                styleClass="w-full">
              </p-button>
              <p-button 
                label="Débito"
                [severity]="form.transactionType === 'Debit' ? 'danger' : 'secondary'"
                [outlined]="form.transactionType !== 'Debit'"
                (onClick)="form.transactionType = 'Debit'"
                styleClass="w-full">
              </p-button>
            </div>
          </div>
          
          <div class="field">
            <label>Valor</label>
            <p-inputNumber 
              [(ngModel)]="form.amount"
              mode="currency" 
              currency="BRL" 
              locale="pt-BR"
              [min]="0.01"
              styleClass="w-full">
            </p-inputNumber>
          </div>
        </div>
        
        <ng-template pTemplate="footer">
          <p-button 
            label="Cancelar" 
            severity="secondary" 
            [text]="true"
            (onClick)="showDialog = false">
          </p-button>
          <p-button 
            label="Criar"
            (onClick)="handleCreate()"
            [loading]="creating"
            styleClass="btn-gradient">
          </p-button>
        </ng-template>
      </p-dialog>
    </div>
  `,
  styles: [`
    .mfe-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
      padding: 1.5rem;
      background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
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

    .loading {
      display: flex;
      justify-content: center;
      padding: 4rem;
    }

    .empty-state {
      text-align: center;
      padding: 4rem 2rem;
    }

    .empty-state i {
      font-size: 5rem;
      color: #cbd5e1;
      margin-bottom: 1rem;
      display: block;
    }

    .transactions-list {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    ::ng-deep .transaction-card {
      border-radius: 12px;
    }

    .transaction-row {
      display: flex;
      align-items: center;
      gap: 1.5rem;
    }

    .transaction-icon {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.5rem;
    }

    .transaction-icon.credit {
      background: #dcfce7;
      color: #16a34a;
    }

    .transaction-icon.debit {
      background: #fee2e2;
      color: #dc2626;
    }

    .transaction-details {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }

    .transaction-type {
      font-weight: 600;
      font-size: 1.1rem;
      color: #1e293b;
    }

    .transaction-account {
      font-size: 0.9rem;
      color: #64748b;
      font-family: monospace;
    }

    .transaction-date {
      font-size: 0.85rem;
      color: #94a3b8;
    }

    .transaction-amount {
      font-size: 1.5rem;
      font-weight: 700;
    }

    .transaction-amount.credit {
      color: #16a34a;
    }

    .transaction-amount.debit {
      color: #dc2626;
    }

    .create-form {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
      padding: 1rem 0;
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

    .transaction-type-selector {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.75rem;
    }

    ::ng-deep .w-full {
      width: 100%;
    }
  `]
})
export class TransactionsComponent implements OnInit {
  transactions: Transaction[] = [];
  accounts: Account[] = [];
  loading = false;
  loadingAccounts = false;
  showDialog = false;
  creating = false;

  form = {
    accountId: null as number | null,
    transactionType: 'Credit' as 'Credit' | 'Debit',
    amount: 0
  };

  constructor(private messageService: MessageService) {}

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
    this.loadingAccounts = true;
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const token = localStorage.getItem('token');

      const { data } = await axios.get(
        `http://localhost:5001/api/accounts/user/${user.userId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      this.accounts = data.filter((acc: Account) => acc.isActive);
    } catch (error) {
      console.error('Error loading accounts:', error);
    } finally {
      this.loadingAccounts = false;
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

      this.transactions = data.sort((a: Transaction, b: Transaction) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    } catch (error) {
      console.error('Error loading transactions:', error);
    } finally {
      this.loading = false;
    }
  }

  async handleCreate(): Promise<void> {
    if (!this.form.accountId || this.form.amount <= 0) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Atenção',
        detail: 'Preencha todos os campos corretamente',
        life: 3000
      });
      return;
    }

    this.creating = true;
    try {
      const token = localStorage.getItem('token');

      await axios.post(
        'http://localhost:5002/api/transactions',
        this.form,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      this.messageService.add({
        severity: 'success',
        summary: 'Sucesso',
        detail: 'Transação criada com sucesso!',
        life: 3000
      });

      this.showDialog = false;
      this.form = { accountId: null, transactionType: 'Credit', amount: 0 };
      await this.loadTransactions();
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: 'Erro',
        detail: error.response?.data || 'Erro ao criar transação',
        life: 5000
      });
    } finally {
      this.creating = false;
    }
  }
}
