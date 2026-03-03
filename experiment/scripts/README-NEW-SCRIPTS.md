# README - Novos Scripts de Análise

Este documento descreve os 3 novos scripts criados para completar a coleta de métricas do experimento.

## 📊 Scripts Criados

### 1. `analyze-build-parallelization.ps1`
**Categoria:** Pipelines e Deploy  
**Critério:** Tempo de entrega e rollback

**O que faz:**
- Analisa dados de build já coletados
- Simula 3 cenários de deployment:
  - **Build Paralelo:** Tempo = MAX(mfe1, mfe2, mfe3, shell) ← CI/CD otimizado
  - **Build Sequencial:** Tempo = SUM(mfe1, mfe2, mfe3, shell) ← Pipeline serial
  - **Build Incremental:** Tempo = mfe_modificado + shell ← Alteração em 1 módulo
- Compara com tempo de build do monólito
- Calcula vantagem de MFEs em cada cenário

**Quando executar:**
```powershell
# Após concluir coleta dos 7 dias
.\analyze-build-parallelization.ps1 -DataPath ".\experiment\data" -OutputPath ".\experiment\results"
```

**Dados gerados:**
- `build-parallelization-TIMESTAMP.json`
- Métricas: tempo paralelo, speedup, vantagem incremental

---

### 2. `analyze-dependencies.ps1`
**Categoria:** Segurança  
**Critério:** Superfície de dependências externas

**O que faz:**
- Lê `package.json` de todos os projetos (MFEs + monólito)
- Conta dependências diretas e devDependencies
- Identifica dependências únicas vs compartilhadas entre MFEs
- Calcula superfície de ataque por módulo
- Compara isolamento de vulnerabilidades (MFE vs monólito)

**Quando executar:**
```powershell
# AGORA (antes da coleta) - análise estática
.\analyze-dependencies.ps1 -RootPath "." -OutputPath ".\experiment\results"

# Pode executar a qualquer momento
```

**Dados gerados:**
- `dependencies-analysis-TIMESTAMP.json`
- Métricas: 
  - Total de deps por projeto
  - Deps únicas vs compartilhadas
  - Superfície de ataque por módulo
  - Vantagem de isolamento (MFE vs monólito)

---

### 3. Comandos Cypress para Eventos DOM
**Categoria:** Comunicação entre Módulos  
**Critério:** Latência de propagação de eventos DOM

**O que foi adicionado:**
- `cy.measureEventLatency(eventName, targetSelector)`
  - Dispara evento customizado
  - Mede tempo até resposta visual (MutationObserver)
  - Útil para medir comunicação inter-módulos
  
- `cy.measureDOMPropagation(sourceSelector, targetSelector, eventType)`
  - Mede latência de propagação de eventos DOM
  - Simula comunicação entre componentes de módulos diferentes

**Como usar nos testes:**
```typescript
it('Deve medir latência de evento entre módulos', () => {
  cy.visit('http://localhost:4000');
  cy.waitForPageLoad();
  
  // Medir latência de evento customizado
  cy.measureEventLatency('account-updated', '#transactions-list').then((metrics) => {
    // metrics.latency contém a latência em ms
    cy.saveMetricsToFile('mfe-react-shell', {
      eventLatency: metrics,
      test: 'communication-test'
    });
  });
  
  // Medir propagação DOM
  cy.measureDOMPropagation('#account-selector', '#balance-display', 'change').then((latency) => {
    cy.log(`Latência de propagação: ${latency}ms`);
  });
});
```

---

## 🎯 Cobertura Completa das 10 Categorias

| # | Categoria | Script/Ferramenta | Status |
|---|-----------|-------------------|--------|
| 1 | Arquitetura e Design | `measure-complexity.ps1` | ✅ Implementado |
| 2 | Isolamento de Escopo | `measure-build.ps1` | ✅ Implementado |
| 3 | Composição da Interface | Cypress + Web Vitals | ✅ Implementado |
| 4 | Comunicação entre Módulos | **Cypress commands (NOVO)** | ✅ **NOVO** |
| 5 | Governança Técnica | `measure-complexity.ps1` | ✅ Implementado |
| 6 | Pipelines e Deploy | **`analyze-build-parallelization.ps1` (NOVO)** | ✅ **NOVO** |
| 7 | Testes e Qualidade | Cypress duration | ✅ Implementado |
| 8 | Monitoramento | Web Vitals por módulo | ✅ Implementado |
| 9 | Escalabilidade Organizacional | `measure-complexity.ps1` | ✅ Implementado |
| 10 | Segurança | **`analyze-dependencies.ps1` (NOVO)** | ✅ **NOVO** |

**Resultado: 10/10 categorias = 100% de cobertura** ✅

---

## 📋 Checklist de Execução

### ANTES da Coleta (HOJE):
- [x] Criar `analyze-build-parallelization.ps1`
- [x] Criar `analyze-dependencies.ps1`
- [x] Adicionar comandos Cypress para eventos DOM
- [ ] Executar `analyze-dependencies.ps1` (análise estática)
- [ ] Testar comandos Cypress em sessão piloto
- [ ] Adicionar testes de eventos DOM nos specs (opcional mas recomendado)

### DURANTE a Coleta (7 dias, 3 turnos):
- [ ] Executar testes Cypress normalmente (já coletam Web Vitals, build, etc.)
- [ ] Opcionalmente: incluir testes específicos de eventos DOM

### APÓS a Coleta (Dia 8):
- [ ] Executar `analyze-build-parallelization.ps1`
- [ ] Executar `analyze-dependencies.ps1` (se não executou antes)
- [ ] Executar `analyze-data.ps1` (script principal)
- [ ] Consolidar todos os resultados

---

## 💡 Observações Importantes

1. **`analyze-dependencies.ps1`** pode ser executado AGORA (não depende de coleta)
2. **`analyze-build-parallelization.ps1`** precisa dos dados de build (após coleta)
3. **Comandos Cypress de eventos** são opcionais mas fortalecem a categoria "Comunicação"
4. Todos os scripts geram JSON para facilitar análise posterior
5. Métricas são defensáveis cientificamente em banca

---

## 🚀 Exemplo de Fluxo Completo

```powershell
# DIA 0 (HOJE) - Preparação
cd c:\microfrontend-research\Code\Projeto-Dissertacao\experiment\scripts

# 1. Análise de dependências (estática)
.\analyze-dependencies.ps1

# 2. Testar comandos Cypress (piloto - 1 ciclo)
.\test-react-quick.ps1

# DIAS 1-7 - Coleta automática
# Manhã
.\run-experiment-7days.ps1 -Day 1 -Session morning

# Tarde
.\run-experiment-7days.ps1 -Day 1 -Session afternoon

# Noite
.\run-experiment-7days.ps1 -Day 1 -Session night

# ... repetir para todos os dias

# DIA 8 - Análise final
.\analyze-data.ps1 -StartDay 1 -EndDay 7
.\analyze-build-parallelization.ps1
.\analyze-dependencies.ps1  # Se não executou antes

# Todos os resultados estarão em .\experiment\results\
```

---

## ✅ Resultado Final

Com esses 3 novos componentes, o experimento cobre **100% das 10 categorias** da Tabela de Rastreabilidade, com métricas objetivas, reproduzíveis e cientificamente defensáveis.

Pronto para começar a coleta! 🎓🔬
