import type { RequestHandler } from "express";
import { randomUUID } from "crypto";
import { env } from "../utils/env.js";
import { logger } from "../utils/logger.js";

export const requestContext: RequestHandler = (req, res, next) => {
  const headerName = env.requestIdHeader.toLowerCase();
  const existingId = Array.isArray(req.headers[headerName])
    ? req.headers[headerName]?.[0]
    : req.headers[headerName];
  const requestId = (existingId || randomUUID()).toString();

  req.requestId = requestId;
  req.log = logger.child({ requestId });

  res.setHeader(env.requestIdHeader, requestId);
  next();
};
