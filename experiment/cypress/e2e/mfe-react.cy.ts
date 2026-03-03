/**
 * Teste E2E Padronizado - MFE React Shell
 * Arquitetura: Microfrontend
 * Framework: React
 */

describe('MFE React Shell - Performance & Fluxos E2E', () => {
  const FRONTEND = 'mfe-react-shell';
  const BASE_URL = 'http://localhost:4000';
  const FRAMEWORK = 'react';
  const ARCHITECTURE = 'microfrontend';

  const saveMetrics = (testName, extra = {}) => {
    cy.collectPerformanceMetrics(FRONTEND).then((perfMetrics) => {
      cy.collectWebVitals().then((vitals) => {
        cy.saveMetricsToFile(FRONTEND, {
          performance: perfMetrics,
          webVitals: vitals,
          framework: FRAMEWORK,
          architecture: ARCHITECTURE,
          test: testName,
          ...extra
        });
      });
    });
  };

  const login = () => {
    cy.visit(`${BASE_URL}/login`);
    cy.waitForPageLoad();
    cy.get('#email').type('lfcs18ts@gmail.com');
    cy.get('#password').type('Teste@1234');
    cy.get('button[type="submit"]').contains('Entrar').click();
    cy.wait(2000);
  };

  it('Deve carregar o shell e coletar métricas iniciais', () => {
    cy.visit(BASE_URL);
    cy.waitForPageLoad();
    cy.get('body').should('be.visible');

    saveMetrics('shell-load', {
      url: BASE_URL
    });
  });

  it('Deve testar login inválido (401)', () => {
    cy.visit(`${BASE_URL}/login`);
    cy.waitForPageLoad();

    cy.get('#email').type('test@example.com');
    cy.get('#password').type('password123');

    cy.intercept('POST', '**/api/accounts/login').as('loginRequest');
    cy.get('button[type="submit"]').contains('Entrar').click();

    cy.wait('@loginRequest', { timeout: 10000 }).then((interception) => {
      saveMetrics('mfe-login-invalid-401', {
        url: `${BASE_URL}/login`,
        apiCall: {
          method: 'POST',
          statusCode: interception.response?.statusCode,
          expectedStatus: 401
        }
      });
    });
  });

  it('Deve realizar login válido com sucesso', () => {
    cy.visit(`${BASE_URL}/login`);
    cy.waitForPageLoad();

    cy.get('#email').type('lfcs18ts@gmail.com');
    cy.get('#password').type('Teste@1234');

    cy.intercept('POST', '**/api/accounts/login').as('loginRequest');
    cy.get('button[type="submit"]').contains('Entrar').click();

    cy.wait('@loginRequest', { timeout: 10000 }).then((interception) => {
      cy.url().should('not.include', '/login');

      saveMetrics('mfe-login-valid-success', {
        url: `${BASE_URL}/login`,
        apiCall: {
          method: 'POST',
          statusCode: interception.response?.statusCode,
          expectedStatus: 200
        }
      });
    });
  });

  it('Deve criar nova conta (fluxo completo)', () => {
    login();

    cy.visit(`${BASE_URL}/accounts`);
    cy.waitForPageLoad();
    cy.wait(3000);

    cy.get('button').contains('Nova Conta').click();
    cy.url().should('include', '/accounts/create');
    cy.waitForPageLoad();

    cy.get('#accountType').click();
    cy.get('.p-dropdown-item').first().click();

    cy.get('#currency').click();
    cy.get('.p-dropdown-item').first().click();

    cy.intercept('POST', '**/api/accounts').as('createAccount');
    cy.get('button[type="submit"]').contains('Criar Conta').click();

    cy.wait('@createAccount', { timeout: 10000 }).then((interception) => {
      saveMetrics('mfe-accounts-create-complete-flow', {
        url: cy.url(),
        apiCall: {
          method: 'POST',
          statusCode: interception.response?.statusCode
        }
      });
    });
  });

  it('Deve criar transação de crédito (fluxo completo)', () => {
    login();

    cy.visit(`${BASE_URL}/accounts`);
    cy.waitForPageLoad();
    cy.wait(3000);

    cy.get('body').then(($body) => {
      if ($body.find('.account-card').length === 0) {
        saveMetrics('mfe-no-accounts', {
          url: `${BASE_URL}/accounts`
        });
        return;
      }

      cy.get('.account-card').first().click();
      cy.waitForPageLoad();

      cy.get('button').contains('Nova Transação').click();
      cy.wait(1000);

      cy.get('.type-card').contains('Crédito').click();
      cy.get('#amount').type('100');
      cy.get('#description').type('Teste MFE React Cypress');

      cy.intercept('POST', '**/api/transactions/credit').as('creditRequest');
      cy.get('button[type="submit"]').contains(/criar|confirmar|enviar/i).click();

      cy.wait('@creditRequest', { timeout: 10000 }).then((interception) => {
        saveMetrics('mfe-transactions-credit-complete-flow', {
          url: cy.url(),
          apiCall: {
            method: 'POST',
            statusCode: interception.response?.statusCode
          }
        });
      });
    });
  });

  it('Deve medir latência de carregamento dos MFEs', () => {
    const mfeLoadTimes = {};

    const accountsStart = Date.now();
    cy.visit(`${BASE_URL}/accounts`);
    cy.waitForPageLoad();
    cy.wait(2000);
    mfeLoadTimes.accounts = Date.now() - accountsStart;

    const transactionsStart = Date.now();
    cy.visit(`${BASE_URL}/transactions`);
    cy.waitForPageLoad();
    cy.wait(2000);
    mfeLoadTimes.transactions = Date.now() - transactionsStart;

    saveMetrics('mfe-lazy-loading', {
      mfeLoadTimes
    });
  });

  it('Deve medir latência de comunicação entre módulos via eventos DOM', () => {
    login();
    cy.visit(`${BASE_URL}/accounts`);
    cy.waitForPageLoad();
    cy.wait(2000);

    // Medir latência de propagação de eventos customizados
    cy.window().then((win) => {
      const eventLatencies = [];
      let eventsDispatched = 0;
      const totalEvents = 3;

      // Simular 3 eventos de comunicação inter-módulos
      for (let i = 0; i < totalEvents; i++) {
        const startTime = performance.now();
        const event = new CustomEvent('mfe-communication-test', {
          detail: { iteration: i, timestamp: startTime },
          bubbles: true
        });
        
        win.document.addEventListener('mfe-communication-test', () => {
          const endTime = performance.now();
          const latency = endTime - startTime;
          eventLatencies.push(latency);
          eventsDispatched++;
        }, { once: true });
        
        win.dispatchEvent(event);
      }

      cy.wait(500).then(() => {
        const avgLatency = eventLatencies.length > 0 
          ? eventLatencies.reduce((a, b) => a + b, 0) / eventLatencies.length 
          : 0;

        saveMetrics('mfe-event-communication-latency', {
          eventLatencies,
          avgLatency: Math.round(avgLatency * 100) / 100,
          eventsDispatched,
          totalEvents,
          description: 'DOM event propagation between MFE modules'
        });
      });
    });
  });
});
