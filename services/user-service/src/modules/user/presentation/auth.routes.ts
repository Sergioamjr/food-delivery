import { Router, Request, Response } from "express";
import { RegisterUserUseCase } from "../application/register-user.use-case";
import { LoginUserUseCase } from "../application/login-user.use-case";
import { CreateAnonymousSessionUseCase } from "../application/create-anonymous-session.use-case";
import { GetUserUseCase } from "../application/get-user.use-case";
import { UserRepository } from "../infrastructure/user.repository";
import { JwtTokenService } from "../infrastructure/jwt.token-service";
import { BcryptPasswordHasher } from "../infrastructure/bcrypt.password-hasher";
import { SESSION_COOKIE_NAME, SESSION_COOKIE_OPTIONS } from "./session.constants";

export function authRoutes(router: Router): void {
  const userRepository = new UserRepository();
  const tokenService = new JwtTokenService();
  const passwordHasher = new BcryptPasswordHasher();
  const registerUserUseCase = new RegisterUserUseCase(userRepository, tokenService, passwordHasher);
  const loginUserUseCase = new LoginUserUseCase(userRepository, tokenService, passwordHasher);
  const createAnonymousSessionUseCase = new CreateAnonymousSessionUseCase(
    userRepository,
    tokenService,
    passwordHasher,
  );
  const getUserUseCase = new GetUserUseCase(userRepository);

  // Called once when the UI loads. Recognizes a returning visitor via the
  // session cookie; otherwise silently creates a mocked guest user, per the
  // product spec (no signup/login flow for the demo).
  router.post("/session", async (req: Request, res: Response) => {
    const existingToken = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;

    if (existingToken) {
      try {
        const payload = tokenService.verify(existingToken);
        const user = await getUserUseCase.execute(payload.userId);
        if (user) {
          res.json({ user });
          return;
        }
      } catch {
        // Invalid or expired cookie — fall through and issue a new session.
      }
    }

    const result = await createAnonymousSessionUseCase.execute();
    res.cookie(SESSION_COOKIE_NAME, result.token, SESSION_COOKIE_OPTIONS);
    res.status(201).json({ user: result.user });
  });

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
