# Projeto Acadêmico - Sistema de Gerenciamento Financeiro

## Informações do Projeto

**Título**: Sistema de Gerenciamento Financeiro com Arquitetura Orientada a Eventos

**Contexto**: Projeto para Dissertação de Mestrado/TCC

**Data de Criação**: Novembro de 2025

**Tecnologias**: .NET 8, C#, SQL Server, Event-Driven Architecture, CQRS, Event Sourcing

---

## Objetivo Acadêmico

Este projeto demonstra a implementação prática de padrões arquiteturais modernos em um sistema distribuído de microserviços para gerenciamento financeiro.

### Conceitos Demonstrados

1. **Arquitetura de Microserviços**
   - Serviços independentes e especializados
   - Separação de responsabilidades
   - Comunicação assíncrona

2. **Event-Driven Architecture (EDA)**
   - Comunicação baseada em eventos
   - Acoplamento fraco entre serviços
   - Escalabilidade e resiliência

3. **CQRS (Command Query Responsibility Segregation)**
   - Separação entre comandos e consultas
   - Otimização independente de leitura/escrita
   - Modelos especializados

4. **Event Sourcing**
   - Auditoria completa de transações
   - Estado reconstruível a partir de eventos
   - Conformidade regulatória

5. **Padrões de Design**
   - Repository Pattern
   - Outbox Pattern
   - Snapshot Pattern
   - Idempotência

---

## Estrutura do Projeto

```
backend/
├── README.md                      # Visão geral do projeto
├── ARQUITETURA.md                 # Documentação técnica detalhada
├── GUIA_EXECUCAO.md              # Tutorial passo a passo
├── EXEMPLOS_REQUISICOES.md       # Exemplos de uso das APIs
├── DISSERTACAO.md                # Este arquivo (contexto acadêmico)
├── run-all-services.ps1          # Script de execução automática
├── setup-databases.ps1           # Script de setup de banco de dados
│
├── scripts/                       # Scripts SQL
│   ├── 01_CreateDatabases.sql
│   ├── 02_AccountsService_Schema.sql
│   ├── 03_TransactionsService_Schema.sql
│   └── 04_BalanceQueryService_Schema.sql
│
├── shared/                        # Biblioteca compartilhada
│   ├── Events/                   # Definições de eventos
│   ├── DTOs/                     # Data Transfer Objects
│   └── Interfaces/               # Contratos
│
└── services/                      # Microserviços
    ├── accounts-service/         # Gerenciamento de usuários e contas
    ├── transactions-service/     # Processamento de transações
    └── balance-query-service/    # Consultas de saldo
```

---

## Métricas do Projeto

### Código

- **Linguagem**: C# 12 (.NET 8)
- **Microserviços**: 3
- **Total de Arquivos**: ~30
- **Linhas de Código**: ~2.500+
- **Endpoints REST**: 15+

### Arquitetura

- **Bancos de Dados**: 3 (isolados por serviço)
- **Tabelas**: 11
- **Eventos**: 5 tipos diferentes
- **Padrões Implementados**: 7+

### Tecnologias

- ASP.NET Core 8.0
- Entity Framework Core 8.0
- SQL Server
- Swagger/OpenAPI 3.0
- BCrypt (segurança)

---

## Justificativa Acadêmica

### Problema

Sistemas monolíticos tradicionais apresentam desafios significativos:

- Dificuldade de escalabilidade
- Acoplamento alto entre componentes
- Deploys arriscados (tudo ou nada)
- Falta de auditoria completa
- Dificuldade em atender requisitos regulatórios

### Solução Proposta

Implementação de uma arquitetura moderna baseada em:

1. **Microserviços**: Para modularidade e escalabilidade independente
2. **Event-Driven Architecture**: Para comunicação assíncrona e desacoplamento
3. **CQRS**: Para otimização de leitura/escrita
4. **Event Sourcing**: Para auditoria completa e conformidade

### Benefícios Demonstrados

**Escalabilidade**:
- Cada serviço pode escalar independentemente
- Read models separados permitem escalabilidade de consultas

**Manutenibilidade**:
- Código organizado e especializado
- Responsabilidades claras
- Testes isolados

**Auditoria**:
- Histórico completo de todas as transações
- Imutabilidade dos eventos
- Rastreabilidade total

**Performance**:
- Consultas otimizadas (CQRS)
- Snapshots para reconstrução rápida
- Índices especializados

