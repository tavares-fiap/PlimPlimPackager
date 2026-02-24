import jsforce from "jsforce";
import { env } from "../utils/env.js";

export type SalesforceSession = {
  accessToken: string;
  instanceUrl: string;
  refreshToken?: string;
};

export function createOAuth2() {
  return new jsforce.OAuth2({
    loginUrl: env.sfLoginUrl,
    clientId: env.sfClientId,
    clientSecret: env.sfClientSecret,
    redirectUri: env.sfRedirectUri,
  });
}

export function getConnection(session: SalesforceSession) {
  return new jsforce.Connection({
    oauth2: createOAuth2(),
    accessToken: session.accessToken,
    instanceUrl: session.instanceUrl,
    version: env.sfApiVersion,
  });
}
