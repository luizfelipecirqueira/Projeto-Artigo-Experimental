/**
 * Web Vitals Configuration - Integração com biblioteca web-vitals
 * 
 * Configura e coleta Web Vitals (FCP, LCP, FID, CLS, TTFB, INP)
 * Integra com o Performance Logger
 */

import { getPerformanceLogger } from './performance-logger';

/**
 * Thresholds para classificação de métricas
 * Baseado nas recomendações do Google Web Vitals
 */
export const THRESHOLDS = {
  FCP: { good: 1800, poor: 3000 },
  LCP: { good: 2500, poor: 4000 },
  FID: { good: 100, poor: 300 },
  CLS: { good: 0.1, poor: 0.25 },
  TTFB: { good: 800, poor: 1800 },
  INP: { good: 200, poor: 500 }
} as const;

/**
 * Classifica uma métrica baseada nos thresholds
 */
export function getRating(
  metricName: keyof typeof THRESHOLDS,
  value: number
): 'good' | 'needs-improvement' | 'poor' {
  const threshold = THRESHOLDS[metricName];
  if (value <= threshold.good) return 'good';
  if (value <= threshold.poor) return 'needs-improvement';
  return 'poor';
}

/**
 * Interface para métricas do web-vitals
 */
export interface WebVitalsMetric {
  name: 'CLS' | 'FCP' | 'FID' | 'INP' | 'LCP' | 'TTFB';
  value: number;
  rating: 'good' | 'needs-improvement' | 'poor';
  delta: number;
  id: string;
  navigationType: 'navigate' | 'reload' | 'back-forward' | 'back-forward-cache' | 'prerender';
}

/**
 * Callback genérico para métricas Web Vitals
 */
type MetricCallback = (metric: WebVitalsMetric) => void;

/**
 * Configuração do Web Vitals
 */
export interface WebVitalsConfig {
  enabled?: boolean;
  reportAllChanges?: boolean;
  onCLS?: MetricCallback;
  onFCP?: MetricCallback;
  onFID?: MetricCallback;
  onINP?: MetricCallback;
  onLCP?: MetricCallback;
  onTTFB?: MetricCallback;
  onMetric?: MetricCallback;
}

/**
 * Inicializa Web Vitals com integração ao Performance Logger
 */
export async function initWebVitals(config: WebVitalsConfig = {}): Promise<void> {
  const enabled = config.enabled !== false;
  
  if (!enabled) {
    console.log('[WebVitals] Disabled');
    return;
  }

  // Verifica se estamos no ambiente browser
  if (typeof window === 'undefined') {
    console.warn('[WebVitals] Not in browser environment');
    return;
  }

  try {
    // Importa dinamicamente web-vitals
    const webVitalsModule = await import('web-vitals');
    
    const logger = getPerformanceLogger();
    
    // Callback padrão que loga e envia para o Performance Logger
    const defaultCallback = (metric: WebVitalsMetric) => {
      const metricName = metric.name as keyof typeof THRESHOLDS;
      const rating = getRating(metricName, metric.value);
      
      console.log(
        `[WebVitals] ${metric.name}: ${metric.value.toFixed(2)}${metric.name === 'CLS' ? '' : 'ms'} (${rating})`
      );

      // Envia para o Performance Logger
      if (logger) {
        logger.logWebVital({
          name: metric.name,
          value: metric.value,
          rating,
          delta: metric.delta,
          id: metric.id,
          navigationType: metric.navigationType
        });
      }

      // Callback customizado
      if (config.onMetric) {
        config.onMetric(metric);
      }
    };

    // Configura observadores para cada métrica
    const reportAllChanges = config.reportAllChanges || false;

    // CLS - Cumulative Layout Shift
    webVitalsModule.onCLS((metric) => {
      defaultCallback(metric as WebVitalsMetric);
      if (config.onCLS) config.onCLS(metric as WebVitalsMetric);
    }, { reportAllChanges });

    // FCP - First Contentful Paint
    webVitalsModule.onFCP((metric) => {
      defaultCallback(metric as WebVitalsMetric);
      if (config.onFCP) config.onFCP(metric as WebVitalsMetric);
    }, { reportAllChanges });

    // FID - First Input Delay
    webVitalsModule.onFID((metric) => {
      defaultCallback(metric as WebVitalsMetric);
      if (config.onFID) config.onFID(metric as WebVitalsMetric);
    }, { reportAllChanges });

    // INP - Interaction to Next Paint
    webVitalsModule.onINP((metric) => {
      defaultCallback(metric as WebVitalsMetric);
      if (config.onINP) config.onINP(metric as WebVitalsMetric);
    }, { reportAllChanges });

    // LCP - Largest Contentful Paint
    webVitalsModule.onLCP((metric) => {
      defaultCallback(metric as WebVitalsMetric);
      if (config.onLCP) config.onLCP(metric as WebVitalsMetric);
    }, { reportAllChanges });

    // TTFB - Time to First Byte
    webVitalsModule.onTTFB((metric) => {
      defaultCallback(metric as WebVitalsMetric);
      if (config.onTTFB) config.onTTFB(metric as WebVitalsMetric);
    }, { reportAllChanges });

    console.log('[WebVitals] Initialized successfully');
    
  } catch (error) {
    console.error('[WebVitals] Failed to initialize:', error);
    console.warn('[WebVitals] Make sure to install: npm install web-vitals');
  }
}

