// @ts-nocheck
import session from "express-session";
import connectRedis from "connect-redis";
import { Redis } from "ioredis";

export class SessionService implements Service {
  public middleware: session.RequestHandler | null = null;
  private redisClient: Redis | null = null;

  constructor(
    private logger: Logger,
    private config: Config
  ) {}

  async initialize(): Promise<void> {
    if (this.middleware) {
      this.logger.warn("Session service already initialized");
      return;
    }

    this.redisClient = new Redis(this.config.session.redisUrl);

    const RedisStore = connectRedis(session);

    this.middleware = session({
      store: new RedisStore({ client: this.redisClient }),
      secret: this.config.session.secret,
      name: this.config.session.name,
      resave: false,
      saveUninitialized: false,
      rolling: true,
      cookie: {
        secure: this.config.nodeEnv === "production",
        httpOnly: true,
        maxAge: this.config.session.maxAge,
        sameSite: "strict",
      },
    });

    this.logger.info("Session service initialized ✓");
  }

  async destroy(): Promise<void> {
    if (this.redisClient) {
      await this.redisClient.quit();
      this.redisClient = null;
    }
    this.middleware = null;
    this.logger.info("Session service disconnected");
  }

  async healthCheck(): Promise<boolean> {
    if (!this.redisClient) {
      this.logger.error("Session service not initialized");
      return false;
    }

    try {
      await this.redisClient.ping();
      return true;
    } catch (error) {
      this.logger.error("Session service health check failed:", error);
      return false;
    }
  }

  getMiddleware(): session.RequestHandler {
    if (!this.middleware) throw new Error("Session service not initialized");
    return this.middleware;
  }
}
