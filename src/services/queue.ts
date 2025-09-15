// @ts-nocheck
import Bull from "bull";

export class QueueService implements Service {
  private queues: Map<string, Bull.Queue> = new Map();

  constructor(
    private logger: Logger,
    private config: Config
  ) {}

  async initialize(): Promise<void> {
    // Queues will be created on demand
    this.logger.info("Queue service initialized ✓");
  }

  async destroy(): Promise<void> {
    for (const [name, queue] of this.queues) {
      await queue.close();
      this.logger.info(`Queue ${name} closed`);
    }
    this.queues.clear();
    this.logger.info("Queue service disconnected");
  }

  async healthCheck(): Promise<boolean> {
    try {
      // Check if we can connect to Redis
      const testQueue = this.getQueue("health-check");
      await testQueue.isReady();
      return true;
    } catch (error) {
      this.logger.error("Queue service health check failed:", error);
      return false;
    }
  }

  getQueue(name: string): Bull.Queue {
    if (!this.queues.has(name)) {
      const queue = new Bull(name, this.config.queue.redisUrl, {
        defaultJobOptions: {
          removeOnComplete: 10,
          removeOnFail: 50,
          attempts: 3,
          backoff: {
            type: "exponential",
            delay: 2000,
          },
        },
      });

      queue.on("error", (error) => {
        this.logger.error(`Queue ${name} error:`, error);
      });

      this.queues.set(name, queue);
    }

    return this.queues.get(name)!;
  }

  async addJob(
    queueName: string,
    jobName: string,
    data: any,
    options?: Bull.JobOptions
  ): Promise<Bull.Job> {
    const queue = this.getQueue(queueName);
    return queue.add(jobName, data, options);
  }

  process(
    queueName: string,
    processor: Bull.ProcessCallbackFunction<any>
  ): void {
    const queue = this.getQueue(queueName);
    queue.process(processor);
  }
}
