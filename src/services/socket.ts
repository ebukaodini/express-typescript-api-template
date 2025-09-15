// @ts-nocheck
import { Server as HttpServer } from "http";
import { Server as SocketIOServer } from "socket.io";

export class SocketService implements Service {
  public io: SocketIOServer | null = null;

  constructor(
    private logger: Logger,
    private config: Config
  ) {}

  async initialize(httpServer: HttpServer): Promise<void> {
    if (this.io) {
      this.logger.warn("Socket service already initialized");
      return;
    }

    this.io = new SocketIOServer(httpServer, {
      cors: {
        origin: this.config.socket.corsOrigins,
        methods: ["GET", "POST"],
        credentials: true,
      },
      pingTimeout: 60000,
      pingInterval: 25000,
    });

    this.io.on("connection", (socket) => {
      this.logger.info(`Socket connected: ${socket.id}`);

      socket.on("disconnect", (reason) => {
        this.logger.info(
          `Socket disconnected: ${socket.id}, reason: ${reason}`
        );
      });
    });

    this.logger.info("Socket service initialized ✓");
  }

  async destroy(): Promise<void> {
    if (this.io) {
      this.io.close();
      this.io = null;
      this.logger.info("Socket service disconnected");
    }
  }

  async healthCheck(): Promise<boolean> {
    return this.io !== null;
  }

  emit(event: string, data: any): void {
    if (!this.io) throw new Error("Socket service not initialized");
    this.io.emit(event, data);
  }

  to(room: string): any {
    if (!this.io) throw new Error("Socket service not initialized");
    return this.io.to(room);
  }
}
