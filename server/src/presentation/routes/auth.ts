import { Router } from "express";
import { createOAuth2 } from "../../services/salesforce.js";

export const authRouter = Router();

authRouter.get("/login", (req, res) => {
  req.log?.info({ provider: "salesforce" }, "OAuth login started");
  const oauth2 = createOAuth2();
  const authUrl = oauth2.getAuthorizationUrl({
    scope: "api refresh_token",
    state: req.sessionID,
  });
  res.redirect(authUrl);
});

authRouter.get("/callback", async (req, res, next) => {
  try {
    const oauth2 = createOAuth2();
    const code = String(req.query.code || "");
    if (!code) {
      res.status(400).json({ error: "Missing OAuth code" });
      return;
    }

    const conn = await oauth2.requestToken(code);

    req.session.salesforce = {
      accessToken: conn.access_token,
      instanceUrl: conn.instance_url,
      refreshToken: conn.refresh_token,
    };

    req.log?.info({ provider: "salesforce" }, "OAuth login completed");
    res.redirect("http://localhost:8080/?login=success");
  } catch (error) {
    next(error);
  }
});

authRouter.post("/logout", (req, res) => {
  req.session.destroy(() => {
    req.log?.info("Logout completed");
    res.status(204).end();
  });
});
