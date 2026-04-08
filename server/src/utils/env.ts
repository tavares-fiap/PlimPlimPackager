import dotenv from "dotenv";

dotenv.config();

export const env = {
  port: Number(process.env.PORT || 3001),
  sessionSecret: process.env.SESSION_SECRET || "",
  sfClientId: process.env.SF_CLIENT_ID || "",
  sfClientSecret: process.env.SF_CLIENT_SECRET || "",
  sfRedirectUri: process.env.SF_REDIRECT_URI || "",
  sfLoginUrl: process.env.SF_LOGIN_URL || "https://login.salesforce.com",
  sfApiVersion: process.env.SF_API_VERSION || "58.0",
  corsOrigin: process.env.CORS_ORIGIN || "http://localhost:8080",
  nodeEnv: process.env.NODE_ENV || "development",
  logLevel: process.env.LOG_LEVEL || "info",
  serviceName: process.env.SERVICE_NAME || "plimplimpackager-server",
  requestIdHeader: process.env.REQUEST_ID_HEADER || "x-request-id",
  maxDateRangeDays: Number(process.env.MAX_DATE_RANGE_DAYS || 90),
};

export function assertRequiredEnv() {
  const missing: string[] = [];
  if (!env.sessionSecret) missing.push("SESSION_SECRET");
  if (!env.sfClientId) missing.push("SF_CLIENT_ID");
  if (!env.sfClientSecret) missing.push("SF_CLIENT_SECRET");
  if (!env.sfRedirectUri) missing.push("SF_REDIRECT_URI");

  const isWeakSessionSecret =
    !!env.sessionSecret &&
    ["dev-secret", "change-me", "secret", "123456"].includes(
      env.sessionSecret.toLowerCase(),
    );

  if (isWeakSessionSecret) {
    throw new Error(
      "SESSION_SECRET is too weak. Use a long, random secret value.",
    );
  }

  if (missing.length > 0) {
    throw new Error(`Missing required env vars: ${missing.join(", ")}`);
  }
}
