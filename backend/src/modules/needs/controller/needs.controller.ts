import { Router, Request, Response } from "express";
import { body, query } from "express-validator";
import { authenticate } from "../../../common/middleware/auth.middleware";
import { validateRequest } from "../../../common/middleware/validate.middleware";
import { NeedsService } from "../service/needs.service";

export function createNeedsRouter(svc: NeedsService) {
  const r = Router();
  r.use(authenticate);

  r.get("/stats", async (_req, res) => res.json(await svc.getStats()));

  r.get("/",
    [query("scope").optional().isIn(["all","mine"]), query("filter").optional().isIn(["all","completed","pending"]), query("sort").optional().isIn(["newest","oldest"])],
    validateRequest,
    async (req: Request, res: Response) => {
      const needs = await svc.listNeeds({
        filter: (req.query.filter as any) ?? "all",
        sort: (req.query.sort as any) ?? "newest",
        createdById: req.query.scope === "mine" ? req.user!.sub : undefined,
      });
      res.json(needs);
    }
  );

  r.get("/:id", async (req, res) => {
    try { res.json(await svc.getNeedById(req.params.id)); }
    catch (e: any) { res.status(e.status ?? 500).json({ error: e.message }); }
  });

  r.post("/",
    [body("title").trim().notEmpty().isLength({ max: 200 })],
    validateRequest,
    async (req: Request, res: Response) => {
      try { res.status(201).json(await svc.createNeed(req.body.title, req.user!.sub)); }
      catch (e: any) { res.status(e.status ?? 500).json({ error: e.message }); }
    }
  );

  r.post("/:id/complete", async (req: Request, res: Response) => {
    try { res.json(await svc.completeNeed(req.params.id, req.user!.sub)); }
    catch (e: any) { res.status(e.status ?? 500).json({ error: e.message }); }
  });

  r.delete("/:id/complete", async (req: Request, res: Response) => {
    try { res.json(await svc.undoCompletion(req.params.id, req.user!.sub)); }
    catch (e: any) { res.status(e.status ?? 500).json({ error: e.message }); }
  });

  return r;
}
