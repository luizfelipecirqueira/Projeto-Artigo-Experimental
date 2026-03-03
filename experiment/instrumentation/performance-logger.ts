/**
 * Performance Logger - Sistema de coleta de métricas de performance
 * 
 * Coleta Web Vitals e métricas do Performance API
 * Envia para o Metrics Collector Service (localhost:5000)
 */

export interface PerformanceMetric {
  name: string;
  value: number;
  rating?: 'good' | 'needs-improvement' | 'poor';
  delta?: number;
  id?: string;
  navigationType?: string;
}

export interface PerformanceLog {
  timestamp: number;
  frontend: string;
  architecture: 'monolith' | 'microfrontend';
  framework: 'vue' | 'react' | 'angular';
  sessionId: string;
  metrics: {
    // Web Vitals
    fcp?: number;      // First Contentful Paint
    lcp?: number;      // Largest Contentful Paint
    fid?: number;      // First Input Delay
    cls?: number;      // Cumulative Layout Shift
    ttfb?: number;     // Time to First Byte
    inp?: number;      // Interaction to Next Paint
    
    // Navigation Timing
    domContentLoaded?: number;
    loadComplete?: number;
    domInteractive?: number;
    
    // Resource Timing
    resourceCount?: number;
    totalTransferSize?: number;
    
    // Custom metrics
    timeToInteractive?: number;
    totalBlockingTime?: number;
  };
  url: string;
  userAgent: string;
}

class PerformanceLogger {
  private frontend: string;
  private architecture: 'monolith' | 'microfrontend';
  private framework: 'vue' | 'react' | 'angular';
  private sessionId: string;
  private collectorUrl: string;
  private metrics: PerformanceLog['metrics'] = {};
  private enabled: boolean;

  constructor(config: {
    frontend: string;
    architecture: 'monolith' | 'microfrontend';
    framework: 'vue' | 'react' | 'angular';
    collectorUrl?: string;
    enabled?: boolean;
  }) {
    this.frontend = config.frontend;
    this.architecture = config.architecture;
    this.framework = config.framework;
    this.collectorUrl = config.collectorUrl || 'http://localhost:5000';
    this.enabled = config.enabled !== false;
    this.sessionId = this.generateSessionId();
  }

  /**
   * Gera ID único para a sessão
   */
  private generateSessionId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Registra uma métrica Web Vital
   */
  public logWebVital(metric: PerformanceMetric): void {
    if (!this.enabled) return;

    const metricName = metric.name.toLowerCase() as keyof PerformanceLog['metrics'];
    this.metrics[metricName] = metric.value;

    console.log(`[Performance] ${metric.name}: ${metric.value.toFixed(2)}ms (${metric.rating})`);
  }

  /**
   * Coleta métricas do Navigation Timing API
   */
  public collectNavigationTiming(): void {
    if (!this.enabled) return;
    if (typeof window === 'undefined' || !window.performance) return;

    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    
    if (navigation) {
      this.metrics.domContentLoaded = navigation.domContentLoadedEventEnd - navigation.fetchStart;
      this.metrics.loadComplete = navigation.loadEventEnd - navigation.fetchStart;
      this.metrics.domInteractive = navigation.domInteractive - navigation.fetchStart;
      this.metrics.ttfb = navigation.responseStart - navigation.requestStart;
    }
  }

  /**
   * Coleta métricas de recursos (Resource Timing)
   */
  public collectResourceTiming(): void {
    if (!this.enabled) return;
    if (typeof window === 'undefined' || !window.performance) return;

    const resources = performance.getEntriesByType('resource');
    
    this.metrics.resourceCount = resources.length;
    this.metrics.totalTransferSize = resources.reduce((total, resource: any) => {
      return total + (resource.transferSize || 0);
    }, 0);
  }

