import { createApp } from "./app.js";
import { env, assertRequiredEnv } from "./utils/env.js";

assertRequiredEnv();

const app = createApp();

app.listen(env.port, () => {
  console.log(`PlimPlimPackager server listening on :${env.port}`);
});
