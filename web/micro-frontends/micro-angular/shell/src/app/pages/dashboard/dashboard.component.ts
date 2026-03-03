import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-dashboard',
  template: `
    <div class="dashboard-container">
      <div class="welcome-banner">
        <h1>Bem-vindo, {{ authService.getUser()?.fullName }}! 👋</h1>
        <p>Sistema de Micro-Frontends em Angular</p>
      </div>

      <div class="mfe-grid">
        <div class="mfe-card" *ngFor="let mfe of mfes" (click)="router.navigate([mfe.route])">
          <div class="mfe-card-header" [style.background]="mfe.color">
            <i [class]="'pi ' + mfe.icon"></i>
          </div>
          <div class="mfe-card-body">
            <h3>{{ mfe.name }}</h3>
            <p>{{ mfe.description }}</p>
            <div class="mfe-info">
              <span class="tag tag-info">Porta {{ mfe.port }}</span>
              <span class="tag tag-success">Angular MFE</span>
            </div>
          </div>
        </div>
      </div>

      <div class="info-card">
        <h3>🏗️ Arquitetura de Micro-Frontends</h3>
        <div class="info-grid">
          <div class="info-item">
            <i class="pi pi-box"></i>
            <div>
              <strong>Module Federation</strong>
              <p>Carregamento dinâmico de módulos remotos</p>
            </div>
          </div>
          <div class="info-item">
            <i class="pi pi-sitemap"></i>
            <div>
              <strong>Independência</strong>
              <p>Cada MFE pode ser desenvolvido e deployado separadamente</p>
            </div>
          </div>
          <div class="info-item">
            <i class="pi pi-database"></i>
            <div>
              <strong>Estado Compartilhado</strong>
              <p>Services compartilhados entre Shell e MFEs</p>
            </div>
          </div>
          <div class="info-item">
            <i class="pi pi-send"></i>
            <div>
              <strong>Event Bus</strong>
              <p>Comunicação entre micro-frontends via eventos</p>
            </div>
          </div>
        </div>
      </div>

      <div class="mfe-status">
        <h4>Status dos Micro-Frontends:</h4>
        <div class="status-tags">
          <span class="tag tag-success"><i class="pi pi-circle-fill"></i> Shell - Porta 5000</span>
          <span class="tag tag-info"><i class="pi pi-circle-fill"></i> Accounts MFE - Porta 5001</span>
          <span class="tag tag-info"><i class="pi pi-circle-fill"></i> Transactions MFE - Porta 5002</span>
          <span class="tag tag-info"><i class="pi pi-circle-fill"></i> Reports MFE - Porta 5003</span>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container {
      max-width: 1400px;
      margin: 0 auto;
      padding: 2rem;
    }

    .welcome-banner {
      background: var(--gradient-primary);
      color: white;
      padding: 2rem;
      border-radius: 16px;
      margin-bottom: 2rem;
      text-align: center;
    }

    .welcome-banner h1 {
      margin-bottom: 0.5rem;
    }

    .mfe-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 1.5rem;
      margin-bottom: 2rem;
    }

    .mfe-card {
      cursor: pointer;
      transition: transform 0.2s, box-shadow 0.2s;
      border-radius: 12px;
      overflow: hidden;
      background: white;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    .mfe-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 12px 24px rgba(0, 0, 0, 0.15);
    }

    .mfe-card-header {
      padding: 2rem;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
    }

    .mfe-card-header i {
      font-size: 3rem;
    }

    .mfe-card-body {
      padding: 1.5rem;
    }

    .mfe-card-body h3 {
      margin-bottom: 0.5rem;
      color: #1e293b;
    }

    .mfe-card-body p {
      color: #64748b;
      margin-bottom: 1rem;
    }

    .mfe-info {
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
    }

    .tag {
      padding: 0.25rem 0.75rem;
      border-radius: 6px;
      font-size: 0.85rem;
      font-weight: 600;
    }

    .tag-info {
      background: #dbeafe;
      color: #1e40af;
    }

    .tag-success {
      background: #d1fae5;
      color: #065f46;
    }

    .info-card {
      background: white;
      padding: 2rem;
      border-radius: 12px;
      margin-bottom: 2rem;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    .info-card h3 {
      margin-bottom: 1.5rem;
      color: #1e293b;
    }

    .info-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1.5rem;
    }

    .info-item {
      display: flex;
      gap: 1rem;
      align-items: flex-start;
    }

    .info-item i {
      font-size: 2rem;
      color: var(--color-primary);
    }

    .info-item strong {
      display: block;
      margin-bottom: 0.25rem;
      color: #1e293b;
    }

    .info-item p {
      color: #64748b;
      font-size: 0.9rem;
    }

    .mfe-status {
      text-align: center;
    }

    .mfe-status h4 {
      margin-bottom: 1rem;
      color: #475569;
    }

    .status-tags {
      display: flex;
      justify-content: center;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .status-tags .tag i {
      margin-right: 0.5rem;
    }
  `]
})
export class DashboardComponent {
  mfes = [
    {
      name: 'Contas',
      icon: 'pi-wallet',
      color: '#10b981',
      port: 5001,
      route: '/accounts',
      description: 'Gerenciamento de contas bancárias'
    },
    {
      name: 'Transações',
      icon: 'pi-money-bill',
      color: '#3b82f6',
      port: 5002,
      route: '/transactions',
      description: 'Créditos e débitos'
    },
    {
      name: 'Relatórios',
      icon: 'pi-chart-bar',
      color: '#f59e0b',
      port: 5003,
      route: '/reports',
      description: 'Analytics e exportação'
    }
  ];

  constructor(
    public authService: AuthService,
    public router: Router
  ) {}
}
