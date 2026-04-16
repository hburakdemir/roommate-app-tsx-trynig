import express, { Application, Request, Response } from "express";
import cors from "cors";

// Repositories
import { AuthRepository } from "./modules/auth/repository/auth.repository";
import { UsersRepository } from "./modules/users/repository/users.repository";
import { NeedsRepository } from "./modules/needs/repository/needs.repository";
import { ActivityRepository } from "./modules/activity/repository/activity.repository";

// Services
import { AuthService } from "./modules/auth/service/auth.service";
import { UsersService } from "./modules/users/service/users.service";
import { NeedsService } from "./modules/needs/service/needs.service";
import { ActivityService } from "./modules/activity/service/activity.service";

// Controllers (router factories)
import { createAuthRouter } from "./modules/auth/controller/auth.controller";
import { createUsersRouter } from "./modules/users/controller/users.controller";
import { createNeedsRouter } from "./modules/needs/controller/needs.controller";
import { createActivityRouter } from "./modules/activity/controller/activity.controller";

// Event system
import { registerActivityListener } from "./common/events/activity.listener";

export function createApp(): Application {
  const app = express();

  // ── Global middleware ────────────────────────────────────────────────────

  app.use(cors());
  app.use(express.json());

  // ── Dependency wiring ────────────────────────────────────────────────────
  // Manual DI — keeps things explicit and easy to test/mock.
  // Swap any layer here without touching business logic.

  const authRepo = new AuthRepository();
  const usersRepo = new UsersRepository();
  const needsRepo = new NeedsRepository();
  const activityRepo = new ActivityRepository();

  const authService = new AuthService(authRepo);
  const usersService = new UsersService(usersRepo);
  const needsService = new NeedsService(needsRepo);
  const activityService = new ActivityService(activityRepo);

  // ── Register event listener ──────────────────────────────────────────────
  // This connects the EventBus to the ActivityRepository.
  // Business logic (services) emits events; the listener writes activity logs.
  // Nothing else in the app calls activityRepo.create() directly.

  registerActivityListener(activityRepo);

  // ── Routes ────────────────────────────────────────────────────────────────

  app.use("/api/auth", createAuthRouter(authService));
  app.use("/api/users", createUsersRouter(usersService));
  app.use("/api/needs", createNeedsRouter(needsService));
  app.use("/api/activity", createActivityRouter(activityService));

  // ── Health check ──────────────────────────────────────────────────────────

  app.get("/health", (_req: Request, res: Response) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // ── 404 handler ───────────────────────────────────────────────────────────

  app.use((_req: Request, res: Response) => {
    res.status(404).json({ error: "Route not found" });
  });

  // ── Global error handler ──────────────────────────────────────────────────

  app.use(
    (
      err: Error,
      _req: Request,
      res: Response,
      // next is required for Express to recognize this as an error handler
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      _next: express.NextFunction
    ) => {
      console.error("[UnhandledError]", err);
      res.status(500).json({ error: "Internal server error" });
    }
  );

  return app;
}
