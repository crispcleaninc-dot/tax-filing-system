import type { Metric } from '@/types';

class MetricsCollector {
  private metrics: Metric[] = [];
  private flushInterval = 30000; // 30 seconds
  private intervalId: number | null = null;

  constructor() {
    if (!import.meta.env.DEV) {
      this.startAutoFlush();
    }
  }

  private startAutoFlush() {
    this.intervalId = window.setInterval(() => {
      this.flush();
    }, this.flushInterval);
  }

  stopAutoFlush() {
    if (this.intervalId) {
      window.clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  record(name: string, value: number, tags?: Record<string, string>) {
    const metric: Metric = {
      name,
      value,
      timestamp: new Date().toISOString(),
      tags,
    };

    this.metrics.push(metric);

    // Log in dev mode
    if (import.meta.env.DEV) {
      console.log('[METRIC]', metric);
    }
  }

  increment(name: string, tags?: Record<string, string>) {
    this.record(name, 1, tags);
  }

  timing(name: string, duration: number, tags?: Record<string, string>) {
    this.record(`${name}.duration`, duration, tags);
  }

  private async flush() {
    if (this.metrics.length === 0) return;

    const metricsToSend = [...this.metrics];
    this.metrics = [];

    try {
      // Send to metrics service (CloudWatch, Datadog, etc.)
      // await fetch('/api/metrics', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(metricsToSend),
      // });

      if (import.meta.env.DEV) {
        console.log('[METRICS FLUSH]', metricsToSend);
      }
    } catch (error) {
      console.error('Failed to flush metrics:', error);
      // Re-add failed metrics
      this.metrics.unshift(...metricsToSend);
    }
  }
}

export const metrics = new MetricsCollector();

// Utility to measure function execution time
export function measurePerformance<T>(
  name: string,
  fn: () => T,
  tags?: Record<string, string>
): T {
  const start = performance.now();
  try {
    const result = fn();
    const duration = performance.now() - start;
    metrics.timing(name, duration, tags);
    return result;
  } catch (error) {
    const duration = performance.now() - start;
    metrics.timing(name, duration, { ...tags, error: 'true' });
    throw error;
  }
}

// Async version
export async function measurePerformanceAsync<T>(
  name: string,
  fn: () => Promise<T>,
  tags?: Record<string, string>
): Promise<T> {
  const start = performance.now();
  try {
    const result = await fn();
    const duration = performance.now() - start;
    metrics.timing(name, duration, tags);
    return result;
  } catch (error) {
    const duration = performance.now() - start;
    metrics.timing(name, duration, { ...tags, error: 'true' });
    throw error;
  }
}
