# Micro-Frontends Architecture - Angular

Esta pasta contém a implementação de **Micro-Frontends** usando Angular 17, seguindo os princípios de arquitetura distribuída e independência de deployment.

## 📐 Arquitetura

```
micro-angular/
├── shell/                    # Container Application (Host)
│   ├── src/
│   │   ├── app/
│   │   │   ├── services/    # Services compartilhados
│   │   │   ├── guards/      # Route guards
│   │   │   ├── components/  # Componentes globais
│   │   │   └── pages/       # Páginas do Shell
│   │   └── main.ts
│   ├── angular.json
│   ├── webpack.config.js    # Module Federation
│   └── package.json
│
├── mfe-accounts/            # Micro-Frontend de Contas
│   ├── src/app/
│   │   └── accounts/        # Módulo de contas
│   ├── webpack.config.js
│   └── package.json
│
├── mfe-transactions/        # Micro-Frontend de Transações
│   ├── src/app/
│   │   └── transactions/    # Módulo de transações
│   ├── webpack.config.js
│   └── package.json
│
└── mfe-reports/             # Micro-Frontend de Relatórios
    ├── src/app/
    │   └── reports/         # Módulo de relatórios
    ├── webpack.config.js
    └── package.json
```

## 🎯 Conceitos Aplicados

### **1. Shell Application (Container)**
- Aplicação Angular host que orquestra os micro-frontends
- Services injetáveis compartilhados
- Router com lazy loading de módulos remotos
- Guards para proteção de rotas

### **2. Micro-Frontends Independentes**
- **mfe-accounts** (porta 5001): Gestão de contas e usuários
- **mfe-transactions** (porta 5002): Processamento de transações
- **mfe-reports** (porta 5003): Relatórios e analytics

### **3. Module Federation**
- @angular-architects/module-federation
- Compartilhamento de dependências Angular
- Carregamento assíncrono de módulos remotos
- Build e deploy independentes

## 🚀 Como Executar

### **Pré-requisitos:**
```bash
npm install -g @angular/cli@17
```

### **1. Instalar dependências:**
```bash
cd shell && npm install
cd ../mfe-accounts && npm install
cd ../mfe-transactions && npm install
cd ../mfe-reports && npm install
```

### **2. Executar todos os micro-frontends:**

**Terminal 1 - Shell:**
```bash
cd shell
npm start
# Roda em http://localhost:5000
```

**Terminal 2 - Accounts MFE:**
```bash
cd mfe-accounts
npm start
# Roda em http://localhost:5001
```

**Terminal 3 - Transactions MFE:**
```bash
cd mfe-transactions
npm start
# Roda em http://localhost:5002
```

**Terminal 4 - Reports MFE:**
```bash
cd mfe-reports
npm start
# Roda em http://localhost:5003
```

### **3. Acessar:**
- Shell: http://localhost:5000

## 🔧 Comparação Vue vs React vs Angular

| Aspecto | **Vue (3000-3003)** | **React (4000-4003)** | **Angular (5000-5003)** |
|---------|---------------------|----------------------|-------------------------|
| **Estado Global** | Pinia | Context API | Services + RxJS |
| **Routing** | Vue Router | React Router | Angular Router |
| **UI Library** | PrimeVue | PrimeReact | PrimeNG |
| **Dependency Injection** | provide/inject | Context/Props | @Injectable Services |
| **Reatividade** | ref, reactive, computed | useState, useMemo | BehaviorSubject, Observable |
| **Componentes** | SFC (.vue) | TSX (.tsx) | TypeScript Classes |
| **Module Federation** | @originjs/vite-plugin-federation | @originjs/vite-plugin-federation | @angular-architects/module-federation |

## 📦 Benefícios da Arquitetura

- ✅ **Deploy Independente**: Cada MFE pode ser deployado separadamente
- ✅ **Escalabilidade**: Times diferentes trabalham em MFEs diferentes
- ✅ **Isolamento**: Erros em um MFE não afetam outros
- ✅ **Performance**: Lazy loading de módulos
- ✅ **Type Safety**: TypeScript em toda a stack
- ✅ **Dependency Injection**: Sistema nativo do Angular

