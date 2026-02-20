import { createApp } from "./app.js";
import { env, assertRequiredEnv } from "./utils/env.js";
import { logger } from "./utils/logger.js";

assertRequiredEnv();

const app = createApp();

app.listen(env.port, () => {
  logger.info({ port: env.port }, "Server listening");
});
