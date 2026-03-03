// ***********************************************
// Custom Commands para o experimento (CORRIGIDO)
// ***********************************************

/// <reference types="cypress" />

declare global {
  namespace Cypress {
    interface Chainable {
      collectPerformanceMetrics(frontend: string): Chainable<PerformanceMetrics>;
      waitForPageLoad(): Chainable<void>;
      collectWebVitals(): Chainable<WebVitalsMetrics>;
      saveMetricsToFile(frontend: string, metrics: any): Chainable<void>;
      measureEventLatency(eventName: string, targetSelector: string): Chainable<EventLatencyMetrics>;
      measureDOMPropagation(sourceSelector: string, targetSelector: string, eventType: string): Chainable<number>;
    }
  }
}

interface PerformanceMetrics {
  navigation: {
    domContentLoaded: number;
    loadComplete: number;
    domInteractive: number;
    ttfb: number;
  };
  resources: {
    count: number;
    totalSize: number;
  };
  timestamp: number;
}

interface WebVitalsMetrics {
  fcp?: number;
  lcp?: number;
  cls?: number;
  fid?: number;
  ttfb?: number;
}

interface EventLatencyMetrics {
  eventName: string;
  dispatchTime: number;
  responseTime: number;
  latency: number;
  propagationPath?: string[];
}

/**
 * Coleta métricas de performance via Performance API
 */
Cypress.Commands.add('collectPerformanceMetrics', (frontend: string) => {
  cy.window().then((win) => {
    const navigation = win.performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    const resources = win.performance.getEntriesByType('resource');

    const metrics: PerformanceMetrics = {
      navigation: {
        domContentLoaded: navigation.domContentLoadedEventEnd - navigation.fetchStart,
        loadComplete: navigation.loadEventEnd - navigation.fetchStart,
        domInteractive: navigation.domInteractive - navigation.fetchStart,
        ttfb: navigation.responseStart - navigation.requestStart
      },
      resources: {
        count: resources.length,
        totalSize: resources.reduce((total: number, resource: any) => {
          return total + (resource.transferSize || 0);
        }, 0)
      },
      timestamp: Date.now()
    };

    cy.log('Performance Metrics Collected');
    cy.wrap(metrics, { log: false });
  });
});

/**
 * Aguarda até que a página esteja completamente carregada
 */
Cypress.Commands.add('waitForPageLoad', () => {
  cy.window().then((win) => {
    if (win.document.readyState !== 'complete') {
      return new Cypress.Promise<void>((resolve) => {
        win.addEventListener('load', () => resolve(), { once: true });
      });
    }
  });

  cy.wait(1000); // estabilização
});

/**
 * Coleta Web Vitals
 */
Cypress.Commands.add('collectWebVitals', () => {
  cy.window().then((win) => {
    const metrics: WebVitalsMetrics = {};
    let collected = 0;
    const expectedMetrics = 3;

    return new Cypress.Promise<WebVitalsMetrics>((resolve) => {
      const timeout = setTimeout(() => {
        resolve(metrics);
      }, 5000);

      if ((win as any).webVitals) {
        const webVitals = (win as any).webVitals;

        webVitals.onFCP((m: any) => {
          metrics.fcp = m.value;
          collected++;
          if (collected >= expectedMetrics) {
            clearTimeout(timeout);
            resolve(metrics);
          }
        });

        webVitals.onLCP((m: any) => {
          metrics.lcp = m.value;
          collected++;
          if (collected >= expectedMetrics) {
            clearTimeout(timeout);
            resolve(metrics);
          }
        });

        webVitals.onCLS((m: any) => {
          metrics.cls = m.value;
          collected++;
          if (collected >= expectedMetrics) {
            clearTimeout(timeout);
            resolve(metrics);
          }
        });

        webVitals.onFID((m: any) => metrics.fid = m.value);
        webVitals.onTTFB((m: any) => metrics.ttfb = m.value);

      } else {
        const nav = win.performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;

        if (nav) {
          const paint = win.performance.getEntriesByType('paint');
          const fcp = paint.find(p => p.name === 'first-contentful-paint');
          if (fcp) metrics.fcp = fcp.startTime;

          metrics.ttfb = nav.responseStart - nav.requestStart;
        }

        clearTimeout(timeout);
        resolve(metrics);
      }
    });
  }).then((metrics) => {
    cy.wrap(metrics, { log: false });
  });
});

