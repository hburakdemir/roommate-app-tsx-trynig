import { Router, Request, Response } from "express";
import { query } from "express-validator";
import { authenticate } from "../../../common/middleware/auth.middleware";
import { validateRequest } from "../../../common/middleware/validate.middleware";
import { ActivityService } from "../service/activity.service";

export function createActivityRouter(activityService: ActivityService): Router {
  const router = Router();

  router.use(authenticate);

  // ── GET /activity ──────────────────────────────────────────────────────
  // Paginated feed of all activity
  // Query: page (default 1), pageSize (default 20, max 100)

  router.get(
    "/",
    [
      query("page").optional().isInt({ min: 1 }).toInt(),
      query("pageSize").optional().isInt({ min: 1, max: 100 }).toInt(),
    ],
    validateRequest,
    async (req: Request, res: Response) => {
      const page = (req.query.page as unknown as number) ?? 1;
      const pageSize = (req.query.pageSize as unknown as number) ?? 20;

      const result = await activityService.getPaginatedActivities(page, pageSize);
      res.json(result);
    }
  );

  // ── GET /activity/recent ───────────────────────────────────────────────
  // Lightweight: returns the N most recent activities (for Home page feed)

  router.get(
    "/recent",
    [query("limit").optional().isInt({ min: 1, max: 50 }).toInt()],
    validateRequest,
    async (req: Request, res: Response) => {
      const limit = (req.query.limit as unknown as number) ?? 10;
      const activities = await activityService.getRecentActivities(limit);
      res.json(activities);
    }
  );

  // ── GET /activity/mine ─────────────────────────────────────────────────

  router.get("/mine", async (req: Request, res: Response) => {
    const activities = await activityService.getUserActivities(req.user!.sub);
    res.json(activities);
  });

  return router;
}
