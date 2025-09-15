// @ts-nocheck
import cron from "node-cron";

interface ScheduledTask {
  name: string;
  schedule: string;
  task: () => void | Promise<void>;
  options?: cron.ScheduleOptions;
}

export class ScheduleService implements Service {
  private tasks: Map<string, cron.ScheduledTask> = new Map();

  constructor(
    private logger: Logger,
    private config: Config
  ) {}

  async initialize(): Promise<void> {
    this.logger.info("Schedule service initialized ✓");
  }

  async destroy(): Promise<void> {
    for (const [name, task] of this.tasks) {
      task.destroy();
      this.logger.info(`Scheduled task ${name} destroyed`);
    }
    this.tasks.clear();
    this.logger.info("Schedule service disconnected");
  }

  async healthCheck(): Promise<boolean> {
    return true; // Always healthy as it's just an in-memory scheduler
  }

  schedule(
    name: string,
    cronExpression: string,
    taskFunction: () => void | Promise<void>,
    options?: cron.ScheduleOptions
  ): void {
    if (this.tasks.has(name)) {
      this.logger.warn(`Task ${name} already exists, destroying previous one`);
      this.unschedule(name);
    }

    const task = cron.schedule(
      cronExpression,
      async () => {
        try {
          this.logger.info(`Running scheduled task: ${name}`);
          await taskFunction();
        } catch (error) {
          this.logger.error(`Error in scheduled task ${name}:`, error);
        }
      },
      {
        scheduled: false,
        ...options,
      }
    );

    this.tasks.set(name, task);
    task.start();
    this.logger.info(
      `Scheduled task ${name} registered with cron: ${cronExpression}`
    );
  }

  unschedule(name: string): boolean {
    const task = this.tasks.get(name);
    if (task) {
      task.destroy();
      this.tasks.delete(name);
      this.logger.info(`Scheduled task ${name} unscheduled`);
      return true;
    }
    return false;
  }

  start(name: string): boolean {
    const task = this.tasks.get(name);
    if (task) {
      task.start();
      return true;
    }
    return false;
  }

  stop(name: string): boolean {
    const task = this.tasks.get(name);
    if (task) {
      task.stop();
      return true;
    }
    return false;
  }

  getTasks(): string[] {
    return Array.from(this.tasks.keys());
  }
}