---

## Casos de Uso Implementados

### UC-01: Registro de Usuário
```
Ator: Novo Usuário
Fluxo:
1. Usuário fornece email, senha e nome completo
2. Sistema valida dados
3. Sistema cria usuário com senha hash (BCrypt)
4. Sistema gera evento UserRegisteredEvent
5. Sistema retorna confirmação
```

### UC-02: Criação de Conta Financeira
```
Ator: Usuário Autenticado
Fluxo:
1. Usuário solicita criação de conta
2. Sistema gera número de conta único
3. Sistema cria conta no banco de dados
4. Sistema gera evento AccountCreatedEvent
5. Balance Service cria projeção de saldo
```

### UC-03: Processamento de Crédito
```
Ator: Sistema Externo/Usuário
Fluxo:
1. Sistema recebe solicitação de crédito
2. Sistema valida conta e valor
3. Sistema cria evento CreditProcessedEvent
4. Sistema armazena no Event Store
5. Sistema atualiza snapshot de saldo
6. Balance Service atualiza projeção
```

### UC-04: Processamento de Débito
```
Ator: Sistema Externo/Usuário
Fluxo:
1. Sistema recebe solicitação de débito
2. Sistema valida saldo disponível
3. Se insuficiente, retorna erro
4. Sistema cria evento DebitProcessedEvent
5. Sistema armazena no Event Store
6. Sistema atualiza snapshot de saldo
7. Balance Service atualiza projeção
```

### UC-05: Consulta de Saldo
```
Ator: Usuário Autenticado
Fluxo:
1. Usuário solicita saldo da conta
2. Sistema consulta projeção otimizada
3. Sistema retorna:
   - Saldo atual
   - Total de créditos
   - Total de débitos
   - Número de transações
```

---

## Análise de Requisitos

### Requisitos Funcionais

| ID | Requisito | Status | Implementação |
|----|-----------|--------|---------------|
| RF-01 | Registrar novo usuário | ✅ | AccountsService |
| RF-02 | Autenticar usuário | ✅ | AccountsService |
| RF-03 | Criar conta financeira | ✅ | AccountsService |
| RF-04 | Processar créditos | ✅ | TransactionsService |
| RF-05 | Processar débitos | ✅ | TransactionsService |
| RF-06 | Consultar saldo | ✅ | BalanceQueryService |
| RF-07 | Consultar histórico | ✅ | BalanceQueryService |
| RF-08 | Validar saldo disponível | ✅ | TransactionsService |
| RF-09 | Gerar número de conta único | ✅ | AccountsService |
| RF-10 | Registrar eventos | ✅ | Todos os serviços |

### Requisitos Não-Funcionais

| ID | Requisito | Status | Implementação |
|----|-----------|--------|---------------|
| RNF-01 | Segurança de senhas | ✅ | BCrypt hash |
| RNF-02 | Auditoria completa | ✅ | Event Sourcing |
| RNF-03 | Escalabilidade | ✅ | Microserviços |
| RNF-04 | Performance de consultas | ✅ | CQRS + Índices |
| RNF-05 | Idempotência | ✅ | ProcessedEvents |
| RNF-06 | Documentação de API | ✅ | Swagger/OpenAPI |
| RNF-07 | Isolamento de dados | ✅ | Database per Service |
| RNF-08 | Rastreabilidade | ✅ | Event Store + Logs |

---

## Testes Realizados

### Testes Funcionais

✅ **Registro de Usuário**
- Registro com sucesso
- Email duplicado (validação)
- Dados inválidos

✅ **Login**
- Credenciais válidas
- Credenciais inválidas
- Usuário inativo

✅ **Transações**
- Crédito com sucesso
- Débito com sucesso
- Débito com saldo insuficiente
- Valores negativos (validação)

✅ **Consultas**
- Saldo atual
- Histórico de transações
- Paginação
- Conta inexistente

### Testes de Arquitetura

✅ **Event Sourcing**
- Armazenamento de eventos
- Versionamento correto
- Reconstrução de estado

✅ **CQRS**
- Separação Command/Query
- Consistência eventual
- Projeções atualizadas

✅ **Idempotência**
- Eventos duplicados ignorados
- Consistência mantida

---

## Limitações e Trabalhos Futuros

### Limitações Atuais

