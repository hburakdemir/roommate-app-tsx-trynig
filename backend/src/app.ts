import express from "express";
import cors from "cors";
import { AuthRepository } from "./modules/auth/repository/auth.repository";
import { UsersRepository } from "./modules/users/repository/users.repository";
import { NeedsRepository } from "./modules/needs/repository/needs.repository";
import { ActivityRepository } from "./modules/activity/repository/activity.repository";
import { AuthService } from "./modules/auth/service/auth.service";
import { UsersService } from "./modules/users/service/users.service";
import { NeedsService } from "./modules/needs/service/needs.service";
import { ActivityService } from "./modules/activity/service/activity.service";
import { createAuthRouter } from "./modules/auth/controller/auth.controller";
import { createUsersRouter } from "./modules/users/controller/users.controller";
import { createNeedsRouter } from "./modules/needs/controller/needs.controller";
import { createActivityRouter } from "./modules/activity/controller/activity.controller";
import { registerActivityListener } from "./common/events/activity.listener";

export function createApp() {
  const app = express();
  app.use(cors({ origin: "http://localhost:5173", credentials: true }));
  app.use(express.json());

  // Wire dependencies
  const activityRepo = new ActivityRepository();
  const authSvc = new AuthService(new AuthRepository());
  const usersSvc = new UsersService(new UsersRepository());
  const needsSvc = new NeedsService(new NeedsRepository());
  const activitySvc = new ActivityService(activityRepo);

  // Register event-driven activity logger ONCE
  registerActivityListener(activityRepo);

  app.use("/api/auth", createAuthRouter(authSvc));
  app.use("/api/users", createUsersRouter(usersSvc));
  app.use("/api/needs", createNeedsRouter(needsSvc));
  app.use("/api/activity", createActivityRouter(activitySvc));
  app.get("/health", (_req, res) => res.json({ ok: true }));

  app.use((_req, res) => res.status(404).json({ error: "Not found" }));
  app.use((err: Error, _req: any, res: any, _next: any) => {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  });

  return app;
}
