// @ts-nocheck
import nodemailer, { Transporter } from "nodemailer";
import { SentMessageInfo } from "nodemailer/lib/smtp-transport";

interface EmailOptions {
  to: string | string[];
  subject: string;
  text?: string;
  html?: string;
  from?: string;
  attachments?: Array<{
    filename: string;
    content: Buffer | string;
    contentType?: string;
  }>;
}

export class EmailService implements Service {
  public transporter: Transporter | null = null;

  constructor(
    private logger: Logger,
    private config: Config
  ) {}

  async initialize(): Promise<void> {
    if (this.transporter) {
      this.logger.warn("Email service already initialized");
      return;
    }

    if (this.config.nodeEnv === "development") {
      // Use Ethereal for development
      const testAccount = await nodemailer.createTestAccount();
      this.transporter = nodemailer.createTransporter({
        host: "smtp.ethereal.email",
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      });
      this.logger.info("Email service initialized (Development) ✓");
    } else {
      // Production configuration
      this.transporter = nodemailer.createTransporter({
        host: this.config.email.host,
        port: this.config.email.port,
        secure: this.config.email.secure,
        auth: {
          user: this.config.email.user,
          pass: this.config.email.pass,
        },
      });
      this.logger.info("Email service initialized (Production) ✓");
    }
  }

  async destroy(): Promise<void> {
    if (this.transporter) {
      this.transporter.close();
      this.transporter = null;
      this.logger.info("Email service disconnected");
    }
  }

  async healthCheck(): Promise<boolean> {
    if (!this.transporter) {
      this.logger.error("Email service not initialized");
      return false;
    }

    try {
      await this.transporter.verify();
      return true;
    } catch (error) {
      this.logger.error("Email service health check failed:", error);
      return false;
    }
  }

  async sendMail(options: EmailOptions): Promise<SentMessageInfo> {
    if (!this.transporter) throw new Error("Email service not initialized");

    const mailOptions = {
      from: options.from || this.config.email.from,
      to: Array.isArray(options.to) ? options.to.join(", ") : options.to,
      subject: options.subject,
      text: options.text,
      html: options.html,
      attachments: options.attachments,
    };

    const info = await this.transporter.sendMail(mailOptions);

    if (this.config.nodeEnv === "development") {
      this.logger.info("Preview URL: " + nodemailer.getTestMessageUrl(info));
    }

    return info;
  }
}
