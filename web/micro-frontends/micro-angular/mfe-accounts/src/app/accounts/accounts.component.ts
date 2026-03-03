import { Component, OnInit } from '@angular/core';
import { MessageService } from 'primeng/api';
import axios from 'axios';

interface Account {
  accountId: number;
  accountNumber: string;
  accountType: string;
  currency: string;
  isActive: boolean;
  createdAt: string;
}

@Component({
  selector: 'app-accounts',
  template: `
    <p-toast></p-toast>
    
    <div style="max-width: 1200px; margin: 0 auto;">
      <div class="mfe-header">
        <div>
          <h1>📦 Contas - Micro-Frontend</h1>
          <p>Módulo independente rodando na porta 5001</p>
        </div>
        <p-button 
          label="Nova Conta" 
          icon="pi pi-plus"
          (onClick)="showDialog = true"
          styleClass="btn-gradient">
        </p-button>
      </div>
      
      <div *ngIf="loading" class="loading">
        <p-progressSpinner></p-progressSpinner>
      </div>
      
      <div *ngIf="!loading && accounts.length === 0" class="empty-state">
        <p-card>
          <i class="pi pi-wallet"></i>
          <h3>Nenhuma conta encontrada</h3>
          <p>Este é o Micro-Frontend de Contas</p>
          <p-button 
            label="Criar Primeira Conta" 
            icon="pi pi-plus"
            (onClick)="showDialog = true"
            styleClass="btn-gradient"
            [style]="{'margin-top': '1rem'}">
          </p-button>
        </p-card>
      </div>
      
      <div *ngIf="!loading && accounts.length > 0" class="accounts-grid">
        <p-card *ngFor="let account of accounts" styleClass="account-card">
          <ng-template pTemplate="header">
            <div class="card-header">
              <p-tag [value]="getAccountTypeLabel(account.accountType)" severity="info"></p-tag>
              <p-tag [value]="account.isActive ? 'Ativa' : 'Inativa'" [severity]="account.isActive ? 'success' : 'danger'"></p-tag>
            </div>
          </ng-template>
          <ng-template pTemplate="title">
            <div class="account-number">{{ account.accountNumber }}</div>
          </ng-template>
          <ng-template pTemplate="content">
            <div class="account-details">
              <div class="detail-item">
                <span class="label">Moeda:</span>
                <p-tag [value]="account.currency"></p-tag>
              </div>
              <div class="detail-item">
                <span class="label">Criada em:</span>
                <span>{{ formatDate(account.createdAt) }}</span>
              </div>
            </div>
          </ng-template>
        </p-card>
      </div>
      
      <p-dialog 
        [(visible)]="showDialog" 
        [modal]="true"
        header="Nova Conta" 
        [style]="{width: '500px'}">
        <div class="create-form">
          <div class="field">
            <label>Tipo de Conta</label>
            <p-dropdown 
              [(ngModel)]="form.accountType"
              [options]="accountTypes"
              optionLabel="label"
              optionValue="value"
              placeholder="Selecione"
              styleClass="w-full">
            </p-dropdown>
          </div>
          
          <div class="field">
            <label>Moeda</label>
            <p-dropdown 
              [(ngModel)]="form.currency"
              [options]="currencies"
              optionLabel="label"
              optionValue="value"
              placeholder="Selecione"
              styleClass="w-full">
            </p-dropdown>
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
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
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

    .accounts-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 1.5rem;
    }

    ::ng-deep .account-card {
      border-radius: 12px;
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      padding: 1rem;
      background: #f8fafc;
    }

    .account-number {
      font-family: monospace;
      font-size: 1.25rem;
      color: #1e293b;
    }

    .account-details {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .detail-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .detail-item .label {
      color: #64748b;
      font-weight: 600;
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

    ::ng-deep .w-full {
      width: 100%;
    }
  `]
})
export class AccountsComponent implements OnInit {
  accounts: Account[] = [];
  loading = false;
  showDialog = false;
  creating = false;

  form = {
    accountType: 'Checking',
    currency: 'BRL'
  };

  accountTypes = [
    { label: 'Conta Corrente', value: 'Checking' },
    { label: 'Conta Poupança', value: 'Savings' }
  ];

  currencies = [
    { label: 'Real (BRL)', value: 'BRL' },
    { label: 'Dólar (USD)', value: 'USD' },
    { label: 'Euro (EUR)', value: 'EUR' },
    { label: 'Libra (GBP)', value: 'GBP' }
  ];

  constructor(private messageService: MessageService) {}

  ngOnInit(): void {
    this.loadAccounts();
  }

  getAccountTypeLabel(type: string): string {
    return type === 'Checking' ? 'Conta Corrente' : 'Conta Poupança';
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('pt-BR');
  }

  async loadAccounts(): Promise<void> {
    this.loading = true;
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
    } finally {
      this.loading = false;
    }
  }

  async handleCreate(): Promise<void> {
    this.creating = true;
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const token = localStorage.getItem('token');

      await axios.post(
        'http://localhost:5001/api/accounts',
        {
          userId: user.userId,
          ...this.form
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      this.messageService.add({
        severity: 'success',
        summary: 'Sucesso',
        detail: 'Conta criada com sucesso!',
        life: 3000
      });

      this.showDialog = false;
      await this.loadAccounts();
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: 'Erro',
        detail: error.response?.data || 'Erro ao criar conta',
        life: 5000
      });
    } finally {
      this.creating = false;
    }
  }
}
