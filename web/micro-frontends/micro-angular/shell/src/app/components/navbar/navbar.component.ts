import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-navbar',
  template: `
    <nav class="navbar">
      <div class="navbar-content">
        <div class="navbar-brand" (click)="router.navigate(['/dashboard'])">
          <i class="pi pi-building"></i>
          <span>Banking MFE - Angular</span>
        </div>

        <div class="navbar-links">
          <button pButton label="Dashboard" icon="pi pi-home" class="p-button-text" (click)="router.navigate(['/dashboard'])"></button>
          <button pButton label="Contas" icon="pi pi-wallet" class="p-button-text" (click)="router.navigate(['/accounts'])"></button>
          <button pButton label="Transações" icon="pi pi-money-bill" class="p-button-text" (click)="router.navigate(['/transactions'])"></button>
          <button pButton label="Relatórios" icon="pi pi-chart-bar" class="p-button-text" (click)="router.navigate(['/reports'])"></button>
        </div>

        <div class="navbar-user">
          <span class="user-name">{{ authService.getUser()?.fullName }}</span>
          <button pButton icon="pi pi-sign-out" class="p-button-rounded p-button-text p-button-danger" (click)="logout()" pTooltip="Sair"></button>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      background: white;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      padding: 1rem 2rem;
      margin-bottom: 2rem;
    }

    .navbar-content {
      max-width: 1400px;
      margin: 0 auto;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .navbar-brand {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      font-size: 1.25rem;
      font-weight: 700;
      color: #1e293b;
      cursor: pointer;
    }

    .navbar-brand i {
      font-size: 1.5rem;
      color: var(--color-primary);
    }

    .navbar-links {
      display: flex;
      gap: 0.5rem;
    }

    .navbar-user {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .user-name {
      font-weight: 600;
      color: #475569;
    }
  `]
})
export class NavbarComponent {
  constructor(
    public authService: AuthService,
    public router: Router
  ) {}

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
