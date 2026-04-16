import { Router, Request, Response } from "express";
import { authenticate } from "../../../common/middleware/auth.middleware";
import { UsersService } from "../service/users.service";

export function createUsersRouter(usersService: UsersService): Router {
  const router = Router();

  // ── GET /users/me ──────────────────────────────────────────────────────

  router.get("/me", authenticate, async (req: Request, res: Response) => {
    try {
      const profile = await usersService.getProfile(req.user!.sub);
      res.json(profile);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Not found";
      res.status(404).json({ error: message });
    }
  });

  // ── GET /users ─────────────────────────────────────────────────────────

  router.get("/", authenticate, async (_req: Request, res: Response) => {
    const users = await usersService.getAllUsers();
    res.json(users);
  });

  return router;
}
