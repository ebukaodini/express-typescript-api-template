// @ts-nocheck
import multer from "multer";
import path from "path";
import fs from "fs/promises";

export class FileUploadService implements Service {
  public upload: multer.Multer | null = null;
  private uploadDir: string = "";

  constructor(
    private logger: Logger,
    private config: Config
  ) {}

  async initialize(): Promise<void> {
    if (this.upload) {
      this.logger.warn("File upload service already initialized");
      return;
    }

    this.uploadDir = this.config.fileUpload.uploadDir;

    // Ensure upload directory exists
    try {
      await fs.access(this.uploadDir);
    } catch {
      await fs.mkdir(this.uploadDir, { recursive: true });
    }

    const storage = multer.diskStorage({
      destination: (req, file, cb) => {
        cb(null, this.uploadDir);
      },
      filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
        cb(
          null,
          file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname)
        );
      },
    });

    this.upload = multer({
      storage,
      limits: {
        fileSize: this.config.fileUpload.maxFileSize,
        files: this.config.fileUpload.maxFiles,
      },
      fileFilter: (req, file, cb) => {
        if (this.config.fileUpload.allowedMimeTypes.includes(file.mimetype)) {
          cb(null, true);
        } else {
          cb(new Error(`File type ${file.mimetype} not allowed`));
        }
      },
    });

    this.logger.info("File upload service initialized ✓");
  }

  async destroy(): Promise<void> {
    this.upload = null;
    this.logger.info("File upload service disconnected");
  }

  async healthCheck(): Promise<boolean> {
    if (!this.upload) {
      this.logger.error("File upload service not initialized");
      return false;
    }

    try {
      await fs.access(this.uploadDir);
      return true;
    } catch (error) {
      this.logger.error("File upload service health check failed:", error);
      return false;
    }
  }

  single(fieldName: string) {
    if (!this.upload) throw new Error("File upload service not initialized");
    return this.upload.single(fieldName);
  }

  array(fieldName: string, maxCount?: number) {
    if (!this.upload) throw new Error("File upload service not initialized");
    return this.upload.array(fieldName, maxCount);
  }

  fields(fields: multer.Field[]) {
    if (!this.upload) throw new Error("File upload service not initialized");
    return this.upload.fields(fields);
  }

  async deleteFile(filename: string): Promise<void> {
    const filePath = path.join(this.uploadDir, filename);
    try {
      await fs.unlink(filePath);
    } catch (error) {
      this.logger.error(`Failed to delete file ${filename}:`, error);
      throw error;
    }
  }
}
