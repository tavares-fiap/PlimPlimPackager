import pino from "pino";
import { env } from "./env.js";

export const logger = pino({
  level: env.logLevel,
  base: {
    service: env.serviceName,
    env: env.nodeEnv
  }
});

export function serializeError(error: unknown) {
  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
      stack: error.stack
    };
  }

  return { message: String(error) };
}
