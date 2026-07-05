import { Router, Request, Response } from "express";
import { RegisterUserUseCase } from "../application/register-user.use-case";
import { LoginUserUseCase } from "../application/login-user.use-case";
import { UserRepository } from "../infrastructure/user.repository";
import { JwtTokenService } from "../infrastructure/jwt.token-service";
import { BcryptPasswordHasher } from "../infrastructure/bcrypt.password-hasher";

export function authRoutes(router: Router): void {
  const userRepository = new UserRepository();
  const tokenService = new JwtTokenService();
  const passwordHasher = new BcryptPasswordHasher();
  const registerUserUseCase = new RegisterUserUseCase(userRepository, tokenService, passwordHasher);
  const loginUserUseCase = new LoginUserUseCase(userRepository, tokenService, passwordHasher);

  router.post("/register", async (req: Request, res: Response) => {
    try {
      const result = await registerUserUseCase.execute(req.body);
      res.status(201).json(result);
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === "Missing required fields") {
          res.status(400).json({ error: error.message });
          return;
        }
        if ((error as { code?: string }).code === "23505") {
          res.status(409).json({ error: "Email already registered" });
          return;
        }
      }
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  router.post("/login", async (req: Request, res: Response) => {
    try {
      const result = await loginUserUseCase.execute(req.body);
      res.json(result);
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === "Missing email or password") {
          res.status(400).json({ error: error.message });
          return;
        }
        if (error.message === "Invalid credentials") {
          res.status(401).json({ error: error.message });
          return;
        }
      }
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
}