1. **Autenticação**: JWT simulado (não implementado completamente)
2. **Message Broker**: Eventos em memória (não usa RabbitMQ/Azure Service Bus)
3. **Containerização**: Não dockerizado
4. **Testes Automatizados**: Não implementados
5. **API Gateway**: Não implementado

### Propostas para Evolução

#### Fase 2 - Infraestrutura

- [ ] Implementar autenticação JWT real
- [ ] Integrar RabbitMQ para eventos
- [ ] Adicionar Docker/Docker Compose
- [ ] Implementar API Gateway (YARP/Ocelot)
- [ ] Adicionar Redis para cache

#### Fase 3 - Qualidade

- [ ] Implementar testes unitários (xUnit)
- [ ] Implementar testes de integração
- [ ] Adicionar Code Coverage
- [ ] Implementar CI/CD (GitHub Actions)
- [ ] Adicionar Health Checks

#### Fase 4 - Observabilidade

- [ ] Integrar Serilog para logging
- [ ] Implementar OpenTelemetry
- [ ] Adicionar Application Insights
- [ ] Dashboard de métricas (Grafana)
- [ ] Alertas e monitoramento

#### Fase 5 - Resiliência

- [ ] Implementar Circuit Breaker (Polly)
- [ ] Adicionar Retry Policies
- [ ] Implementar Rate Limiting
- [ ] Adicionar validação de dados avançada
- [ ] Backup e disaster recovery

---

## Contribuições Acadêmicas

Este projeto contribui para a área de Engenharia de Software através de:

1. **Demonstração Prática**: Implementação real de padrões teóricos
2. **Documentação Completa**: Facilita aprendizado e replicação
3. **Código Aberto**: Disponível para estudos e melhorias
4. **Exemplos Didáticos**: Casos de uso claros e documentados

---

## Referências Bibliográficas

### Livros

1. **Fowler, Martin**. "Patterns of Enterprise Application Architecture". Addison-Wesley, 2002.

2. **Evans, Eric**. "Domain-Driven Design: Tackling Complexity in the Heart of Software". Addison-Wesley, 2003.

3. **Newman, Sam**. "Building Microservices: Designing Fine-Grained Systems". O'Reilly, 2021.

4. **Vernon, Vaughn**. "Implementing Domain-Driven Design". Addison-Wesley, 2013.

5. **Richardson, Chris**. "Microservices Patterns". Manning Publications, 2018.

### Artigos e Documentação

6. **Microsoft**. "Cloud Design Patterns". Microsoft Azure Architecture Center.
   https://docs.microsoft.com/azure/architecture/patterns/

7. **Fowler, Martin**. "Event Sourcing". Martin Fowler's Blog, 2005.
   https://martinfowler.com/eaaDev/EventSourcing.html

8. **Young, Greg**. "CQRS Documents". Greg Young's Blog.
   https://cqrs.files.wordpress.com/2010/11/cqrs_documents.pdf

9. **Microsoft**. ".NET Microservices: Architecture for Containerized .NET Applications".
   https://docs.microsoft.com/dotnet/architecture/microservices/

### Padrões e Práticas

10. **Outbox Pattern**: https://microservices.io/patterns/data/transactional-outbox.html

11. **Event Sourcing Pattern**: https://microservices.io/patterns/data/event-sourcing.html

12. **CQRS Pattern**: https://microservices.io/patterns/data/cqrs.html

13. **Database per Service**: https://microservices.io/patterns/data/database-per-service.html

---

## Conclusão

Este projeto demonstra com sucesso a implementação de padrões arquiteturais modernos em um sistema de gerenciamento financeiro. A arquitetura proposta oferece:

- ✅ Escalabilidade através de microserviços
- ✅ Auditoria completa via Event Sourcing
- ✅ Performance otimizada com CQRS
- ✅ Desacoplamento através de eventos
- ✅ Conformidade regulatória

A solução apresentada é extensível e pode servir como base para sistemas de produção, após implementação das melhorias sugeridas na seção de trabalhos futuros.

---

## Licença

Este é um projeto acadêmico desenvolvido para fins educacionais.

---

## Autor

Desenvolvido como parte de projeto de dissertação - 2025

---

## Agradecimentos

- Comunidade .NET
- Microsoft Documentation
- Martin Fowler e Greg Young (padrões arquiteturais)
- Contribuidores de bibliotecas open-source utilizadas

---

**Última Atualização**: Novembro de 2025
