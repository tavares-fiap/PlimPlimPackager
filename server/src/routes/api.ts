import { Router } from "express";
import { getConnection } from "../services/salesforce.js";
import { scanMetadata } from "../services/metadataScanner.js";
import { buildPackageXml } from "../services/packageBuilder.js";

export const apiRouter = Router();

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

    const { types, lastModifiedByName, dateFrom, dateTo } = req.body || {};
    if (!Array.isArray(types) || types.length === 0) {
      res.status(400).json({ error: "types must be a non-empty array" });
      return;
    }

    const conn = getConnection(sfSession);

    const items = await scanMetadata(conn, {
      types,
      lastModifiedByName,
      dateFrom,
      dateTo,
    });

    const payloadBytes = Buffer.byteLength(JSON.stringify(items));
    req.log?.info(
      {
        items: items.length,
        payloadBytes
      },
      "Scan completed"
    );

    res.json({ items });
  } catch (error) {
    next(error);
  }
});

apiRouter.post("/generate-xml", async (req, res, next) => {
  try {
    const sfSession = req.session.salesforce;
    if (!sfSession) {
      res.status(401).json({ error: "Not authenticated" });
      return;
    }

    const { items } = req.body || {};
    if (!Array.isArray(items) || items.length === 0) {
      res.status(400).json({ error: "items must be a non-empty array" });
      return;
    }

    const xml = buildPackageXml(items);
    res.json({ xml });
  } catch (error) {
    next(error);
  }
});
