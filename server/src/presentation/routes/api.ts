import { Router } from "express";
import { post as generatePackageXml } from "./generate-package-xml/post.js";
import { getConnection } from "../../services/salesforce.js";
import { scanMetadata } from "../../services/metadataScanner.js";

export const apiRouter = Router();

/**
 * Error Handling Wrapper
 * @param requestHandler O handler da rota
 */
const ehw = (requestHandler: (req: any, res: any) => Promise<void>) => {
  return async (req: any, res: any, next: any): Promise<void> => {
    try {
      const sfSession = req.session.salesforce;
      if (!sfSession) {
        res.status(401).json({ error: "Not authenticated" });
        return;
      }

      await requestHandler(req, res);
    } catch (err) {
      next(err);
    }
  };
};

apiRouter.get("/health", (_req, res) => {
  res.json({ ok: true });
});

apiRouter.get("/session", (req, res) => {
  const sfSession = req.session.salesforce;
  res.json({
    authenticated: Boolean(sfSession),
    instanceUrl: sfSession?.instanceUrl || null,
  });
});

apiRouter.post("/scan", async (req, res, next) => {
  try {
    const sfSession = req.session.salesforce;
    if (!sfSession) {
      res.status(401).json({ error: "Not authenticated" });
      return;
    }

    const { types, userName, dateFrom, dateTo } = req.body || {};
    if (!Array.isArray(types) || types.length === 0) {
      res.status(400).json({ error: "types must be a non-empty array" });
      return;
    }

    const conn = getConnection(sfSession);

    const items = await scanMetadata(conn, {
      types,
      userName,
      dateFrom,
      dateTo,
    });

    const payloadBytes = Buffer.byteLength(JSON.stringify(items));
    req.log?.info(
      {
        items: items.length,
        payloadBytes,
      },
      "Scan completed",
    );

    res.json({ items });
  } catch (error) {
    next(error);
  }
});

apiRouter.post("/generate-xml", ehw(generatePackageXml));
