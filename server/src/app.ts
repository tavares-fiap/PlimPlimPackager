import express from "express";
import session from "express-session";
import cors from "cors";
import { authRouter } from "./routes/auth.js";
import { apiRouter } from "./routes/api.js";
import { env } from "./utils/env.js";

declare module "express-session" {
  interface SessionData {
    salesforce?: {
      accessToken: string;
      instanceUrl: string;
      refreshToken?: string;
    };
  }
}

export function createApp() {
  const app = express();

  app.set("trust proxy", 1);

  app.use(
    cors({
      origin: env.corsOrigin,
      credentials: true
    })
  );

  app.use(express.json({ limit: "1mb" }));

  app.use(
    session({
      secret: env.sessionSecret,
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        sameSite: "lax",
        secure: env.nodeEnv === "production"
      }
    })
  );

  app.use("/auth", authRouter);
  app.use("/api", apiRouter);

  app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  });

  return app;
}
