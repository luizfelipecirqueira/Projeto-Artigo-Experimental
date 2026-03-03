# 🅰️ Desafios e Soluções - Micro-Frontends Angular

## 📋 Índice
1. [Visão Geral](#visão-geral)
2. [Desafios Encontrados](#desafios-encontrados)
3. [Soluções Implementadas](#soluções-implementadas)
4. [Boas Práticas Angular MFE](#boas-práticas-angular-mfe)
5. [Comparação: Angular vs React vs Vue](#comparação-angular-vs-react-vs-vue)
6. [Checklist de Implementação](#checklist-de-implementação)

---

## 🎯 Visão Geral

### Arquitetura Implementada

```
┌─────────────────────────────────────────────────────────────┐
│                    SHELL ANGULAR (5000)                     │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Module Federation (@angular-architects)              │   │
│  │  - Webpack-based                                     │   │
│  │  - Dynamic imports via loadRemoteModule()            │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐            │
│  │ MFE        │  │ MFE        │  │ MFE        │            │
│  │ Accounts   │  │ Trans.     │  │ Reports    │            │
│  │ (5001)     │  │ (5002)     │  │ (5003)     │            │
│  └────────────┘  └────────────┘  └────────────┘            │
└─────────────────────────────────────────────────────────────┘
```

### Tecnologias
- **Angular**: 17.3.12 (framework completo)
- **Angular CLI**: 17.3.17 (build/dev server)
- **Module Federation**: @angular-architects/module-federation 17.0.0
- **UI Library**: PrimeNG 17.0.0 + PrimeIcons 6.0.1
- **Build Tool**: Webpack 5 (via Angular CLI)
- **Node**: 18.13+ ou 20.x (❌ **Node 22 NÃO suportado**)

### Portas Configuradas
- **Shell**: http://localhost:5000
- **MFE Accounts**: http://localhost:5001
- **MFE Transactions**: http://localhost:5002
- **MFE Reports**: http://localhost:5003

---

## 🚨 Desafios Encontrados

### **Desafio 1: Incompatibilidade Node.js 22 com Angular 17**

#### Problema
```bash
Angular CLI: 17.3.17
Node: 22.12.0 (Unsupported)

Warning: The current version of Node (22.12.0) is not supported by Angular.
```

**Sintomas:**
- Builds executam mas não produzem output (`dist/` vazio)
- `ng build` retorna apenas "Builder ran for build" sem compilar
- `ng serve` não inicia o servidor de desenvolvimento
- Nenhum erro explícito, apenas warnings de versão

#### Causa Raiz
Angular 17.x foi desenvolvido para Node 18.13+ e Node 20.x. Node 22 introduziu mudanças internas que quebram compatibilidade com build tools antigos (Webpack 5, esbuild).

#### Impacto
- **Crítico**: Impossível compilar ou servir aplicação
- **Build pipeline**: Completamente quebrado
- **Development**: Não é possível testar localmente

---

### **Desafio 2: Diferenças Webpack vs Vite**

#### Problema
Angular usa **Webpack 5** via `@angular-architects/module-federation`, enquanto React/Vue usam **Vite** com `@originjs/vite-plugin-federation`.

**Diferenças Estruturais:**

| Aspecto | Angular (Webpack) | React/Vue (Vite) |
|---------|------------------|------------------|
| **Config File** | `webpack.config.js` | `vite.config.ts` |
| **Plugin** | `@angular-architects/module-federation` | `@originjs/vite-plugin-federation` |
| **Build Speed** | Lento (2-5 min) | Rápido (10-30s) |
| **Dev Server** | `ng serve` (Webpack DevServer) | `vite` (ES modules nativos) |
| **HMR** | Recarrega página inteira | Hot Module Replacement real |
| **remoteEntry.js** | Raiz do build (`/remoteEntry.js`) | `/assets/remoteEntry.js` |
| **Shared Deps** | `shareAll()` helper | Manual via array |

#### Impacto
- Configuração não intercambiável entre frameworks
- Build process mais lento no Angular
- Debugging diferente (Webpack DevTools vs Vite Inspector)

---

### **Desafio 3: PrimeNG Singleton e Dependency Injection**

#### Problema
Angular usa **Dependency Injection (DI)** nativo, o que torna o compartilhamento de bibliotecas UI mais complexo que React/Vue.

**Código Problemático (potencial):**
```typescript
// webpack.config.js - Shell e MFEs
shared: {
  ...shareAll({ 
    singleton: true,      // ⚠️ Pode causar conflitos DI
    strictVersion: true,  // ⚠️ Versões devem ser EXATAS
    requiredVersion: 'auto' 
  }),
}
```

**Sintomas:**
- `NullInjectorError: No provider for MessageService!`
- Tokens de injeção duplicados
- PrimeNG components não funcionam corretamente

#### Causa Raiz
Se Shell e MFEs tiverem versões **levemente diferentes** do PrimeNG (ex: 17.0.0 vs 17.0.1), o `strictVersion: true` causa falha.

#### Solução Angular (diferente de React/Vue)
Angular permite **selective sharing** mais robusto:

```typescript
// webpack.config.js - Configuração corrigida
const { shareAll, withModuleFederationPlugin } = require('@angular-architects/module-federation/webpack');

module.exports = withModuleFederationPlugin({
  name: 'shell',
  
  remotes: {
    "mfeAccounts": "http://localhost:5001/remoteEntry.js",
  },

  shared: {
    // Não compartilhar TUDO - apenas o essencial
    "@angular/core": { singleton: true, strictVersion: false },
    "@angular/common": { singleton: true, strictVersion: false },
    "@angular/router": { singleton: true, strictVersion: false },
    "rxjs": { singleton: true, strictVersion: false },
    
    // PrimeNG - singleton mas sem strict version
    "primeng": { 
      singleton: true, 
      strictVersion: false,  // ✅ Permite minor versions diferentes
      requiredVersion: "^17.0.0" 
    },
  },
});
```

---

### **Desafio 4: Lazy Loading de NgModules**

#### Problema
Angular usa **NgModules** para encapsular features, diferente de React (componentes) e Vue (components/stores).

**Carregamento de MFE:**
```typescript
// app-routing.module.ts
{
  path: 'accounts',
  loadChildren: () =>
    loadRemoteModule({
      type: 'module',
      remoteEntry: 'http://localhost:5001/remoteEntry.js',
      exposedModule: './Module'  // ⚠️ DEVE ser um NgModule
    })
    .then(m => m.AccountsModule)  // ⚠️ Nome exato do módulo
}
```

**Erros Comuns:**
```typescript
// ❌ ERRADO - tentando carregar componente diretamente
exposedModule: './AccountsComponent'

// ❌ ERRADO - nome de módulo incorreto
.then(m => m.AccountModule)  // Falta o 's'

// ✅ CORRETO
exposedModule: './Module'
.then(m => m.AccountsModule)
```

#### Solução
1. **MFE deve expor NgModule**, não componente:
```typescript
// mfe-accounts/webpack.config.js
exposes: {
  './Module': './src/app/accounts/accounts.module.ts'  // ✅ Module, não component
}
```

2. **Module deve ter RouterModule.forChild()**:
```typescript
// accounts.module.ts
@NgModule({
  imports: [
    RouterModule.forChild([
      { path: '', component: AccountsListComponent }
    ])
  ]
})
export class AccountsModule { }
```

---

### **Desafio 5: CORS e Webpack DevServer**

#### Problema
Webpack DevServer (usado por `ng serve`) tem configuração CORS diferente do Vite.

**Erro Típico:**
```
Access to fetch at 'http://localhost:5001/remoteEntry.js' from origin 
'http://localhost:5000' has been blocked by CORS policy
```

#### Solução
Configurar `angular.json` corretamente:

```json
// angular.json - Em CADA MFE
"serve": {
  "builder": "@angular-architects/module-federation:dev-server",
  "options": {
    "port": 5001,
    "publicHost": "http://localhost:5001",
    "headers": {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization"
    }
  }
}
```

**Alternativa (sem modificar angular.json):**
```typescript
// webpack.config.js - Adicionar devServer config
module.exports = withModuleFederationPlugin({
  // ... outras configs
}, {
  devServer: {
    headers: {
      "Access-Control-Allow-Origin": "*"
    }
  }
});
```

---

### **Desafio 6: Build vs Serve para Module Federation**

#### Problema
Diferente de React/Vue que precisam de `build + preview`, Angular MFE funciona melhor com `ng serve` (desenvolvimento).

**Workflow Correto:**

```powershell
# ❌ ERRADO - Build produção não funciona bem em dev
npm run build
# Não há "preview" no Angular

# ✅ CORRETO - Usar ng serve
npm start  # = ng serve --port 5001
```

**Razões:**
1. **HMR**: `ng serve` tem Hot Module Replacement
2. **Source Maps**: Debugging funciona corretamente
3. **CORS**: DevServer já configura headers corretos
4. **Performance**: Webpack dev build é otimizado para desenvolvimento

---

### **Desafio 7: Ordem de Inicialização**

#### Problema
Shell precisa que MFEs estejam **online** antes de carregar rotas.

**Erro se Shell iniciar primeiro:**
```
ChunkLoadError: Loading chunk mfeAccounts failed.
(error: http://localhost:5001/remoteEntry.js net::ERR_CONNECTION_REFUSED)
```

#### Solução
**Ordem Correta:**
1. Iniciar **todos os MFEs** (5001, 5002, 5003)
2. Aguardar compilação (mensagem "Compiled successfully")
3. **Então** iniciar Shell (5000)

**Script Automatizado:**
```powershell
# start-all.ps1
# 1. Inicia MFEs
Start-Process powershell "cd mfe-accounts; npm start"
Start-Process powershell "cd mfe-transactions; npm start"
Start-Process powershell "cd mfe-reports; npm start"

# 2. Aguarda 20 segundos
Start-Sleep 20

# 3. Inicia Shell
Start-Process powershell "cd shell; npm start"
```

---

### **Desafio 8: TypeScript Strict Mode**

#### Problema
Angular 17 vem com **strict mode** habilitado por padrão, o que pode causar erros de compilação.

**Exemplo de erro:**
```typescript
// accounts.service.ts
getAccount(id: string) {
  return this.http.get(`/api/accounts/${id}`)
    // ❌ Error: Type 'Object' is not assignable to type 'Account'
}
```

#### Solução
**Opção 1 - Tipar corretamente:**
```typescript
getAccount(id: string): Observable<Account> {
  return this.http.get<Account>(`/api/accounts/${id}`)
}
```

**Opção 2 - Relaxar strict mode (não recomendado):**
```json
// tsconfig.json
{
  "compilerOptions": {
    "strict": false,  // ⚠️ Não recomendado
    "strictNullChecks": false
  }
}
```

---

### **Desafio 9: MessageService e Toast Providers**

#### Problema
Diferente de React/Vue onde Toast pode ser global, Angular **requer providers** explícitos.

**Erro Comum:**
```
NullInjectorError: No provider for MessageService!
```

#### Solução Correta
**Em CADA módulo que usar Toast:**

```typescript
// accounts.module.ts
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

@NgModule({
  imports: [ToastModule],
  providers: [MessageService]  // ✅ Provider no módulo
})
export class AccountsModule { }
```

**No componente:**
```typescript
// account-list.component.ts
export class AccountListComponent {
  constructor(private messageService: MessageService) {}

  showSuccess() {
    this.messageService.add({
      severity: 'success',
      summary: 'Sucesso',
      detail: 'Conta criada!'
    });
  }
}
```

**No template:**
```html
<p-toast></p-toast>  <!-- ✅ Adicionar no template -->
```

---

### **Desafio 10: Shared Services entre MFEs**

#### Problema
Como compartilhar **AuthService** entre Shell e MFEs?

**Abordagem Errada:**
```typescript
// ❌ Cada MFE cria sua própria instância
@Injectable({ providedIn: 'root' })
export class AuthService { }
```

#### Solução: Shared Library
**1. Criar biblioteca compartilhada:**
```bash
ng generate library shared-auth
```

**2. Exportar do Shell:**
```typescript
// webpack.config.js - Shell
exposes: {
  './AuthService': './src/app/shared/auth.service.ts'
}
```

**3. Importar nos MFEs:**
```typescript
// mfe-accounts/src/app/accounts.module.ts
import { loadRemoteModule } from '@angular-architects/module-federation';

const AuthServicePromise = loadRemoteModule({
  remoteEntry: 'http://localhost:5000/remoteEntry.js',
  exposedModule: './AuthService'
}).then(m => m.AuthService);

@NgModule({
  providers: [
    {
      provide: AuthService,
      useFactory: () => AuthServicePromise
    }
  ]
})
```

---

## ✅ Soluções Implementadas

### **Solução 1: Downgrade Node.js (Crítico)**

#### Opção A: NVM (Node Version Manager)
```powershell
# Instalar NVM: https://github.com/coreybutler/nvm-windows

# Instalar Node 20
nvm install 20.11.0

# Usar Node 20
nvm use 20.11.0

# Verificar versão
node --version  # Deve mostrar v20.11.0
```

#### Opção B: Desinstalar e Reinstalar Node
1. Desinstalar Node 22 via Painel de Controle
2. Baixar Node 20 LTS: https://nodejs.org/
3. Instalar e verificar: `node --version`

#### Depois do Downgrade:
```powershell
# Limpar cache npm
npm cache clean --force

# Reinstalar dependências
cd C:\Projeto-Dissertacao\web\micro-frontends\micro-angular

cd shell
rm -rf node_modules package-lock.json
npm install

cd ../mfe-accounts
rm -rf node_modules package-lock.json
npm install

cd ../mfe-transactions
rm -rf node_modules package-lock.json
npm install

cd ../mfe-reports
rm -rf node_modules package-lock.json
npm install
```

---

### **Solução 2: Configuração Webpack Otimizada**

**Arquivo: `webpack.config.js` (Shell)**
```javascript
const { shareAll, withModuleFederationPlugin } = require('@angular-architects/module-federation/webpack');

module.exports = withModuleFederationPlugin({
  name: 'shell',
  
  remotes: {
    "mfeAccounts": "http://localhost:5001/remoteEntry.js",
    "mfeTransactions": "http://localhost:5002/remoteEntry.js",
    "mfeReports": "http://localhost:5003/remoteEntry.js"
  },

  shared: {
    // Compartilhar apenas essenciais - não shareAll()
    "@angular/core": { 
      singleton: true, 
      strictVersion: false,  // Flexível com minor versions
      requiredVersion: "^17.0.0" 
    },
    "@angular/common": { 
      singleton: true, 
      strictVersion: false, 
      requiredVersion: "^17.0.0" 
    },
    "@angular/router": { 
      singleton: true, 
      strictVersion: false, 
      requiredVersion: "^17.0.0" 
    },
    "rxjs": { 
      singleton: true, 
      strictVersion: false, 
      requiredVersion: "^7.8.0" 
    },
    "primeng": { 
      singleton: false,  // ✅ Cada MFE pode ter sua cópia
      strictVersion: false,
      requiredVersion: "^17.0.0" 
    }
  }
});
```

**Arquivo: `webpack.config.js` (MFEs)**
```javascript
const { shareAll, withModuleFederationPlugin } = require('@angular-architects/module-federation/webpack');

module.exports = withModuleFederationPlugin({
  name: 'mfeAccounts',
  filename: 'remoteEntry.js',
  
  exposes: {
    './Module': './src/app/accounts/accounts.module.ts'  // Expor MODULE, não component
  },

  shared: {
    // Mesma configuração do Shell
    "@angular/core": { singleton: true, strictVersion: false },
    "@angular/common": { singleton: true, strictVersion: false },
    "@angular/router": { singleton: true, strictVersion: false },
    "rxjs": { singleton: true, strictVersion: false },
    "primeng": { singleton: false, strictVersion: false }
  }
});
```

---

### **Solução 3: Selective PrimeNG Imports**

**Criar arquivo centralizado:**
```typescript
// src/app/primeng.imports.ts
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { ToastModule } from 'primeng/toast';
import { TableModule } from 'primeng/table';
import { CardModule } from 'primeng/card';

export const PRIMENG_MODULES = [
  ButtonModule,
  InputTextModule,
  ToastModule,
  TableModule,
  CardModule
];
```

**Usar nos módulos:**
```typescript
// accounts.module.ts
import { PRIMENG_MODULES } from '../primeng.imports';

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    ...PRIMENG_MODULES  // ✅ Import seletivo
  ]
})
export class AccountsModule { }
```

**Benefícios:**
- **Bundle menor**: Apenas módulos usados
- **Menos conflitos**: Sem compartilhamento forçado
- **Manutenção**: Imports centralizados

---

### **Solução 4: Angular Router + loadRemoteModule**

**Arquivo: `app-routing.module.ts` (Shell)**
```typescript
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { loadRemoteModule } from '@angular-architects/module-federation';
import { AuthGuard } from './guards/auth.guard';

const routes: Routes = [
  // Rotas locais
  { path: 'login', component: LoginComponent },
  { path: 'dashboard', component: DashboardComponent, canActivate: [AuthGuard] },
  
  // Rotas de MFEs
  {
    path: 'accounts',
    canActivate: [AuthGuard],
    loadChildren: () =>
      loadRemoteModule({
        type: 'module',
        remoteEntry: 'http://localhost:5001/remoteEntry.js',
        exposedModule: './Module'
      })
      .then(m => m.AccountsModule)
      .catch(err => {
        console.error('Erro ao carregar MFE Accounts:', err);
        return import('./pages/error/error.module').then(m => m.ErrorModule);
      })
  },
  
  {
    path: 'transactions',
    canActivate: [AuthGuard],
    loadChildren: () =>
      loadRemoteModule({
        type: 'module',
        remoteEntry: 'http://localhost:5002/remoteEntry.js',
        exposedModule: './Module'
      })
      .then(m => m.TransactionsModule)
      .catch(err => {
        console.error('Erro ao carregar MFE Transactions:', err);
        return import('./pages/error/error.module').then(m => m.ErrorModule);
      })
  },
  
  // Redirect padrão
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  { path: '**', redirectTo: '/dashboard' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
```

---

### **Solução 5: Error Boundary para MFEs**

**Criar módulo de erro:**
```typescript
// error/error.module.ts
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { ErrorComponent } from './error.component';

const routes: Routes = [
  { path: '', component: ErrorComponent }
];

@NgModule({
  declarations: [ErrorComponent],
  imports: [
    CommonModule,
    RouterModule.forChild(routes)
  ]
})
export class ErrorModule { }
```

```typescript
// error/error.component.ts
import { Component } from '@angular/core';

@Component({
  template: `
    <div class="error-container">
      <h2>⚠️ Micro-Frontend Indisponível</h2>
      <p>Não foi possível carregar o módulo solicitado.</p>
      <p>Por favor, verifique se todos os serviços estão rodando.</p>
      <button (click)="reload()">Tentar Novamente</button>
    </div>
  `,
  styles: [`
    .error-container {
      text-align: center;
      padding: 50px;
      color: #e74c3c;
    }
  `]
})
export class ErrorComponent {
  reload() {
    window.location.reload();
  }
}
```

---

### **Solução 6: Service Communication via RxJS**

**Criar serviço de comunicação:**
```typescript
// services/mfe-communication.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

interface MfeEvent {
  type: string;
  payload: any;
  source: string;
}

@Injectable({ providedIn: 'root' })
export class MfeCommunicationService {
  private eventBus = new BehaviorSubject<MfeEvent | null>(null);

  emit(type: string, payload: any, source: string) {
    this.eventBus.next({ type, payload, source });
  }

  on(type: string): Observable<MfeEvent | null> {
    return new Observable(observer => {
      this.eventBus.subscribe(event => {
        if (event && event.type === type) {
          observer.next(event);
        }
      });
    });
  }
}
```

**Uso no Shell (emitir evento):**
```typescript
// shell - login.component.ts
export class LoginComponent {
  constructor(private mfeComm: MfeCommunicationService) {}

  onLoginSuccess(user: User) {
    this.mfeComm.emit('user-logged-in', user, 'shell');
  }
}
```

**Uso no MFE (escutar evento):**
```typescript
// mfe-accounts - account-list.component.ts
export class AccountListComponent implements OnInit {
  constructor(private mfeComm: MfeCommunicationService) {}

  ngOnInit() {
    this.mfeComm.on('user-logged-in').subscribe(event => {
      if (event) {
        console.log('Usuário logado:', event.payload);
        this.loadUserAccounts(event.payload.id);
      }
    });
  }
}
```

---

### **Solução 7: Monorepo com Nx (Avançado)**

Para projetos maiores, considere usar **Nx** para gerenciar MFEs:

```bash
# Instalar Nx
npm install -g nx

# Criar workspace
npx create-nx-workspace@latest mfe-workspace --preset=angular-monorepo

# Adicionar MFE
nx g @nx/angular:app mfe-accounts --mfe --mfeType=remote --host=shell --port=5001

# Adicionar outro MFE
nx g @nx/angular:app mfe-transactions --mfe --mfeType=remote --host=shell --port=5002
```

**Benefícios:**
- Shared libraries gerenciadas automaticamente
- Build cache inteligente
- Dependency graph
- Testes end-to-end integrados

---

### **Solução 8: CORS Headers via Proxy**

Se modificar `angular.json` não funcionar, use **proxy config**:

**Criar `proxy.conf.json`:**
```json
{
  "/api": {
    "target": "http://localhost:5000",
    "secure": false,
    "changeOrigin": true,
    "logLevel": "debug"
  }
}
```

**Modificar `package.json`:**
```json
{
  "scripts": {
    "start": "ng serve --proxy-config proxy.conf.json --port 5001"
  }
}
```

---

### **Solução 9: Performance - Lazy Loading Otimizado**

**Pré-carregar módulos críticos:**
```typescript
// app-routing.module.ts
import { PreloadAllModules } from '@angular/router';

@NgModule({
  imports: [
    RouterModule.forRoot(routes, {
      preloadingStrategy: PreloadAllModules  // ✅ Pré-carrega MFEs
    })
  ]
})
export class AppRoutingModule { }
```

**Estratégia customizada:**
```typescript
// custom-preload.strategy.ts
import { Injectable } from '@angular/core';
import { PreloadingStrategy, Route } from '@angular/router';
import { Observable, of } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class CustomPreloadStrategy implements PreloadingStrategy {
  preload(route: Route, load: () => Observable<any>): Observable<any> {
    // Pré-carregar apenas rotas marcadas
    return route.data && route.data['preload'] ? load() : of(null);
  }
}

// Uso:
{
  path: 'accounts',
  data: { preload: true },  // ✅ Marcar para pré-carregar
  loadChildren: () => loadRemoteModule(...)
}
```

---

### **Solução 10: Testing com Jasmine/Karma**

**Mockar loadRemoteModule em testes:**
```typescript
// accounts-routing.module.spec.ts
import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { loadRemoteModule } from '@angular-architects/module-federation';

jest.mock('@angular-architects/module-federation', () => ({
  loadRemoteModule: jest.fn()
}));

describe('AccountsRoutingModule', () => {
  beforeEach(() => {
    (loadRemoteModule as jest.Mock).mockResolvedValue({
      AccountsModule: class MockAccountsModule {}
    });

    TestBed.configureTestingModule({
      imports: [RouterTestingModule]
    });
  });

  it('should load accounts module', async () => {
    const module = await loadRemoteModule({
      remoteEntry: 'http://localhost:5001/remoteEntry.js',
      exposedModule: './Module'
    });

    expect(module).toBeDefined();
    expect(loadRemoteModule).toHaveBeenCalledWith({
      remoteEntry: 'http://localhost:5001/remoteEntry.js',
      exposedModule: './Module'
    });
  });
});
```

---

## 🎓 Boas Práticas Angular MFE

### **1. Arquitetura de Módulos**

```
mfe-accounts/
├── src/
│   ├── app/
│   │   ├── accounts/                 # Feature module
│   │   │   ├── accounts.module.ts    # ✅ EXPOSTO via Module Federation
│   │   │   ├── accounts-routing.module.ts
│   │   │   ├── components/
│   │   │   ├── services/
│   │   │   └── models/
│   │   ├── shared/                   # Compartilhado DENTRO do MFE
│   │   │   ├── pipes/
│   │   │   ├── directives/
│   │   │   └── utils/
│   │   └── primeng.imports.ts        # ✅ Imports centralizados
│   ├── assets/
│   └── main.ts
└── webpack.config.js                 # ✅ Configuração MF
```

---

### **2. Convenções de Nomenclatura**

```typescript
// ✅ BOM - Nomes descritivos
export class AccountsListComponent { }
export class AccountsModule { }
export class AccountsService { }

// ❌ RUIM - Nomes genéricos
export class ListComponent { }
export class Module { }
export class Service { }
```

---

### **3. Versionamento Alinhado**

**Manter versões síncronas:**
```json
// package.json - TODOS os projetos
{
  "dependencies": {
    "@angular/core": "^17.3.12",      // ✅ Mesma versão
    "@angular/common": "^17.3.12",    // ✅ Mesma versão
    "@angular/router": "^17.3.12",    // ✅ Mesma versão
    "primeng": "^17.0.0",             // ✅ Mesma major version
    "rxjs": "~7.8.0"                  // ✅ Mesma minor version
  }
}
```

---

### **4. Segurança - AuthGuard Compartilhado**

**Shell expõe AuthGuard:**
```typescript
// shell/webpack.config.js
exposes: {
  './AuthGuard': './src/app/guards/auth.guard.ts',
  './AuthService': './src/app/services/auth.service.ts'
}
```

**MFE importa AuthGuard:**
```typescript
// mfe-accounts/src/app/accounts-routing.module.ts
import { loadRemoteModule } from '@angular-architects/module-federation';

const AuthGuardPromise = loadRemoteModule({
  remoteEntry: 'http://localhost:5000/remoteEntry.js',
  exposedModule: './AuthGuard'
}).then(m => m.AuthGuard);

const routes: Routes = [
  {
    path: '',
    component: AccountsListComponent,
    canActivate: [AuthGuardPromise]  // ✅ Usa guard do Shell
  }
];
```

---

### **5. Ambiente de Configuração**

**Criar `environment.mfe.ts`:**
```typescript
// environment.mfe.ts
export const environment = {
  production: false,
  shellUrl: 'http://localhost:5000',
  mfeAccountsUrl: 'http://localhost:5001',
  mfeTransactionsUrl: 'http://localhost:5002',
  mfeReportsUrl: 'http://localhost:5003',
  apiUrl: 'http://localhost:5000/api'
};
```

**Usar em routing:**
```typescript
import { environment } from '../environments/environment.mfe';

{
  path: 'accounts',
  loadChildren: () =>
    loadRemoteModule({
      remoteEntry: `${environment.mfeAccountsUrl}/remoteEntry.js`,
      exposedModule: './Module'
    })
}
```

---

### **6. Logging e Monitoring**

**Criar serviço de log:**
```typescript
// services/logger.service.ts
import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class LoggerService {
  private mfeName: string = 'unknown';

  setMfeName(name: string) {
    this.mfeName = name;
  }

  log(message: string, ...args: any[]) {
    console.log(`[${this.mfeName}] ${message}`, ...args);
  }

  error(message: string, error: any) {
    console.error(`[${this.mfeName}] ${message}`, error);
    // Enviar para serviço de monitoramento (Sentry, DataDog)
  }
}
```

**Usar em MFE:**
```typescript
// mfe-accounts/app.module.ts
export class AppModule {
  constructor(private logger: LoggerService) {
    this.logger.setMfeName('mfe-accounts');
    this.logger.log('MFE Accounts inicializado');
  }
}
```

---

### **7. CI/CD Pipeline**

**GitHub Actions Example:**
```yaml
# .github/workflows/angular-mfe.yml
name: Angular MFE CI

on: [push, pull_request]

jobs:
  build:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        node-version: [20.x]
        mfe: [shell, mfe-accounts, mfe-transactions, mfe-reports]
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js ${{ matrix.node-version }}
      uses: actions/setup-node@v3
      with:
        node-version: ${{ matrix.node-version }}
    
    - name: Install dependencies
      working-directory: ./web/micro-frontends/micro-angular/${{ matrix.mfe }}
      run: npm ci
    
    - name: Build
      working-directory: ./web/micro-frontends/micro-angular/${{ matrix.mfe }}
      run: npm run build
    
    - name: Test
      working-directory: ./web/micro-frontends/micro-angular/${{ matrix.mfe }}
      run: npm test -- --watch=false --browsers=ChromeHeadless
```

---

### **8. Bundle Size Monitoring**

**Configurar budgets em `angular.json`:**
```json
"budgets": [
  {
    "type": "initial",
    "maximumWarning": "1mb",
    "maximumError": "2mb"
  },
  {
    "type": "anyComponentStyle",
    "maximumWarning": "50kb",
    "maximumError": "100kb"
  }
]
```

**Analisar bundle:**
```bash
npm install -g webpack-bundle-analyzer
ng build --stats-json
webpack-bundle-analyzer dist/mfe-accounts/stats.json
```

---

### **9. Acessibilidade (A11y)**

```typescript
// Usar ARIA labels
<button 
  [attr.aria-label]="'Criar conta para ' + account.name"
  (click)="createAccount()">
  Criar
</button>

// Navegação por teclado
@HostListener('keydown.enter', ['$event'])
onEnterKey(event: KeyboardEvent) {
  this.submit();
}
```

---

### **10. Internacionalização (i18n)**

**Usar @angular/localize:**
```typescript
// Instalar
ng add @angular/localize

// Usar em template
<h1 i18n="@@accounts.title">Minhas Contas</h1>

// Extrair traduções
ng extract-i18n

// Build com locale
ng build --localize
```

---

## 📊 Comparação: Angular vs React vs Vue

| Aspecto | Angular | React | Vue |
|---------|---------|-------|-----|
| **Framework** | Framework completo | Biblioteca UI | Framework progressivo |
| **Curva Aprendizado** | Alta (DI, RxJS, NgModules) | Média (Hooks, JSX) | Baixa (API intuitiva) |
| **Build Tool** | Webpack 5 (via CLI) | Vite 5 | Vite 5 |
| **MF Plugin** | @angular-architects | @originjs | @originjs |
| **Tamanho Bundle** | 300-500KB (inicial) | 150-250KB | 100-200KB |
| **Build Speed** | Lento (2-5min) | Rápido (10-30s) | Rápido (10-30s) |
| **HMR** | Recarrega página | HMR real | HMR real |
| **TypeScript** | Nativo (obrigatório) | Opcional | Opcional |
| **State Management** | RxJS + Services | Context/Redux/Zustand | Pinia/Vuex |
| **Router** | @angular/router | react-router-dom | vue-router |
| **Forms** | Reactive Forms | React Hook Form | VeeValidate |
| **DI System** | ✅ Nativo | ❌ Manual (Context) | ❌ Manual (provide/inject) |
| **CLI** | ✅ `ng` CLI poderoso | ⚠️ CRA deprecated | ✅ `create-vue` |
| **Testing** | Jasmine + Karma | Jest + RTL | Vitest + VTU |
| **Comunidade** | Grande (empresarial) | Gigante | Grande |
| **Performance** | Boa (Change Detection) | Excelente (Virtual DOM) | Excelente (Reactivity) |

### **Quando Usar Cada Um?**

**Angular:**
- ✅ Aplicações empresariais grandes
- ✅ Time experiente em TypeScript
- ✅ Precisa de DI nativo
- ✅ Padrão corporativo (Microsoft, Google)

**React:**
- ✅ Flexibilidade máxima
- ✅ Ecossistema gigante
- ✅ Performance crítica
- ✅ Comunidade ativa

**Vue:**
- ✅ Rápida prototipagem
- ✅ Curva de aprendizado suave
- ✅ Build rápido
- ✅ Documentação excelente

---

## ✅ Checklist de Implementação

### **Fase 1: Setup (Crítico)**
- [ ] Instalar Node 18.13+ ou 20.x (**❌ NÃO usar Node 22**)
- [ ] Verificar versão: `node --version`
- [ ] Instalar Angular CLI: `npm install -g @angular/cli@17`
- [ ] Verificar CLI: `ng version`

### **Fase 2: Instalação de Dependências**
- [ ] Shell: `cd shell && npm install`
- [ ] MFE Accounts: `cd mfe-accounts && npm install`
- [ ] MFE Transactions: `cd mfe-transactions && npm install`
- [ ] MFE Reports: `cd mfe-reports && npm install`
- [ ] Verificar erros no terminal

### **Fase 3: Configuração**
- [ ] Verificar `webpack.config.js` em cada projeto
- [ ] Confirmar portas: Shell (5000), MFEs (5001-5003)
- [ ] Verificar `shared` dependencies no webpack
- [ ] Confirmar `exposes` nos MFEs
- [ ] Verificar `remotes` no Shell

### **Fase 4: Build (Teste)**
- [ ] Build MFE Accounts: `cd mfe-accounts && ng build`
- [ ] Verificar `dist/mfe-accounts/remoteEntry.js` existe
- [ ] Build MFE Transactions: `cd mfe-transactions && ng build`
- [ ] Build MFE Reports: `cd mfe-reports && ng build`
- [ ] Build Shell: `cd shell && ng build`

### **Fase 5: Execução**
- [ ] Iniciar MFE Accounts: `npm start` (porta 5001)
- [ ] Aguardar "Compiled successfully"
- [ ] Iniciar MFE Transactions: `npm start` (porta 5002)
- [ ] Aguardar "Compiled successfully"
- [ ] Iniciar MFE Reports: `npm start` (porta 5003)
- [ ] Aguardar "Compiled successfully"
- [ ] Iniciar Shell: `npm start` (porta 5000)
- [ ] Aguardar "Compiled successfully"

### **Fase 6: Teste de Integração**
- [ ] Abrir http://localhost:5000
- [ ] Login funciona
- [ ] Dashboard carrega
- [ ] Rota `/accounts` carrega MFE Accounts
- [ ] Rota `/transactions` carrega MFE Transactions
- [ ] Rota `/reports` carrega MFE Reports
- [ ] Sem erros 404 no console
- [ ] Sem erros CORS no console
- [ ] Sem erros de chunk loading

### **Fase 7: Testes Funcionais**
- [ ] Criar conta funciona
- [ ] Listar contas funciona
- [ ] Criar transação funciona
- [ ] Listar transações funciona
- [ ] Visualizar relatórios funciona
- [ ] Toast notifications funcionam
- [ ] Navegação entre MFEs suave

### **Fase 8: Performance**
- [ ] Bundle size < 2MB (Shell)
- [ ] Bundle size < 500KB (cada MFE)
- [ ] Lighthouse Score > 80
- [ ] First Contentful Paint < 2s
- [ ] Time to Interactive < 3s

### **Fase 9: Documentação**
- [ ] README.md atualizado
- [ ] GUIA_INSTALACAO.md completo
- [ ] DESAFIOS_E_SOLUCOES.md criado
- [ ] Comentários em código complexo
- [ ] Diagramas de arquitetura

### **Fase 10: Deploy (Opcional)**
- [ ] Configurar variáveis de ambiente para produção
- [ ] Build produção: `ng build --configuration production`
- [ ] Testar builds produção localmente
- [ ] Configurar servidor web (Nginx/IIS)
- [ ] Configurar CORS em produção
- [ ] Testar em produção

---

## 🔧 Troubleshooting Rápido

### Problema: `ng build` não faz nada
**Solução:** Downgrade para Node 20.x

### Problema: `ChunkLoadError: Loading chunk mfeAccounts failed`
**Solução:** Verificar se MFE está rodando na porta correta

### Problema: `NullInjectorError: No provider for MessageService`
**Solução:** Adicionar `providers: [MessageService]` no módulo

### Problema: `strictVersion: true` quebra
**Solução:** Mudar para `strictVersion: false` no webpack.config.js

### Problema: CORS error
**Solução:** Adicionar headers no `angular.json` → `serve.options.headers`

### Problema: `Cannot find module './Module'`
**Solução:** Verificar `exposes` no webpack.config.js do MFE

### Problema: Módulo não carrega
**Solução:** Verificar ordem de inicialização (MFEs antes do Shell)

---

## 📚 Recursos Adicionais

### Documentação Oficial
- **Angular**: https://angular.io/docs
- **Module Federation**: https://www.angulararchitects.io/en/aktuelles/the-microfrontend-revolution-module-federation-in-webpack-5/
- **@angular-architects/module-federation**: https://github.com/angular-architects/module-federation-plugin

### Tutoriais
- **Micro-Frontends com Angular**: https://www.angulararchitects.io/en/aktuelles/tutorial-getting-started-with-micro-frontends-in-angular/
- **Module Federation Deep Dive**: https://medium.com/@marais.dev/micro-frontends-with-angular-and-module-federation-a-step-by-step-guide-8e7d3e3f9e68

### Ferramentas
- **Nx**: https://nx.dev/ (Monorepo management)
- **Webpack Bundle Analyzer**: https://www.npmjs.com/package/webpack-bundle-analyzer
- **Lighthouse**: https://developers.google.com/web/tools/lighthouse

---

## 🎯 Conclusão

Angular Micro-Frontends com **@angular-architects/module-federation** oferecem:

✅ **Vantagens:**
- Dependency Injection nativo (compartilhamento de serviços robusto)
- TypeScript obrigatório (type safety)
- Ecossistema maduro (PrimeNG, Material, etc.)
- CLI poderoso
- Ideal para grandes empresas

❌ **Desvantagens:**
- Curva de aprendizado alta
- Build lento (Webpack)
- Bundle maior que React/Vue
- Menos flexibilidade
- Requer Node 18/20 (**NÃO funciona com Node 22**)

### Recomendação Final
Use Angular MFE quando:
1. Time já conhece Angular
2. Aplicação empresarial grande
3. Precisa de DI robusto
4. Padrão corporativo estabelecido

Para novos projetos menores ou times pequenos, considere **Vue** (mais simples) ou **React** (mais flexível).

---

**Autor:** Luiz Felipe Cirqueira dos Santos - Utilizei o modelo de IA Generativa GitHub Copilot para auxiliar  
**Data:** 2025  
**Versão:** 1.0.0  
**Status:** ✅ Documentação Completa
