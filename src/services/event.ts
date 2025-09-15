// @ts-nocheck
import { EventEmitter2 } from "eventemitter2";

export class EventsService implements Service {
  public emitter: EventEmitter2 | null = null;

  constructor(
    private logger: Logger,
    private config: Config
  ) {}

  async initialize(): Promise<void> {
    if (this.emitter) {
      this.logger.warn("Events service already initialized");
      return;
    }

    this.emitter = new EventEmitter2({
      wildcard: true,
      delimiter: ".",
      newListener: false,
      maxListeners: 20,
    });

    this.emitter.onAny((event, ...args) => {
      if (this.config.nodeEnv === "development") {
        this.logger.debug(`Event emitted: ${event}`, args);
      }
    });

    this.logger.info("Events service initialized ✓");
  }

  async destroy(): Promise<void> {
    if (this.emitter) {
      this.emitter.removeAllListeners();
      this.emitter = null;
      this.logger.info("Events service disconnected");
    }
  }

  async healthCheck(): Promise<boolean> {
    return this.emitter !== null;
  }

  emit(event: string, ...args: any[]): boolean {
    if (!this.emitter) throw new Error("Events service not initialized");
    return this.emitter.emit(event, ...args);
  }

  on(event: string, listener: (...args: any[]) => void): void {
    if (!this.emitter) throw new Error("Events service not initialized");
    this.emitter.on(event, listener);
  }

  off(event: string, listener: (...args: any[]) => void): void {
    if (!this.emitter) throw new Error("Events service not initialized");
    this.emitter.off(event, listener);
  }

  once(event: string, listener: (...args: any[]) => void): void {
    if (!this.emitter) throw new Error("Events service not initialized");
    this.emitter.once(event, listener);
  }
}
