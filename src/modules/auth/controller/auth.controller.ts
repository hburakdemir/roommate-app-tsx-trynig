import { Router, Request, Response } from "express";
import { body } from "express-validator";
import { validateRequest } from "../../../common/middleware/validate.middleware";
import { AuthService } from "../service/auth.service";

export function createAuthRouter(authService: AuthService): Router {
  const router = Router();

  // ── POST /auth/register ────────────────────────────────────────────────

  router.post(
    "/register",
    [
      body("firstName")
        .trim()
        .notEmpty()
        .withMessage("First name is required")
        .isLength({ max: 50 }),
      body("lastName")
        .trim()
        .notEmpty()
        .withMessage("Last name is required")
        .isLength({ max: 50 }),
      body("password")
        .isLength({ min: 8 })
        .withMessage("Password must be at least 8 characters"),
    ],
    validateRequest,
    async (req: Request, res: Response) => {
      try {
        const result = await authService.register(req.body);
        res.status(201).json(result);
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : "Registration failed";
        const status = message.includes("already exists") ? 409 : 500;
        res.status(status).json({ error: message });
      }
    }
  );

  // ── POST /auth/login ───────────────────────────────────────────────────

  router.post(
    "/login",
    [
      body("firstName").trim().notEmpty().withMessage("First name is required"),
      body("password").notEmpty().withMessage("Password is required"),
    ],
    validateRequest,
    async (req: Request, res: Response) => {
      try {
        const result = await authService.login(req.body);
        res.json(result);
      } catch (err: unknown) {
        res.status(401).json({ error: "Invalid credentials" });
      }
    }
  );

  return router;
}
