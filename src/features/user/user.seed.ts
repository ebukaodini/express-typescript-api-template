import { PrismaClient } from "@prisma/client";
import { Seeder, SeedEnv } from "@/bootstrap/seeders";
import logger from "@/middlewares/logger";

export default class UserSeeder implements Seeder {
  seeds = {
    development: [
      {
        id: 1,
        name: "John Doe",
      },
      {
        id: 2,
        name: "Jane Smith",
      },
    ],
    production: [
      {
        id: 1,
        name: "Admin User",
      },
    ],
  };

  async seed(db: PrismaClient, environment: SeedEnv) {
    try {
      const users = this.seeds[environment];
      if (!users) return;

      // seed users
      if ((await db.user.count()) === 0) {
        await db.user.createMany({
          data: users,
        });

        logger.info("Users seeded!");
      }
    } catch (error) {
      logger.info("Users not seeded!");
      throw error;
    }
  }
}
