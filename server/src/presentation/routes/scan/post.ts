import type { Request, Response } from "express";
import { getConnection } from "../../../services/salesforce.js";
import { scanMetadata } from "../../../services/metadataScanner.js";

export async function post(req: Request, res: Response): Promise<void> {
  const { types, userName, dateFrom, dateTo } = req.body || {};
  if (!Array.isArray(types) || types.length === 0) {
    res.status(400).json({ error: "types must be a non-empty array" });
    return;
  }

  const conn = getConnection(req.session.salesforce!);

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
}
