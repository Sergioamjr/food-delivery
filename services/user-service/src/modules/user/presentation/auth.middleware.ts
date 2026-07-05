import { Request, Response, NextFunction } from "express";
import { ITokenService, TokenPayload } from "../domain/user.interface.token-service";
import { SESSION_COOKIE_NAME } from "./session.constants";

export interface AuthRequest extends Request {
  user?: TokenPayload;
}

// Accepts either a Bearer token (register/login flow) or the session cookie
// set by POST /auth/session (silent guest recognition flow) — same JWT format.
export function createAuthMiddleware(tokenService: ITokenService) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    const header = req.headers.authorization;
    const bearerToken = header?.startsWith("Bearer ") ? header.slice(7) : undefined;
    const token = bearerToken ?? (req.cookies?.[SESSION_COOKIE_NAME] as string | undefined);

    if (!token) {
      res.status(401).json({ error: "Missing token" });
      return;
    }
    try {
      req.user = tokenService.verify(token);
      next();
    } catch {
      res.status(401).json({ error: "Invalid token" });
    }
  };
}
