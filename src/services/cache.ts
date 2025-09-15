import Redis from "ioredis";
import { Config } from "@/bootstrap/config";
import { Logger } from "winston";
import { Service } from "@/app/service-registry";

export class CacheService implements Service {
  public client: Redis | null = null;

  constructor(
    private logger: Logger,
    private config: Config
  ) {}

  async initialize(): Promise<void> {
    if (this.client) {
      this.logger.warn("Cache already connected");
      return;
    }

    this.client = new Redis(this.config.cache.url, {
      connectionName: this.config.appName.concat("-cache"),
      maxRetriesPerRequest: 3,
      lazyConnect: true,
      retryStrategy: (times) => Math.min(times, 100),
    });

    this.client.on("error", (error) => {
      this.logger.error("Redis connection error:", error);
    });

    this.client.on("ready", () => {
      this.logger.info("Cache connected ✓");
    });

    await this.client.connect();
  }

  async destroy(): Promise<void> {
    if (this.client) {
      await this.client.quit();
      this.client = null;
      this.logger.info("Cache disconnected");
    }
  }

  async healthCheck(): Promise<boolean> {
    if (!this.client) {
      this.logger.error("Cache not connected");
      return false;
    }

    try {
      await this.client.ping();
      return true;
    } catch (error) {
      this.logger.error("Cache health check failed:", error);
      return false;
    }
  }

  async get(key: string): Promise<string | null> {
    if (!this.client) throw new Error("Cache not initialized");
    return this.client.get(key);
  }

  async set(key: string, value: string, ttl?: number): Promise<void> {
    if (!this.client) throw new Error("Cache not initialized");
    if (ttl) {
      await this.client.setex(key, ttl, value);
    } else {
      await this.client.set(key, value);
    }
  }

  async del(key: string): Promise<void> {
    if (!this.client) throw new Error("Cache not initialized");
    await this.client.del(key);
  }

  async flush(): Promise<void> {
    if (!this.client) throw new Error("Cache not initialized");
    await this.client.flushall();
  }
}
