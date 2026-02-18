import dotenv from "dotenv";

dotenv.config();

export const env = {
  port: Number(process.env.PORT || 3001),
  sessionSecret: process.env.SESSION_SECRET || "dev-secret",
  sfClientId: process.env.SF_CLIENT_ID || "",
  sfClientSecret: process.env.SF_CLIENT_SECRET || "",
  sfRedirectUri: process.env.SF_REDIRECT_URI || "",
  sfLoginUrl: process.env.SF_LOGIN_URL || "https://login.salesforce.com",
  sfApiVersion: process.env.SF_API_VERSION || "58.0",
  corsOrigin: process.env.CORS_ORIGIN || "http://localhost:8080",
  nodeEnv: process.env.NODE_ENV || "development"
};

export function assertRequiredEnv() {
  const missing: string[] = [];
  if (!env.sfClientId) missing.push("SF_CLIENT_ID");
  if (!env.sfClientSecret) missing.push("SF_CLIENT_SECRET");
  if (!env.sfRedirectUri) missing.push("SF_REDIRECT_URI");
  if (missing.length > 0) {
    throw new Error(`Missing required env vars: ${missing.join(", ")}`);
  }
}
