import { Router, Request, Response } from "express";
import { query } from "express-validator";
import { authenticate } from "../../../common/middleware/auth.middleware";
import { validateRequest } from "../../../common/middleware/validate.middleware";
import { ActivityService } from "../service/activity.service";

export function createActivityRouter(svc: ActivityService) {
  const r = Router();
  r.use(authenticate);

  r.get("/recent",
    [query("limit").optional().isInt({ min: 1, max: 50 }).toInt()],
    validateRequest,
    async (req: Request, res: Response) => res.json(await svc.getRecent((req.query.limit as any) ?? 10))
  );

  r.get("/",
    [query("page").optional().isInt({ min: 1 }).toInt(), query("pageSize").optional().isInt({ min: 1, max: 100 }).toInt()],
    validateRequest,
    async (req: Request, res: Response) =>
      res.json(await svc.getPaginated((req.query.page as any) ?? 1, (req.query.pageSize as any) ?? 20))
  );

  return r;
}
