import { Request, Response } from "express";
import { checkHealth } from "../services/HealthService";
import { version } from "os";

export const getHealth = async (req: Request, res: Response) => {
  const health = await checkHealth();

  const allHealthy =
    health.database === "connected" &&
    health.redis === "connected" &&
    health.env === "ok";

  if (allHealthy) {
    res.status(200).json({ status: "ok", version: "1.0.0", ...health });
  } else {
    res.status(503).json({ status: "error", ...health });
  }
};