/**
 * Coleta métricas Web Vitals de forma programática (sem observers)
 */
export async function collectWebVitals(): Promise<Record<string, number>> {
  const metrics: Record<string, number> = {};

  try {
    const webVitalsModule = await import('web-vitals');

    // Coleta cada métrica
    await Promise.all([
      new Promise<void>((resolve) => {
        webVitalsModule.onCLS((metric) => {
          metrics.CLS = metric.value;
          resolve();
        });
      }),
      new Promise<void>((resolve) => {
        webVitalsModule.onFCP((metric) => {
          metrics.FCP = metric.value;
          resolve();
        });
      }),
      new Promise<void>((resolve) => {
        webVitalsModule.onLCP((metric) => {
          metrics.LCP = metric.value;
          resolve();
        });
      }),
      new Promise<void>((resolve) => {
        webVitalsModule.onTTFB((metric) => {
          metrics.TTFB = metric.value;
          resolve();
        });
      })
    ]);

    return metrics;
  } catch (error) {
    console.error('[WebVitals] Failed to collect metrics:', error);
    return {};
  }
}

/**
 * Exporta resumo de todas as métricas coletadas
 */
export async function getWebVitalsSummary(): Promise<{
  metrics: Record<string, number>;
  ratings: Record<string, string>;
  timestamp: number;
}> {
  const metrics = await collectWebVitals();
  const ratings: Record<string, string> = {};

  for (const [name, value] of Object.entries(metrics)) {
    if (name in THRESHOLDS) {
      ratings[name] = getRating(name as keyof typeof THRESHOLDS, value);
    }
  }

  return {
    metrics,
    ratings,
    timestamp: Date.now()
  };
}

/**
 * Aguarda até que todas as métricas principais sejam coletadas
 */
export async function waitForWebVitals(timeout = 10000): Promise<boolean> {
  const startTime = Date.now();
  const logger = getPerformanceLogger();

  return new Promise((resolve) => {
    const checkInterval = setInterval(() => {
      if (!logger) {
        clearInterval(checkInterval);
        resolve(false);
        return;
      }

      const log = logger.getLog();
      const hasAllMetrics = log.metrics.fcp && log.metrics.lcp && log.metrics.cls;

      if (hasAllMetrics) {
        clearInterval(checkInterval);
        resolve(true);
      }

      if (Date.now() - startTime > timeout) {
        clearInterval(checkInterval);
        console.warn('[WebVitals] Timeout waiting for metrics');
        resolve(false);
      }
    }, 100);
  });
}

export default {
  initWebVitals,
  collectWebVitals,
  getWebVitalsSummary,
  waitForWebVitals,
  THRESHOLDS,
  getRating
};