/**
 * Salva métricas usando Cypress task
 */
Cypress.Commands.add('saveMetricsToFile', (frontend: string, metrics: any) => {
  cy.task('saveMetrics', {
    frontend,
    metrics,
    timestamp: Date.now()
  });
});

/**
 * Mede latência de evento customizado entre dispatch e resposta visual
 * Útil para medir comunicação entre módulos via Custom Events
 */
Cypress.Commands.add('measureEventLatency', (eventName: string, targetSelector: string) => {
  cy.window().then((win) => {
    const metrics: EventLatencyMetrics = {
      eventName,
      dispatchTime: 0,
      responseTime: 0,
      latency: 0
    };

    return new Cypress.Promise<EventLatencyMetrics>((resolve) => {
      const startTime = performance.now();
      
      // Observer para detectar mudança no DOM (resposta ao evento)
      const observer = new MutationObserver(() => {
        metrics.responseTime = performance.now();
        metrics.latency = metrics.responseTime - metrics.dispatchTime;
        observer.disconnect();
        resolve(metrics);
      });

      // Observar mudanças no elemento alvo
      const target = win.document.querySelector(targetSelector);
      if (target) {
        observer.observe(target, {
          childList: true,
          subtree: true,
          attributes: true,
          characterData: true
        });
      }

      // Disparar evento customizado
      metrics.dispatchTime = performance.now();
      const event = new CustomEvent(eventName, { 
        detail: { timestamp: metrics.dispatchTime },
        bubbles: true 
      });
      win.dispatchEvent(event);

      // Timeout de segurança (5 segundos)
      setTimeout(() => {
        observer.disconnect();
        if (metrics.latency === 0) {
          metrics.responseTime = performance.now();
          metrics.latency = metrics.responseTime - metrics.dispatchTime;
        }
        resolve(metrics);
      }, 5000);
    });
  }).then((metrics) => {
    cy.log(`Event Latency: ${eventName} = ${metrics.latency.toFixed(2)}ms`);
    cy.wrap(metrics, { log: false });
  });
});

/**
 * Mede latência de propagação de eventos DOM entre dois elementos
 * Simula comunicação inter-módulos via eventos DOM
 */
Cypress.Commands.add('measureDOMPropagation', (sourceSelector: string, targetSelector: string, eventType: string) => {
  cy.window().then((win) => {
    return new Cypress.Promise<number>((resolve) => {
      const source = win.document.querySelector(sourceSelector);
      const target = win.document.querySelector(targetSelector);

      if (!source || !target) {
        cy.log('Source or target element not found');
        resolve(0);
        return;
      }

      let startTime = 0;
      let endTime = 0;

      // Listener no elemento alvo
      const targetListener = () => {
        endTime = performance.now();
        target.removeEventListener(eventType, targetListener);
        const latency = endTime - startTime;
        resolve(latency);
      };

      target.addEventListener(eventType, targetListener);

      // Disparar evento no source
      startTime = performance.now();
      const event = new Event(eventType, { bubbles: true });
      source.dispatchEvent(event);

      // Timeout de segurança
      setTimeout(() => {
        target.removeEventListener(eventType, targetListener);
        if (endTime === 0) {
          endTime = performance.now();
          resolve(endTime - startTime);
        }
      }, 3000);
    });
  }).then((latency) => {
    cy.log(`DOM Propagation Latency: ${latency.toFixed(2)}ms`);
    cy.wrap(latency, { log: false });
  });
});

export {};
