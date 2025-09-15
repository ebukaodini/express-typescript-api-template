import { asClass, asValue } from "awilix";
import { serviceRegistry } from "@/app/service-registry";
import logger from "@/middlewares/logger";
import config from "@/bootstrap/config";
import { DatabaseService } from "@/services/database";
import { CacheService } from "@/services/cache";

/**
 * Register Core Services
 *
 * These services are registered as singletons in the DI container
 * and can be injected into other services or controllers.
 */
serviceRegistry
  .singleton("logger", asValue(logger))
  .singleton("config", asValue(config));

serviceRegistry.singleton("database", asClass(DatabaseService), {
  dependencies: ["logger", "config"],
});

serviceRegistry.singleton("cache", asClass(CacheService), {
  dependencies: ["logger", "config"],
});
