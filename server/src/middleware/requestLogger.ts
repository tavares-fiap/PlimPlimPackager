import type { RequestHandler } from "express";

export const requestLogger: RequestHandler = (req, res, next) => {
  const start = process.hrtime.bigint();

  res.on("finish", () => {
    const durationMs = Number(process.hrtime.bigint() - start) / 1_000_000;
    const log = req.log;
    if (!log) return;

    log.info(
      {
        method: req.method,
        path: req.originalUrl,
        statusCode: res.statusCode,
        durationMs: Math.round(durationMs),
        requestBytes: req.headers["content-length"]
          ? Number(req.headers["content-length"])
          : undefined,
        responseBytes: res.getHeader("content-length")
          ? Number(res.getHeader("content-length"))
          : undefined
      },
      "Request completed"
    );
  });

  next();
};