## 🔐 Autenticação Compartilhada

O Shell gerencia autenticação via AuthService:

```typescript
// Shell: auth.service.ts
@Injectable({ providedIn: 'root' })
export class AuthService {
  private userSubject = new BehaviorSubject<User | null>(null);
  user$ = this.userSubject.asObservable();
  
  login(email: string, password: string): Promise<void> { ... }
  logout(): void { ... }
  isAuthenticated(): boolean { ... }
}

// MFEs podem injetar o mesmo service
constructor(private authService: AuthService) {}
```

## 🌐 Comunicação Entre MFEs

### **1. Shared Services:**
```typescript
// Service compartilhado via Module Federation
@Injectable({ providedIn: 'root' })
export class EventBusService {
  private events = new Subject<any>();
  
  emit(event: string, data: any) {
    this.events.next({ event, data });
  }
  
  on(event: string): Observable<any> {
    return this.events.pipe(
      filter(e => e.event === event),
      map(e => e.data)
    );
  }
}
```

### **2. Router Navigation:**
```typescript
// Navegar entre MFEs
this.router.navigate(['/transactions']);
```

### **3. localStorage:**
```typescript
// Estado persistente entre MFEs
const user = JSON.parse(localStorage.getItem('user'));
const token = localStorage.getItem('token');
```

## 🏗️ Estrutura de um MFE Angular

```typescript
// webpack.config.js
module.exports = withModuleFederationPlugin({
  name: 'mfeAccounts',
  filename: 'remoteEntry.js',
  exposes: {
    './Module': './src/app/accounts/accounts.module.ts'
  },
  shared: shareAll({ singleton: true })
});

// accounts.module.ts
@NgModule({
  declarations: [AccountsComponent],
  imports: [CommonModule, RouterModule.forChild([
    { path: '', component: AccountsComponent }
  ])]
})
export class AccountsModule { }
```

## 🚀 Build para Produção

```bash
# Shell
cd shell && ng build --configuration production

# Cada MFE
cd mfe-accounts && ng build --configuration production
cd mfe-transactions && ng build --configuration production
cd mfe-reports && ng build --configuration production
```

## 📚 Recursos

- [Angular Module Federation](https://www.angulararchitects.io/aktuelles/the-microfrontend-revolution-module-federation-in-webpack-5/)
- [Angular Architects](https://github.com/angular-architects/module-federation-plugin)
- [PrimeNG Documentation](https://primeng.org/)

## 🎯 Próximos Passos

- [ ] Implementar CI/CD por MFE
- [ ] Adicionar testes E2E entre MFEs
- [ ] Configurar shared library para componentes comuns
- [ ] Implementar feature flags por MFE
- [ ] Adicionar observability e monitoring

---

**Desenvolvido com Angular 17 + TypeScript + Module Federation** 🅰️

## 📝 Notas Importantes

### **Diferenças Principais Angular vs Vue/React:**

1. **Injeção de Dependências**: Angular tem DI nativo, Vue/React usam Context/Props
2. **RxJS**: Programação reativa com Observables é padrão no Angular
3. **Decorators**: Angular usa `@Component`, `@Injectable`, etc.
4. **Templates**: HTML com diretivas (`*ngIf`, `*ngFor`) vs JSX/TSX
5. **Forms**: Angular tem Reactive Forms e Template-driven Forms nativos
6. **CLI**: Angular CLI mais robusto com schematics e builders

### **Vantagens do Angular para MFEs:**

- ✅ Type safety forte em toda a aplicação
- ✅ Dependency Injection facilita compartilhamento de services
- ✅ RxJS para programação reativa e comunicação entre MFEs
- ✅ Angular Router com lazy loading nativo
- ✅ Ecossistema maduro e estável
- ✅ Excelente para aplicações enterprise
