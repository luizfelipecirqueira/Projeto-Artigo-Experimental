/**
 * Teste E2E Padronizado - MFE Vue Shell
 */

describe('MFE Vue Shell - Performance E2E Test', () => {
  const FRONTEND = 'mfe-vue-shell';
  const BASE_URL = 'http://localhost:3000';
  
  it('Deve carregar o shell e coletar métricas', () => {
    cy.visit(BASE_URL);
    cy.waitForPageLoad();
    
    cy.get('body').should('be.visible');
    
    cy.collectPerformanceMetrics(FRONTEND).then((perfMetrics) => {
      cy.collectWebVitals().then((vitals) => {
        const allMetrics = {
          performance: perfMetrics,
          webVitals: vitals,
          url: BASE_URL,
          test: 'shell-load'
        };
        
        cy.saveMetricsToFile(FRONTEND, allMetrics);
      });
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
      cy.collectPerformanceMetrics(FRONTEND).then((perfMetrics) => {
        cy.collectWebVitals().then((vitals) => {
          cy.saveMetricsToFile(FRONTEND, { performance: perfMetrics, webVitals: vitals, url: `${BASE_URL}/login`, test: 'mfe-login-invalid-401', architecture: 'microfrontend', apiCall: { method: 'POST', statusCode: interception.response?.statusCode, expectedStatus: 401 } });
        });
      });
    });
  });

  it('Deve fazer login válido com credenciais reais', () => {
    cy.visit(`${BASE_URL}/login`);
    cy.waitForPageLoad();
    cy.get('#email').type('lfcs18ts@gmail.com');
    cy.get('#password').type('Teste@1234');
    cy.intercept('POST', '**/api/accounts/login').as('loginRequest');
    cy.get('button[type="submit"]').contains('Entrar').click();
    cy.wait('@loginRequest', { timeout: 10000 }).then((interception) => {
      cy.url().should('not.include', '/login');
      cy.collectPerformanceMetrics(FRONTEND).then((perfMetrics) => {
        cy.collectWebVitals().then((vitals) => {
          cy.saveMetricsToFile(FRONTEND, { performance: perfMetrics, webVitals: vitals, url: `${BASE_URL}/login`, test: 'mfe-login-valid-success', architecture: 'microfrontend', apiCall: { method: 'POST', statusCode: interception.response?.statusCode, expectedStatus: 200 } });
        });
      });
    });
  });

  it('Deve criar nova conta com formulário completo', () => {
    cy.visit(`${BASE_URL}/login`);
    cy.waitForPageLoad();
    cy.get('#email').type('lfcs18ts@gmail.com');
    cy.get('#password').type('Teste@1234');
    cy.get('button[type="submit"]').click();
    cy.wait(2000);
    
    cy.visit(`${BASE_URL}/accounts`);
    cy.waitForPageLoad();
    cy.wait(3000);
    
    cy.get('button').contains('Nova Conta').click();
    cy.wait(1000);
    cy.url().should('include', '/accounts/create');
    cy.waitForPageLoad();
    
    cy.get('#accountType').click();
    cy.get('.p-dropdown-item').first().click();
    cy.wait(500);
    
    cy.get('#currency').click();
    cy.get('.p-dropdown-item').first().click();
    cy.wait(500);
    
    cy.intercept('POST', '**/api/accounts').as('createAccount');
    cy.get('button[type="submit"]').contains('Criar Conta').click();
    
    cy.wait('@createAccount', { timeout: 10000 }).then((interception) => {
      cy.collectPerformanceMetrics(FRONTEND).then((perfMetrics) => {
        cy.collectWebVitals().then((vitals) => {
          cy.saveMetricsToFile(FRONTEND, { performance: perfMetrics, webVitals: vitals, url: cy.url(), test: 'mfe-accounts-create-complete-flow', architecture: 'microfrontend', apiCall: { method: 'POST', statusCode: interception.response?.statusCode } });
        });
      });
    });
  });

  it('Deve criar transação completa (crédito)', () => {
    cy.visit(`${BASE_URL}/login`);
    cy.waitForPageLoad();
    cy.get('#email').type('lfcs18ts@gmail.com');
    cy.get('#password').type('Teste@1234');
    cy.get('button[type="submit"]').click();
    cy.wait(2000);
    
    cy.visit(`${BASE_URL}/accounts`);
    cy.waitForPageLoad();
    cy.wait(3000);
    
    cy.get('body').then(($body) => {
      if ($body.find('.account-card').length > 0) {
        cy.get('.account-card').first().click();
        cy.waitForPageLoad();
        cy.wait(2000);
        
        cy.get('button').contains('Nova Transação').click();
        cy.wait(1000);
        
        cy.get('#account').should('exist');
        cy.get('.type-card').contains('Crédito').click();
        cy.wait(500);
        cy.get('#amount').type('100');
        cy.wait(500);
        cy.get('#description').type('Teste MFE Vue Cypress');
        cy.wait(500);
        
        cy.intercept('POST', '**/api/transactions/credit').as('creditRequest');
        cy.get('button[type="submit"]').contains(/criar|confirmar|enviar/i).click();
        
        cy.wait('@creditRequest', { timeout: 10000 }).then((interception) => {
          cy.collectPerformanceMetrics(FRONTEND).then((perfMetrics) => {
            cy.collectWebVitals().then((vitals) => {
              cy.saveMetricsToFile(FRONTEND, { performance: perfMetrics, webVitals: vitals, url: cy.url(), test: 'mfe-transactions-credit-complete-flow', architecture: 'microfrontend', apiCall: { method: 'POST', statusCode: interception.response?.statusCode } });
            });
          });
        });
      } else {
        cy.collectPerformanceMetrics(FRONTEND).then((perfMetrics) => {
          cy.collectWebVitals().then((vitals) => {
            cy.saveMetricsToFile(FRONTEND, { performance: perfMetrics, webVitals: vitals, url: `${BASE_URL}/accounts`, test: 'mfe-no-accounts', architecture: 'microfrontend' });
          });
        });
      }
    });
  });

  it('Deve medir latência de carregamento de MFEs', () => {
    cy.visit(BASE_URL);
    cy.waitForPageLoad();
    
    const mfeLoadTimes: Record<string, number> = {};
    
    // Mede tempo de carregamento do MFE Accounts
    const accountsStart = Date.now();
    cy.visit(`${BASE_URL}/accounts`);
    cy.waitForPageLoad();
    cy.wait(2000);
    mfeLoadTimes.accounts = Date.now() - accountsStart;
    
    // Mede tempo de carregamento do MFE Transactions
    const transactionsStart = Date.now();
    cy.visit(`${BASE_URL}/transactions`);
    cy.waitForPageLoad();
    cy.wait(2000);
    mfeLoadTimes.transactions = Date.now() - transactionsStart;
    
    cy.log('MFE Load Times', mfeLoadTimes);
    
    cy.collectPerformanceMetrics(FRONTEND).then((perfMetrics) => {
      const allMetrics = {
        performance: perfMetrics,
        mfeLoadTimes,
        test: 'mfe-lazy-loading',
        architecture: 'microfrontend'
      };
      
      cy.saveMetricsToFile(FRONTEND, allMetrics);
    });
  });

  it('Deve medir latência de comunicação entre módulos via eventos DOM', () => {
    cy.visit(`${BASE_URL}/login`);
    cy.waitForPageLoad();
    cy.get('#email').type('lfcs18ts@gmail.com');
    cy.get('#password').type('Teste@1234');
    cy.get('button[type="submit"]').contains('Entrar').click();
    cy.wait(2000);
    
    cy.visit(`${BASE_URL}/accounts`);
    cy.waitForPageLoad();
    cy.wait(2000);

    cy.window().then((win) => {
      const eventLatencies = [];
      let eventsReceived = 0;
      const totalEvents = 3;

      for (let i = 0; i < totalEvents; i++) {
        const startTime = performance.now();
        
        win.document.addEventListener('mfe-communication-test', () => {
          const endTime = performance.now();
          const latency = endTime - startTime;
          eventLatencies.push(latency);
          eventsReceived++;
        }, { once: true });
        
        const event = new CustomEvent('mfe-communication-test', {
          detail: { iteration: i, timestamp: startTime },
          bubbles: true
        });
        win.dispatchEvent(event);
      }

      cy.wait(500).then(() => {
        const avgLatency = eventLatencies.length > 0 
          ? eventLatencies.reduce((a, b) => a + b, 0) / eventLatencies.length 
          : 0;

        cy.collectPerformanceMetrics(FRONTEND).then((perfMetrics) => {
          const allMetrics = {
            performance: perfMetrics,
            eventCommunication: {
              latencies: eventLatencies,
              avgLatency: Math.round(avgLatency * 100) / 100,
              eventsReceived,
              totalEvents
            },
            test: 'mfe-event-communication-latency',
            architecture: 'microfrontend'
          };
          
          cy.saveMetricsToFile(FRONTEND, allMetrics);
        });
      });
    });
  });
});
