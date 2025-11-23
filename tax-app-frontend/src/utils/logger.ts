import type { LogEntry, CorrelationContext } from '@/types';

class Logger {
  private correlationContext: CorrelationContext | null = null;

  setCorrelationContext(context: CorrelationContext) {
    this.correlationContext = context;
  }

  clearCorrelationContext() {
    this.correlationContext = null;
  }

  private log(level: LogEntry['level'], message: string, context?: Record<string, unknown>) {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      correlationId: this.correlationContext?.correlationId,
      context: {
        ...context,
        userId: this.correlationContext?.userId,
      },
    };

    // Structured logging - can be sent to logging service
    const logMethod = level === 'error' ? console.error : level === 'warn' ? console.warn : console.log;

    if (import.meta.env.DEV) {
      logMethod(`[${level.toUpperCase()}]`, message, entry);
    } else {
      // In production, send to logging service
      logMethod(JSON.stringify(entry));
    }

    // Could send to external logging service here
    this.sendToLoggingService(entry);
  }

  private sendToLoggingService(entry: LogEntry) {
    // Placeholder for sending to external logging service
    // In production, this would send to CloudWatch, Datadog, etc.
    if (!import.meta.env.DEV) {
      // Example: fetch('/api/logs', { method: 'POST', body: JSON.stringify(entry) })
    }
  }

  debug(message: string, context?: Record<string, unknown>) {
    this.log('debug', message, context);
  }

  info(message: string, context?: Record<string, unknown>) {
    this.log('info', message, context);
  }

  warn(message: string, context?: Record<string, unknown>) {
    this.log('warn', message, context);
  }

  error(message: string, error?: Error | unknown, context?: Record<string, unknown>) {
    this.log('error', message, {
      ...context,
      error: error instanceof Error ? {
        name: error.name,
        message: error.message,
        stack: error.stack,
      } : error,
    });
  }
}

export const logger = new Logger();
