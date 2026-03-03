/**
 * Experiment Instrumentation - Index
 * 
 * Exporta todos os módulos de instrumentação para fácil importação
 */

export { 
  default as PerformanceLogger,
  initPerformanceLogger,
  getPerformanceLogger,
  type PerformanceMetric,
  type PerformanceLog
} from './performance-logger';

export {
  default as EventTracker,
  initEventTracker,
  getEventTracker,
  emitTrackedEvent,
  onTrackedEvent,
  type EventMetric,
  type EventLog
} from './event-tracker';

export {
  default as WebVitalsConfig,
  initWebVitals,
  collectWebVitals,
  getWebVitalsSummary,
  waitForWebVitals,
  THRESHOLDS,
  getRating,
  type WebVitalsMetric,
  type WebVitalsConfig as WebVitalsConfigType
} from './web-vitals-config';

/**
 * Inicializa toda a instrumentação de uma vez
 */
export async function initExperimentInstrumentation(config: {
  frontend: string;
  architecture: 'monolith' | 'microfrontend';
  framework: 'vue' | 'react' | 'angular';
  collectorUrl?: string;
  enabled?: boolean;
}) {
  const { frontend, architecture, framework, collectorUrl, enabled } = config;

  console.log(`[Experiment] Initializing instrumentation for ${frontend}`);

  // Inicializa Performance Logger
  const perfLogger = initPerformanceLogger({
    frontend,
    architecture,
    framework,
    collectorUrl,
    enabled
  });

  // Inicializa Event Tracker
  const eventTracker = initEventTracker({
    frontend,
    collectorUrl,
    enabled
  });

  // Inicializa Web Vitals
  await initWebVitals({
    enabled,
    reportAllChanges: false
  });

  console.log(`[Experiment] Instrumentation initialized successfully`);

  return {
    perfLogger,
    eventTracker
  };
}

/**
 * Envia todas as métricas coletadas
 */
export async function sendAllMetrics(): Promise<void> {
  const perfLogger = getPerformanceLogger();
  const eventTracker = getEventTracker();

  console.log('[Experiment] Sending all metrics...');

  await Promise.all([
    perfLogger?.sendMetrics(),
    eventTracker?.sendMetrics()
  ]);

  console.log('[Experiment] All metrics sent');
}

/**
 * Limpa todas as métricas
 */
export function clearAllMetrics(): void {
  const perfLogger = getPerformanceLogger();
  const eventTracker = getEventTracker();

  perfLogger?.clear();
  eventTracker?.clear();

  console.log('[Experiment] All metrics cleared');
}
