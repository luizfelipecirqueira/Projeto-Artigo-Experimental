# Configuração do Experimento

**Experimento**: Comparação de Microfrontends × Monólito em Arquitetura EDA + CQRS  
**Data de início**: 21 de Dezembro de 2025  
**Duração**: 7 dias consecutivos  
**Tipo**: Estudo experimental controlado

---

## 1. Ambiente de Execução

### 1.1 Hardware

- **Máquina**: [A ser preenchido]
- **Processador**: [A ser preenchido]
- **Memória RAM**: [A ser preenchido]
- **Disco**: [A ser preenchido]

### 1.2 Sistema Operacional

- **SO**: Windows
- **Versão**: [A ser preenchido]
- **Build**: [A ser preenchido]

### 1.3 Navegador

- **Browser**: Google Chrome (estável)
- **Versão**: [A ser preenchido]
- **User Agent**: [A ser preenchido]

---

## 2. Versões de Software

### 2.1 Runtime

```json
{
  "node": "[A ser verificado]",
  "npm": "[A ser verificado]",
  "pnpm": "[Se aplicável]"
}
```

### 2.2 Frameworks

```json
{
  "vue": "[A ser verificado]",
  "react": "[A ser verificado]",
  "angular": "[A ser verificado]"
}
```

### 2.3 Ferramentas de Medição

```json
{
  "lighthouse": "^11.0.0",
  "web-vitals": "^3.5.0",
  "cypress": "^13.6.0",
  "playwright": "[Se usado]"
}
```

---

## 3. Configuração de Portas

| Frontend         | Porta | URL                  |
|------------------|-------|----------------------|
| Monólito Vue     | 3000  | http://localhost:3000 |
| MFE Vue          | 3001  | http://localhost:3001 |
| MFE React        | 3002  | http://localhost:3002 |
| MFE Angular      | 3003  | http://localhost:3003 |
| Metrics Collector| 5000  | http://localhost:5000 |

---

## 4. Backend Services

| Serviço                | Porta | Status |
|------------------------|-------|--------|
| Accounts Service       | [TBD] | [TBD]  |
| Transactions Service   | [TBD] | [TBD]  |
| Balance Query Service  | [TBD] | [TBD]  |

---

## 5. Protocolo de Coleta

### 5.1 Frequência

- **Coleta diária**: 1 vez por dia
- **Horário fixo**: [A ser definido - ex: 22:00]
- **Repetições por coleta**: 5 execuções (para média)

### 5.2 Preparação Antes de Cada Coleta

- [ ] Limpar cache do navegador
- [ ] Fechar outras aplicações
- [ ] Reiniciar serviços backend
- [ ] Verificar uso de CPU < 10% (idle)
- [ ] Verificar memória disponível > 4GB
- [ ] Desabilitar antivírus temporariamente (se aplicável)

### 5.3 Ordem de Execução

1. Iniciar backend services
2. Aguardar 30 segundos (warm-up)
3. Executar coleta: Monólito Vue
4. Executar coleta: MFE Vue
5. Executar coleta: MFE React
6. Executar coleta: MFE Angular
7. Salvar resultados com timestamp
8. Parar todos os serviços

---

## 6. Métricas Coletadas

### 6.1 Performance Frontend

| Métrica | Fonte          | Unidade | Threshold |
|---------|----------------|---------|-----------|
| FCP     | Lighthouse     | ms      | < 1800    |
| LCP     | Web Vitals     | ms      | < 2500    |
| TTI     | Lighthouse     | ms      | < 3800    |
| CLS     | Web Vitals     | score   | < 0.1     |
| TBT     | Lighthouse     | ms      | < 300     |

### 6.2 Build & Bundle

| Métrica          | Ferramenta    | Unidade |
|------------------|---------------|---------|
| Build Time       | PowerShell    | seconds |
| Bundle Size      | File System   | KB      |
| Chunk Count      | Build Output  | count   |

### 6.3 Comunicação

| Métrica          | Ferramenta      | Unidade |
|------------------|-----------------|---------|
| Event Latency    | Performance API | ms      |
| Message Loss     | Counter         | count   |
| State Sync Time  | Custom Timer    | ms      |

### 6.4 Qualidade

| Métrica          | Ferramenta | Unidade |
|------------------|------------|---------|
| Test Coverage    | Jest/Vitest| %       |
| Test Duration    | Test Runner| ms      |
| ESLint Errors    | ESLint     | count   |
| ESLint Warnings  | ESLint     | count   |

---

## 7. Controle de Variáveis

### 7.1 Variáveis Controladas (fixas)

- ✅ Mesma máquina física
- ✅ Mesmo navegador e versão
- ✅ Mesmo conjunto de dados de teste
- ✅ Mesma configuração de rede (local)
- ✅ Mesmo horário de coleta
- ✅ Mesmas dependências (package-lock.json fixo)

### 7.2 Variáveis Independentes (manipuladas)

- Frontend architecture (Monólito vs MFE)
- Framework (Vue vs React vs Angular)

### 7.3 Variáveis Dependentes (medidas)

- Performance metrics
- Build metrics
- Communication latency
- Test metrics
- Code quality metrics

---

## 8. Critérios de Exclusão

Dados serão descartados se:

- ❌ CPU em uso > 20% antes da coleta
- ❌ Memória disponível < 2GB
- ❌ Erro de rede durante coleta
- ❌ Crash do navegador
- ❌ Erro no build
- ❌ Serviços backend não responsivos

---

## 9. Estrutura de Dados

### 9.1 Formato de Saída

```json
{
  "timestamp": "2025-12-21T22:00:00Z",
  "day": 1,
  "frontend": "vue-mfe",
  "performance": {
    "fcp": 850,
    "lcp": 1200,
    "tti": 2100,
    "cls": 0.05,
    "tbt": 150
  },
  "build": {
    "time": 15.3,
    "size": 1024
  },
  "tests": {
    "coverage": 85.2,
    "duration": 3400
  }
}
```

### 9.2 Organização de Arquivos

```
experiment/data/
├── day1/
│   ├── monolith-vue.json
│   ├── mfe-vue.json
│   ├── mfe-react.json
│   └── mfe-angular.json
├── day2/
└── ...day7/
```

---

## 10. Ameaças à Validade (Preliminar)

### 10.1 Validade Interna

- **Threat**: Variação de carga do sistema
- **Mitigação**: Coleta em horário fixo, máquina isolada

### 10.2 Validade Externa

- **Threat**: Generalização para outros contextos
- **Mitigação**: Documentar limitações explicitamente

### 10.3 Validade de Construto

- **Threat**: Métricas não representam conceito real
- **Mitigação**: Usar métricas padronizadas (Web Vitals)

---

## 11. Checklist Pré-Experimento

- [ ] Versões de software documentadas
- [ ] Hardware especificado
- [ ] Portas configuradas e testadas
- [ ] Backend services funcionando
- [ ] Todos os frontends buildando sem erros
- [ ] Scripts de automação testados
- [ ] Formato de dados validado
- [ ] Teste piloto executado com sucesso

---

**Última atualização**: 21 de Dezembro de 2025  
**Status**: Em preparação
