import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-login',
  template: `
    <div class="login-container">
      <div class="login-card">
        <div class="login-header">
          <i class="pi pi-building"></i>
          <h1>Banking System</h1>
          <p>Micro-Frontends Angular</p>
        </div>

        <form (ngSubmit)="handleSubmit()" class="login-form">
          <div class="field">
            <label for="email">E-mail</label>
            <input pInputText id="email" type="email" [(ngModel)]="email" name="email" placeholder="seu@email.com" class="w-full" required />
          </div>

          <div class="field">
            <label for="password">Senha</label>
            <p-password [(ngModel)]="password" name="password" placeholder="Sua senha" [toggleMask]="true" [feedback]="false" styleClass="w-full" inputStyleClass="w-full" required></p-password>
          </div>

          <button pButton type="submit" label="Entrar" icon="pi pi-sign-in" class="w-full btn-gradient" [loading]="loading"></button>

          <div class="text-center mt-3">
            <span class="text-secondary">Não tem conta? </span>
            <button pButton label="Registre-se" class="p-button-link" (click)="router.navigate(['/register'])" type="button"></button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .login-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--gradient-primary);
      padding: 2rem;
    }

    .login-card {
      width: 100%;
      max-width: 450px;
      background: white;
      padding: 2rem;
      border-radius: 16px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    }

    .login-header {
      text-align: center;
      margin-bottom: 2rem;
    }

    .login-header i {
      font-size: 4rem;
      color: var(--color-primary);
      margin-bottom: 1rem;
      display: block;
    }

    .login-header h1 {
      margin-bottom: 0.5rem;
      color: #1e293b;
    }

    .login-header p {
      color: #64748b;
    }

    .login-form {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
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

    .text-center {
      text-align: center;
    }

    .mt-3 {
      margin-top: 1rem;
    }

    .text-secondary {
      color: #64748b;
    }
  `]
})
export class LoginComponent {
  email = '';
  password = '';
  loading = false;

  constructor(
    private authService: AuthService,
    public router: Router,
    private messageService: MessageService
  ) {}

  async handleSubmit(): Promise<void> {
    this.loading = true;

    try {
      await this.authService.login(this.email, this.password);
      this.router.navigate(['/dashboard']);
    } catch (error: any) {
      this.messageService.add({
        severity: 'error',
        summary: 'Erro',
        detail: error.response?.data || 'Credenciais inválidas',
        life: 5000
      });
    } finally {
      this.loading = false;
    }
  }
}
