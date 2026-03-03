/**
 * Teste E2E Padronizado - Monólito Vue
 * 
 * Fluxo completo: Login → Criar Conta → Visualizar Transações → Consultar Saldo
 */

describe('Monólito Vue - Performance E2E Test', () => {
  const FRONTEND = 'monolith-vue';
  const BASE_URL = Cypress.config('baseUrl') || 'http://localhost:5000';
  
  before(() => {
    cy.log('Starting E2E test for Monólito Vue');
  });

  it('Deve carregar a página inicial e coletar métricas', () => {
    // Visita a página inicial
    cy.visit(BASE_URL);
    cy.waitForPageLoad();
    
    // Verifica se a página carregou
    cy.get('body').should('be.visible');
    
    // Coleta métricas de performance
    cy.collectPerformanceMetrics(FRONTEND).then((perfMetrics) => {
      cy.log('Navigation Metrics', perfMetrics.navigation);
      cy.log('Resource Metrics', perfMetrics.resources);
      
      // Coleta Web Vitals
      cy.collectWebVitals().then((vitals) => {
        cy.log('Web Vitals', vitals);
        
        // Combina todas as métricas
        const allMetrics = {
          performance: perfMetrics,
          webVitals: vitals,
          url: BASE_URL,
          test: 'homepage-load'
        };
        
        // Salva métricas
        cy.saveMetricsToFile(FRONTEND, allMetrics);
      });
    });
  });

  it('Deve testar login inválido (401)', () => {
    cy.visit(`${BASE_URL}/login`);
    cy.waitForPageLoad();
    
    cy.get('#email').should('exist').type('test@example.com');
    cy.get('#password').should('exist').type('password123');
    
    cy.intercept('POST', '**/api/accounts/login').as('loginRequest');
    cy.get('button[type="submit"]').contains('Entrar').click();
    
    cy.wait('@loginRequest', { timeout: 10000 }).then((interception) => {
      cy.collectPerformanceMetrics(FRONTEND).then((perfMetrics) => {
        cy.collectWebVitals().then((vitals) => {
          const allMetrics = {
            performance: perfMetrics,
            webVitals: vitals,
            url: `${BASE_URL}/login`,
            test: 'login-invalid-401',
            apiCall: {
              method: 'POST',
              statusCode: interception.response?.statusCode,
              expectedStatus: 401
            }
          };
          cy.saveMetricsToFile(FRONTEND, allMetrics);
        });
      });
    });
  });

  it('Deve realizar login válido com credenciais reais', () => {
    cy.visit(`${BASE_URL}/login`);
    cy.waitForPageLoad();
    
    // Credenciais reais do banco
    cy.get('#email').should('exist').type('lfcs18ts@gmail.com');
    cy.get('#password').should('exist').type('Teste@1234');
    
    cy.intercept('POST', '**/api/accounts/login').as('loginRequest');
    cy.get('button[type="submit"]').contains('Entrar').click();
    
    cy.wait('@loginRequest', { timeout: 10000 }).then((interception) => {
      cy.log('Login Success', interception.response?.statusCode);
      
      // Aguarda redirecionamento
      cy.url().should('not.include', '/login');
      
      cy.collectPerformanceMetrics(FRONTEND).then((perfMetrics) => {
        cy.collectWebVitals().then((vitals) => {
          const allMetrics = {
            performance: perfMetrics,
            webVitals: vitals,
            url: `${BASE_URL}/login`,
            test: 'login-valid-success',
            apiCall: {
              method: 'POST',
              statusCode: interception.response?.statusCode,
              expectedStatus: 200
            }
          };
          cy.saveMetricsToFile(FRONTEND, allMetrics);
        });
      });
    });
  });

  it('Deve criar nova conta com formulário completo', () => {
    // Primeiro faz login
    cy.visit(`${BASE_URL}/login`);
    cy.waitForPageLoad();
    cy.get('#email').type('lfcs18ts@gmail.com');
    cy.get('#password').type('Teste@1234');
    cy.get('button[type="submit"]').click();
    cy.wait(2000);
    
    // Navega para accounts
    cy.visit(`${BASE_URL}/accounts`);
    cy.waitForPageLoad();
    
    // Clica em Nova Conta
    cy.get('button').contains('Nova Conta').click();
    cy.wait(1000);
    
    // Aguarda página de criação
    cy.url().should('include', '/accounts/create');
    cy.waitForPageLoad();
    
    // Preenche formulário
    cy.get('#accountType').click();
    cy.get('.p-dropdown-item').first().click(); // Seleciona primeiro tipo
    cy.wait(500);
    
    cy.get('#currency').click();
    cy.get('.p-dropdown-item').first().click(); // Seleciona primeira moeda
    cy.wait(500);
    
    // Intercepta criação
    cy.intercept('POST', '**/api/accounts').as('createAccount');
    
    // Submete formulário
    cy.get('button[type="submit"]').contains('Criar Conta').click();
    
    cy.wait('@createAccount', { timeout: 10000 }).then((interception) => {
      cy.log('Create Account Response', interception.response?.statusCode);
      
      cy.collectPerformanceMetrics(FRONTEND).then((perfMetrics) => {
        cy.collectWebVitals().then((vitals) => {
          const allMetrics = {
            performance: perfMetrics,
            webVitals: vitals,
            url: cy.url(),
            test: 'accounts-create-complete-flow',
            apiCall: {
              method: 'POST',
              statusCode: interception.response?.statusCode,
              requestData: interception.request.body
            }
          };
          cy.saveMetricsToFile(FRONTEND, allMetrics);
        });
      });
    });
  });

  it('Deve criar transação completa (crédito)', () => {
    // Login
    cy.visit(`${BASE_URL}/login`);
    cy.waitForPageLoad();
    cy.get('#email').type('lfcs18ts@gmail.com');
    cy.get('#password').type('Teste@1234');
    cy.get('button[type="submit"]').click();
    cy.wait(2000);
    
    // Vai para accounts
    cy.visit(`${BASE_URL}/accounts`);
    cy.waitForPageLoad();
    cy.wait(2000);
    
    // Clica na primeira conta
    cy.get('body').then(($body) => {
      if ($body.find('.account-card').length > 0) {
        cy.get('.account-card').first().click();
        cy.waitForPageLoad();
        cy.wait(2000);
        
        // Clica em Nova Transação
        cy.get('button').contains('Nova Transação').click();
        cy.wait(1000);
        
        // Preenche formulário de transação
        // Seleciona conta (dropdown já deve estar com a conta atual)
        cy.get('#account').should('exist');
        
        // Seleciona tipo Crédito
        cy.get('.type-card').contains('Crédito').click();
        cy.wait(500);
        
        // Preenche valor
        cy.get('#amount').type('100');
        cy.wait(500);
        
        // Preenche descrição
        cy.get('#description').type('Teste de transação automatizado via Cypress');
        cy.wait(500);
        
        // Intercepta requisição
        cy.intercept('POST', '**/api/transactions/credit').as('creditRequest');
        
        // Submete
        cy.get('button[type="submit"]').contains(/criar|confirmar|enviar/i).click();
        
        cy.wait('@creditRequest', { timeout: 10000 }).then((interception) => {
          cy.log('Transaction Success', interception.response?.statusCode);
          
          cy.collectPerformanceMetrics(FRONTEND).then((perfMetrics) => {
            cy.collectWebVitals().then((vitals) => {
              const allMetrics = {
                performance: perfMetrics,
                webVitals: vitals,
                url: cy.url(),
                test: 'transactions-credit-complete-flow',
                apiCall: {
                  method: 'POST',
                  statusCode: interception.response?.statusCode,
                  requestData: interception.request.body
                }
              };
              cy.saveMetricsToFile(FRONTEND, allMetrics);
            });
          });
        });
      } else {
        cy.log('No accounts available');
        cy.collectPerformanceMetrics(FRONTEND).then((perfMetrics) => {
          cy.collectWebVitals().then((vitals) => {
            cy.saveMetricsToFile(FRONTEND, { 
              performance: perfMetrics, 
              webVitals: vitals, 
              url: `${BASE_URL}/accounts`, 
              test: 'no-accounts-to-test-transaction' 
            });
          });
        });
      }
    });
  });

  it('Deve medir tempo de navegação entre páginas', () => {
    const startTime = Date.now();
    
    cy.visit(`${BASE_URL}/`);
    cy.waitForPageLoad();
    
    // Simula navegação
    cy.visit(`${BASE_URL}/accounts`);
    cy.waitForPageLoad();
    
    cy.visit(`${BASE_URL}/transactions`);
    cy.waitForPageLoad();
    
    const endTime = Date.now();
    const totalTime = endTime - startTime;
    
    cy.log(`Total navigation time: ${totalTime}ms`);
    
    cy.collectPerformanceMetrics(FRONTEND).then((perfMetrics) => {
      const allMetrics = {
        performance: perfMetrics,
        navigation: {
          totalTime,
          pages: 3
        },
        test: 'multi-page-navigation'
      };
      
      cy.saveMetricsToFile(FRONTEND, allMetrics);
    });
  });

  it('Deve medir latência de comunicação interna via eventos DOM (baseline monólito)', () => {
    cy.visit(`${BASE_URL}/login`);
    cy.waitForPageLoad();
    cy.get('#email').should('exist').type('lfcs18ts@gmail.com');
    cy.get('#password').should('exist').type('Teste@1234');
    cy.get('button[type="submit"]').contains(/entrar|login/i).click();
    cy.wait(3000);
    
    cy.visit(`${BASE_URL}/accounts`);
    cy.waitForPageLoad();
    cy.wait(2000);

    cy.window().then((win) => {
      const eventLatencies = [];
      let eventsReceived = 0;
      const totalEvents = 3;

      for (let i = 0; i < totalEvents; i++) {
        const startTime = performance.now();
        
        win.document.addEventListener('monolith-internal-event', () => {
          const endTime = performance.now();
          const latency = endTime - startTime;
          eventLatencies.push(latency);
          eventsReceived++;
        }, { once: true });
        
        const event = new CustomEvent('monolith-internal-event', {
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
            test: 'monolith-event-communication-baseline',
            architecture: 'monolith',
            description: 'Internal event propagation in monolithic app (baseline)'
          };
          
          cy.saveMetricsToFile(FRONTEND, allMetrics);
        });
      });
    });
  });
});