  /**
   * Calcula Time to Interactive (aproximado)
   */
  public calculateTTI(): void {
    if (!this.enabled) return;
    if (typeof window === 'undefined' || !window.performance) return;

    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    
    if (navigation) {
      // TTI aproximado: quando o domInteractive acontece + long tasks terminam
      this.metrics.timeToInteractive = navigation.domInteractive - navigation.fetchStart;
    }
  }

  /**
   * Calcula Total Blocking Time (aproximado)
   */
  public calculateTBT(): void {
    if (!this.enabled) return;
    if (typeof window === 'undefined' || !window.performance) return;

    // TBT seria a soma de long tasks > 50ms
    // Aqui fazemos uma aproximação simples
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    
    if (navigation) {
      const scriptDuration = navigation.domContentLoadedEventStart - navigation.domInteractive;
      this.metrics.totalBlockingTime = Math.max(0, scriptDuration - 50);
    }
  }

  /**
   * Envia todas as métricas coletadas para o servidor
   */
  public async sendMetrics(): Promise<void> {
    if (!this.enabled) return;

    const log: PerformanceLog = {
      timestamp: Date.now(),
      frontend: this.frontend,
      architecture: this.architecture,
      framework: this.framework,
      sessionId: this.sessionId,
      metrics: this.metrics,
      url: window.location.href,
      userAgent: navigator.userAgent
    };

    try {
      const response = await fetch(`${this.collectorUrl}/metrics`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(log)
      });

      if (!response.ok) {
        console.warn('[Performance] Failed to send metrics:', response.statusText);
      } else {
        console.log('[Performance] Metrics sent successfully');
      }
    } catch (error) {
      // Silently fail if collector is not available
      console.warn('[Performance] Metrics collector not available:', error);
      
      // Fallback: save to localStorage for manual collection
      this.saveToLocalStorage(log);
    }
  }

  /**
   * Salva métricas no localStorage como fallback
   */
  private saveToLocalStorage(log: PerformanceLog): void {
    try {
      const key = `perf-${this.frontend}-${Date.now()}`;
      localStorage.setItem(key, JSON.stringify(log));
      console.log('[Performance] Metrics saved to localStorage:', key);
    } catch (error) {
      console.error('[Performance] Failed to save to localStorage:', error);
    }
  }

  /**
   * Coleta todas as métricas disponíveis
   */
  public collectAllMetrics(): void {
    if (!this.enabled) return;

    this.collectNavigationTiming();
    this.collectResourceTiming();
    this.calculateTTI();
    this.calculateTBT();
  }

  /**
   * Obtém o log completo atual
   */
  public getLog(): PerformanceLog {
    return {
      timestamp: Date.now(),
      frontend: this.frontend,
      architecture: this.architecture,
      framework: this.framework,
      sessionId: this.sessionId,
      metrics: this.metrics,
      url: window.location.href,
      userAgent: navigator.userAgent
    };
  }

  /**
   * Limpa as métricas coletadas
   */
  public clear(): void {
    this.metrics = {};
    this.sessionId = this.generateSessionId();
  }

  /**
   * Habilita/desabilita o logger
   */
  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }
}

// Singleton instance
let loggerInstance: PerformanceLogger | null = null;

/**
 * Inicializa o Performance Logger
 */
export function initPerformanceLogger(config: {
  frontend: string;
  architecture: 'monolith' | 'microfrontend';
  framework: 'vue' | 'react' | 'angular';
  collectorUrl?: string;
  enabled?: boolean;
}): PerformanceLogger {
  if (loggerInstance) {
    console.warn('[Performance] Logger already initialized');
    return loggerInstance;
  }

  loggerInstance = new PerformanceLogger(config);
  
  // Auto-collect on load
  if (typeof window !== 'undefined') {
    window.addEventListener('load', () => {
      setTimeout(() => {
        loggerInstance?.collectAllMetrics();
      }, 1000); // Wait 1s after load for metrics to stabilize
    });
  }

  return loggerInstance;
}

/**
 * Obtém a instância do logger
 */
export function getPerformanceLogger(): PerformanceLogger | null {
  return loggerInstance;
}

export default PerformanceLogger;
