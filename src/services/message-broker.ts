// @ts-nocheck
import amqp from "amqplib";
import { Logger } from "winston";
import { Config } from "@/bootstrap/config";
import { Service } from "@/app/service-registry";

export type queueType = {
  connection: amqp.ChannelModel;
  publishChannel: amqp.Channel;
  consumeChannels: Map<any, any>;
};

export class MessageBrokerService implements Service {
  private queue: queueType | null = null;

  constructor(
    private logger: Logger,
    private config: Config
  ) {}

  async initialize(): Promise<void> {
    if (this.queue) {
      this.logger.warn("Queue already connected");
      return;
    }

    const connection = await amqp.connect(this.config.queue.url!);
    const publishChannel = await connection.createChannel();
    const consumeChannels = new Map();

    this.queue = {
      connection,
      publishChannel,
      consumeChannels,
    };

    this.logger.info("Queue connected ✓");
  }

  async destroy(): Promise<void> {
    if (this.queue) {
      for (const channel of this.queue.consumeChannels.values()) {
        await channel.close();
      }
      await this.queue.publishChannel.close();
      await this.queue.connection.close();
      this.queue = null;
    }
  }

  async healthCheck(): Promise<boolean> {
    if (!this.queue) {
      this.logger.error("Queue not connected");
      return false;
    }

    try {
      let check = false;

      this.queue.connection.once("health", (e) => (check = true));
      this.queue.connection.emit("health");

      return check;
    } catch (error) {
      this.logger.error("Queue health check failed:", error);
      return false;
    }
  }
}
