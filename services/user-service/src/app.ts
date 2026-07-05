import express, { Router } from "express";
import cookieParser from "cookie-parser";
import { authRoutes } from "./modules/user/presentation/auth.routes";
import { userRoutes } from "./modules/user/presentation/user.routes";

export function createApp() {
  const app = express();
  app.use(express.json());
  app.use(cookieParser());

  app.get("/health", (_req, res) => res.json({ status: "ok" }));

  const authRouter = Router();
  authRoutes(authRouter);
  app.use("/auth", authRouter);

  const usersRouter = Router();
  userRoutes(usersRouter);
  app.use("/users", usersRouter);

  return app;
}
