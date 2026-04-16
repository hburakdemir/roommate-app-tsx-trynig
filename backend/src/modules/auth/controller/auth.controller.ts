import { Router, Request, Response } from "express";
import { body } from "express-validator";
import { validateRequest } from "../../../common/middleware/validate.middleware";
import { AuthService } from "../service/auth.service";

export function createAuthRouter(svc: AuthService) {
  const r = Router();

  r.post("/register",
    [body("firstName").trim().notEmpty(), body("lastName").trim().notEmpty(), body("password").isLength({ min: 8 })],
    validateRequest,
    async (req: Request, res: Response) => {
      try {
        res.status(201).json(await svc.register(req.body.firstName, req.body.lastName, req.body.password));
      } catch (e: any) { res.status(e.status ?? 500).json({ error: e.message }); }
    }
  );

  r.post("/login",
    [body("firstName").trim().notEmpty(), body("password").notEmpty()],
    validateRequest,
    async (req: Request, res: Response) => {
      try {
        res.json(await svc.login(req.body.firstName, req.body.password));
      } catch (e: any) { res.status(e.status ?? 500).json({ error: e.message }); }
    }
  );

  return r;
}
