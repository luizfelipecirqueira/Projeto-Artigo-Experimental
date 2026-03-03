/**
 * Event Tracker - Rastreamento de comunicação entre módulos
 * 
 * Mede latência de eventos customizados e comunicação entre MFEs
 * Registra perda de mensagens e consistência de estado
 */

export interface EventMetric {
  eventName: string;
  emittedAt: number;
  receivedAt?: number;
  latency?: number;
  payload?: any;
  source?: string;
  destination?: string;
  lost?: boolean;
}

export interface EventLog {
  timestamp: number;
  frontend: string;
  sessionId: string;
  events: EventMetric[];
  statistics: {
    totalEvents: number;
    averageLatency: number;
    minLatency: number;
    maxLatency: number;
    lostEvents: number;
    lossRate: number;
  };
}

class EventTracker {
  private frontend: string;
  private sessionId: string;
  private collectorUrl: string;
  private enabled: boolean;
  private events: Map<string, EventMetric> = new Map();
  private completedEvents: EventMetric[] = [];
  private eventTimeout: number = 5000; // 5s timeout

  constructor(config: {
    frontend: string;
    collectorUrl?: string;
    enabled?: boolean;
    eventTimeout?: number;
  }) {
    this.frontend = config.frontend;
    this.sessionId = this.generateSessionId();
    this.collectorUrl = config.collectorUrl || 'http://localhost:5000';
    this.enabled = config.enabled !== false;
    this.eventTimeout = config.eventTimeout || 5000;
  }

