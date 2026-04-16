import { Router, Request, Response } from "express";
import { body, query } from "express-validator";
import { authenticate } from "../../../common/middleware/auth.middleware";
import { validateRequest } from "../../../common/middleware/validate.middleware";
import { NeedsService } from "../service/needs.service";

export function createNeedsRouter(needsService: NeedsService): Router {
  const router = Router();

  // All needs routes require authentication
  router.use(authenticate);

  // ── GET /needs ─────────────────────────────────────────────────────────
  // Query params:
  //   scope  : "all" | "mine"            (default: all)
  //   filter : "all" | "completed" | "pending"  (default: all)
  //   sort   : "newest" | "oldest"       (default: newest)

  router.get(
    "/",
    [
      query("scope").optional().isIn(["all", "mine"]),
      query("filter").optional().isIn(["all", "completed", "pending"]),
      query("sort").optional().isIn(["newest", "oldest"]),
    ],
    validateRequest,
    async (req: Request, res: Response) => {
      const scope = (req.query.scope as string) ?? "all";
      const filter = (req.query.filter as "all" | "completed" | "pending") ?? "all";
      const sort = (req.query.sort as "newest" | "oldest") ?? "newest";

      const needs = await needsService.listNeeds({
        filter,
        sort,
        createdById: scope === "mine" ? req.user!.sub : undefined,
      });

      res.json(needs);
    }
  );

  // ── GET /needs/stats ───────────────────────────────────────────────────

  router.get("/stats", async (_req: Request, res: Response) => {
    const stats = await needsService.getStats();
    res.json(stats);
  });

  // ── GET /needs/:id ─────────────────────────────────────────────────────

  router.get("/:id", async (req: Request, res: Response) => {
    try {
      const need = await needsService.getNeedById(req.params.id);
      res.json(need);
    } catch (err: unknown) {
      res.status(404).json({ error: "Need not found" });
    }
  });

  // ── POST /needs ────────────────────────────────────────────────────────

  router.post(
    "/",
    [
      body("title")
        .trim()
        .notEmpty()
        .withMessage("Title is required")
        .isLength({ max: 200 })
        .withMessage("Title must be 200 characters or fewer"),
    ],
    validateRequest,
    async (req: Request, res: Response) => {
      try {
        const need = await needsService.createNeed(req.body, req.user!.sub);
        res.status(201).json(need);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Could not create need";
        res.status(500).json({ error: message });
      }
    }
  );

  // ── POST /needs/:id/complete ───────────────────────────────────────────

  router.post("/:id/complete", async (req: Request, res: Response) => {
    try {
      const need = await needsService.completeNeed(req.params.id, req.user!.sub);
      res.json(need);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Could not complete need";
      const status = message.includes("already been completed") ? 409 : 404;
      res.status(status).json({ error: message });
    }
  });

  // ── DELETE /needs/:id/complete  (undo completion) ──────────────────────

  router.delete("/:id/complete", async (req: Request, res: Response) => {
    try {
      const need = await needsService.undoCompletion(req.params.id, req.user!.sub);
      res.json(need);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Could not undo completion";
      const status = message.includes("not completed") ? 409 : 404;
      res.status(status).json({ error: message });
    }
  });

  return router;
}
