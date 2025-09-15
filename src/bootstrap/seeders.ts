import { PrismaClient } from "@prisma/client";
import UserSeeder from "@/features/user/user.seed";

export enum SeedEnv {
  development = "development",
  staging = "staging",
  testing = "testing",
  production = "production",
}

export interface Seeder<T = any> {
  seeds: Partial<Record<SeedEnv, T[]>>;
  seed: (db: PrismaClient, environment: SeedEnv) => Promise<void>;
}

export default [
  /**
   * Add new seeders here
   */
  UserSeeder,
];
