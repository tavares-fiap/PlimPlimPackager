import express from "express";
import session from "express-session";
import cors from "cors";

import { env } from "./utils/env.js";
import { requestContext } from "./middleware/requestContext.js";
import { requestLogger } from "./middleware/requestLogger.js";
import { logger, serializeError } from "./utils/logger.js";
import { authRouter } from "./presentation/routes/auth.js";
import { apiRouter } from "./presentation/routes/api.js";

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
  const isProduction = env.nodeEnv === "production";

  app.set("trust proxy", 1);

  app.use(
    cors({
      origin: env.corsOrigin,
      credentials: true,
    }),
  );

  app.use(requestContext);
  app.use(requestLogger);

  app.use(express.json({ limit: "1mb" }));

  app.use(
    session({
      secret: env.sessionSecret,
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? "none" : "lax",
        maxAge: isProduction ? 1000 * 60 * 60 * 8 : 1000 * 60 * 60 * 24,
      },
    }),
  );

  app.use("/auth", authRouter);
  app.use("/api", apiRouter);

  app.use(
    (
      err: unknown,
      req: express.Request,
      res: express.Response,
      _next: express.NextFunction,
    ) => {
      const log = req.log ?? logger;
      log.error(
        {
          err: serializeError(err),
          requestId: req.requestId,
        },
        "Unhandled error",
      );
      res.status(500).json({ error: "Internal server error" });
    },
  );

  return app;
}
