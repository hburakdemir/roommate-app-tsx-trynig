import { Router, Request, Response } from "express";
import { authenticate } from "../../../common/middleware/auth.middleware";
import { UsersService } from "../service/users.service";

export function createUsersRouter(svc: UsersService) {
  const r = Router();
  r.use(authenticate);
  r.get("/me", async (req: Request, res: Response) => {
    try { res.json(await svc.getProfile(req.user!.sub)); }
    catch { res.status(404).json({ error: "Not found" }); }
  });
  r.get("/", async (_req: Request, res: Response) => res.json(await svc.getAll()));
  return r;
}
