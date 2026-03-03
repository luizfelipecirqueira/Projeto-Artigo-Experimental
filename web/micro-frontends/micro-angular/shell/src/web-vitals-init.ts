/**
 * Web Vitals Initialization for Angular
 * Expor funções do web-vitals globalmente para uso pelo Cypress
 */

import { onCLS, onFCP, onLCP, onFID, onTTFB } from 'web-vitals';

// Disponibilizar Web Vitals globalmente
(window as any).webVitals = { onCLS, onFCP, onLCP, onFID, onTTFB };

// Log opcional das métricas
onCLS((metric) => console.log('CLS:', metric.value));
onFCP((metric) => console.log('FCP:', metric.value));
onLCP((metric) => console.log('LCP:', metric.value));
onFID((metric) => console.log('FID:', metric.value));
onTTFB((metric) => console.log('TTFB:', metric.value));
