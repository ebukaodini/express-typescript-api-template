import { PrismaClient } from "@prisma/client";
import UserDto from "./user.dto";
import User from "./user.entity";
import { DatabaseService } from "@/services/database";

export default class UserRepo {
  protected db: PrismaClient;

  constructor(private database: DatabaseService) {
    this.db = this.database.db;
  }

  async create(user: UserDto): Promise<User> {
    try {
      return await this.db.user.create({
        data: user,
      });
    } catch (error: any) {
      throw error;
    }
  }

  async findAll(): Promise<User[]> {
    try {
      return await this.db.user.findMany();
    } catch (error: any) {
      throw error;
    }
  }

  async userNameExists(name: any): Promise<User> {
    try {
      return await this.db.user.findFirst({
        where: { name: name },
      });
    } catch (error: any) {
      throw error;
    }
  }

  async findOne(userId: any): Promise<User> {
    try {
      return await this.db.user.findFirstOrThrow({
        where: { id: userId },
      });
    } catch (error: any) {
      throw error;
    }
  }

  async update(userId: User["id"], user: UserDto): Promise<User> {
    try {
      return await this.db.user.update({
        data: user,
        where: { id: userId },
      });
    } catch (error: any) {
      throw error;
    }
  }

  async delete(userId: User["id"]): Promise<User> {
    try {
      return await this.db.user.delete({ where: { id: userId } });
    } catch (error: any) {
      throw error;
    }
  }
}