  private generateSessionId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Registra emissão de um evento
   */
  public trackEventEmit(
    eventName: string,
    payload?: any,
    source?: string
  ): string {
    if (!this.enabled) return '';

    const eventId = `${eventName}-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
    const metric: EventMetric = {
      eventName,
      emittedAt: performance.now(),
      payload,
      source: source || this.frontend
    };

    this.events.set(eventId, metric);

    // Auto-mark as lost after timeout
    setTimeout(() => {
      if (this.events.has(eventId)) {
        const event = this.events.get(eventId)!;
        event.lost = true;
        this.completedEvents.push(event);
        this.events.delete(eventId);
        console.warn(`[EventTracker] Event timeout: ${eventName}`);
      }
    }, this.eventTimeout);

    console.log(`[EventTracker] Event emitted: ${eventName}`, { eventId, source });
    
    return eventId;
  }

  /**
   * Registra recepção de um evento
   */
  public trackEventReceive(
    eventName: string,
    eventId?: string,
    destination?: string
  ): void {
    if (!this.enabled) return;

    const receivedAt = performance.now();

    // Se temos o eventId, podemos calcular latência precisa
    if (eventId && this.events.has(eventId)) {
      const metric = this.events.get(eventId)!;
      metric.receivedAt = receivedAt;
      metric.latency = receivedAt - metric.emittedAt;
      metric.destination = destination || this.frontend;
      metric.lost = false;

      this.completedEvents.push(metric);
      this.events.delete(eventId);

      console.log(`[EventTracker] Event received: ${eventName}`, {
        latency: metric.latency?.toFixed(2),
        destination
      });
    } else {
      // Evento recebido sem tracking de emissão (pode ser de outro módulo)
      const metric: EventMetric = {
        eventName,
        emittedAt: 0,
        receivedAt,
        destination: destination || this.frontend
      };
      this.completedEvents.push(metric);
      
      console.log(`[EventTracker] External event received: ${eventName}`);
    }
  }

  /**
   * Cria um wrapper para CustomEvent com tracking automático
   */
  public createTrackedEvent<T = any>(
    eventName: string,
    detail?: T,
    options?: CustomEventInit
  ): { event: CustomEvent<T>; eventId: string } {
    const eventId = this.trackEventEmit(eventName, detail, this.frontend);
    
    const event = new CustomEvent(eventName, {
      ...options,
      detail: {
        ...detail,
        __eventId: eventId,
        __source: this.frontend,
        __timestamp: performance.now()
      }
    });

    return { event, eventId };
  }

  /**
   * Wrapper para addEventListener com tracking automático
   */
  public addTrackedListener(
    target: EventTarget,
    eventName: string,
    listener: (event: Event) => void,
    options?: AddEventListenerOptions
  ): void {
    const wrappedListener = (event: Event) => {
      const customEvent = event as CustomEvent;
      const detail = customEvent.detail;
      
      // Se o evento tem tracking info, registra recepção
      if (detail && detail.__eventId) {
        this.trackEventReceive(eventName, detail.__eventId, this.frontend);
      } else {
        this.trackEventReceive(eventName, undefined, this.frontend);
      }

      // Chama o listener original
      listener(event);
    };

    target.addEventListener(eventName, wrappedListener, options);
  }

  /**
   * Calcula estatísticas dos eventos rastreados
   */
  public calculateStatistics(): EventLog['statistics'] {
    const eventsWithLatency = this.completedEvents.filter(e => e.latency !== undefined);
    const latencies = eventsWithLatency.map(e => e.latency!);
    const lostEvents = this.completedEvents.filter(e => e.lost === true);

    return {
      totalEvents: this.completedEvents.length,
      averageLatency: latencies.length > 0 
        ? latencies.reduce((a, b) => a + b, 0) / latencies.length 
        : 0,
      minLatency: latencies.length > 0 ? Math.min(...latencies) : 0,
      maxLatency: latencies.length > 0 ? Math.max(...latencies) : 0,
      lostEvents: lostEvents.length,
      lossRate: this.completedEvents.length > 0 
        ? (lostEvents.length / this.completedEvents.length) * 100 
        : 0
    };
  }

  /**
   * Obtém o log completo
   */
  public getLog(): EventLog {
    return {
      timestamp: Date.now(),
      frontend: this.frontend,
      sessionId: this.sessionId,
      events: [...this.completedEvents],
      statistics: this.calculateStatistics()
    };
  }

  /**
   * Envia métricas para o collector
   */
  public async sendMetrics(): Promise<void> {
    if (!this.enabled) return;
    if (this.completedEvents.length === 0) {
      console.log('[EventTracker] No events to send');
      return;
    }

    const log = this.getLog();

    try {
      const response = await fetch(`${this.collectorUrl}/events`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(log)
      });

      if (!response.ok) {
        console.warn('[EventTracker] Failed to send metrics:', response.statusText);
      } else {
        console.log('[EventTracker] Metrics sent successfully', {
          events: log.events.length,
          avgLatency: log.statistics.averageLatency.toFixed(2)
        });
      }
    } catch (error) {
      console.warn('[EventTracker] Collector not available:', error);
      this.saveToLocalStorage(log);
    }
  }

  /**
   * Salva no localStorage como fallback
   */
  private saveToLocalStorage(log: EventLog): void {
    try {
      const key = `events-${this.frontend}-${Date.now()}`;
      localStorage.setItem(key, JSON.stringify(log));
      console.log('[EventTracker] Metrics saved to localStorage:', key);
    } catch (error) {
      console.error('[EventTracker] Failed to save to localStorage:', error);
    }
  }

  /**
   * Limpa eventos rastreados
   */
  public clear(): void {
    this.events.clear();
    this.completedEvents = [];
    this.sessionId = this.generateSessionId();
  }

  /**
   * Habilita/desabilita o tracker
   */
  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  /**
   * Obtém eventos pendentes (ainda não recebidos)
   */
  public getPendingEvents(): EventMetric[] {
    return Array.from(this.events.values());
  }

  /**
   * Obtém eventos completos
   */
  public getCompletedEvents(): EventMetric[] {
    return [...this.completedEvents];
  }
}

// Singleton instance
let trackerInstance: EventTracker | null = null;

/**
 * Inicializa o Event Tracker
 */
export function initEventTracker(config: {
  frontend: string;
  collectorUrl?: string;
  enabled?: boolean;
  eventTimeout?: number;
}): EventTracker {
  if (trackerInstance) {
    console.warn('[EventTracker] Tracker already initialized');
    return trackerInstance;
  }

  trackerInstance = new EventTracker(config);

  // Auto-send metrics before page unload
  if (typeof window !== 'undefined') {
    window.addEventListener('beforeunload', () => {
      trackerInstance?.sendMetrics();
    });
  }

  return trackerInstance;
}

/**
 * Obtém a instância do tracker
 */
export function getEventTracker(): EventTracker | null {
  return trackerInstance;
}

/**
 * Helper: Emite evento rastreado globalmente
 */
export function emitTrackedEvent<T = any>(
  eventName: string,
  detail?: T,
  options?: CustomEventInit
): string {
  const tracker = getEventTracker();
  if (!tracker) {
    console.warn('[EventTracker] Not initialized, emitting untracked event');
    window.dispatchEvent(new CustomEvent(eventName, { detail, ...options }));
    return '';
  }

  const { event, eventId } = tracker.createTrackedEvent(eventName, detail, options);
  window.dispatchEvent(event);
  return eventId;
}

/**
 * Helper: Adiciona listener rastreado globalmente
 */
export function onTrackedEvent(
  eventName: string,
  listener: (event: Event) => void,
  options?: AddEventListenerOptions
): void {
  const tracker = getEventTracker();
  if (!tracker) {
    console.warn('[EventTracker] Not initialized, adding untracked listener');
    window.addEventListener(eventName, listener, options);
    return;
  }

  tracker.addTrackedListener(window, eventName, listener, options);
}

export default EventTracker;
