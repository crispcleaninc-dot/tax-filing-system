/**
 * Generate a unique correlation ID for request tracking
 */
export function generateCorrelationId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 15)}`;
}

/**
 * Storage for correlation context across async operations
 */
class CorrelationStorage {
  private currentId: string | null = null;

  set(id: string) {
    this.currentId = id;
  }

  get(): string {
    if (!this.currentId) {
      this.currentId = generateCorrelationId();
    }
    return this.currentId;
  }

  clear() {
    this.currentId = null;
  }
}

export const correlationStorage = new CorrelationStorage();
