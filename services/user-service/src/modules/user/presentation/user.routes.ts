import { Router, Response } from "express";
import { GetUserUseCase } from "../application/get-user.use-case";
import { UserRepository } from "../infrastructure/user.repository";
import { JwtTokenService } from "../infrastructure/jwt.token-service";
import { createAuthMiddleware, AuthRequest } from "./auth.middleware";

export function userRoutes(router: Router): void {
  const userRepository = new UserRepository();
  const tokenService = new JwtTokenService();
  const requireAuth = createAuthMiddleware(tokenService);
  const getUserUseCase = new GetUserUseCase(userRepository);

  router.get("/:id", requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const user = await getUserUseCase.execute(req.params.id);
      if (!user) {
        res.status(404).json({ error: "User not found" });
        return;
      }
      res.json(user);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
}
