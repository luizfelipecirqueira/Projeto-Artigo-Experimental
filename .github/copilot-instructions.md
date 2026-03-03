# Copilot / AI agent instructions for Projeto-Dissertacao

Purpose: quick, actionable guidance so an AI coding agent is productive immediately.

1) Big picture
- Backend is a .NET 8 microservices system (Accounts, Transactions, BalanceQuery).
- Pattern: CQRS + Event Sourcing (Transactions service stores event stream; BalanceQuery keeps read-model projections).
- Services live in `backend/services/*` and share contracts in `backend/shared/` (`Events/`, `DTOs/`, `Interfaces/`).

2) How services communicate
- HTTP REST for client-facing operations (Controllers under `*/Controllers`).
- Events published/consumed between services (look at shared `Events` and `Event` names: `AccountCreated`, `TransactionProcessed`, etc.).
- Transactions service is the canonical event source: check `backend/services/transactions-service` for EventStore tables `EventStore_Transactions`.

3) Developer workflows & concrete commands
- Database: run SQL scripts in `backend/scripts/` in numeric order or run `backend/setup-databases.ps1`.
- Start backend services (any one or all):
  - `cd backend/services/accounts-service && dotnet run`
  - `cd backend/services/transactions-service && dotnet run`
  - `cd backend/services/balance-query-service && dotnet run`
  - or use `backend/run-all-services.ps1` to start them together (PowerShell).
- Frontends and experiments:
  - Experiment runner: `cd experiment && npm install` then `npm run test:mfe-angular` or use `experiment/scripts/run-cypress-tests.ps1`.
  - Cypress commands live in `experiment/cypress/` and use custom helpers in `experiment/instrumentation/` (see `event-tracker.ts`, `performance-logger.ts`).

4) Project-specific conventions
- Shared contracts: add DTOs and events to `backend/shared/DTOs` and `backend/shared/Events` — consumers import those types rather than redefining.
- Controller routes follow `/api/<service>` patterns (see `AccountsService` controllers). Use the existing route names when calling endpoints in tests.
- Event names are noun+PastParticiple (e.g., `TransactionProcessed`, `AccountCreated`) — reuse that style when adding new events.

5) Where to make changes (quick file map)
- Backend entry points: `backend/services/*/Program.cs` and `Controllers/` folders.
- Shared contracts: `backend/shared/Events`, `backend/shared/DTOs`, `backend/shared/Interfaces`.
- DB schema/scripts: `backend/scripts/*.sql` and `backend/setup-databases.ps1`.
- Cypress tests & helpers: `experiment/cypress/e2e/` and `experiment/cypress/support/` (custom `cy.*` helpers documented in `experiment/cypress/README.md`).

6) Integration notes & gotchas
- Ports (used in tests): Accounts=5001, Transactions=5002, BalanceQuery=5003 — ensure these ports match `appsettings.json` when running locally.
- Event-driven parts may be async/delayed: tests that assert projections should wait for events to be processed (BalanceQuery projections update after `TransactionProcessed`).
- MassTransit/RabbitMQ is optional in the README — when present, integration tests may require RabbitMQ or use a mocked event transport.

7) Examples for common tasks
- Add a new event type: create a class in `backend/shared/Events`, update producers in `transactions-service`, and consumers in `balance-query-service`.
- Add an API endpoint: add controller action under the appropriate service's `Controllers/`, update Swagger remains automatic (`/swagger`).
- Add a Cypress metric: modify `experiment/cypress/e2e/<file>.cy.ts` and use `cy.collectPerformanceMetrics()` then save to `experiment/data/`.

8) Useful files to inspect first
- `backend/README.md` (architecture & run instructions)
- `backend/services/transactions-service/` (event sourcing implementation)
- `backend/shared/Events` and `backend/shared/DTOs`
- `experiment/cypress/README.md` and `experiment/cypress/e2e/` (test run examples)

If anything here is unclear or you'd like more detail (e.g., exact Program.cs wiring, sample event POCO, or a checklist for adding a new microservice), tell me which area to expand and I'll update this file.
