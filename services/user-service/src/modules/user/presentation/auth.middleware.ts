import { Request, Response, NextFunction } from "express";
import { ITokenService, TokenPayload } from "../domain/user.interface.token-service";

export interface AuthRequest extends Request {
  user?: TokenPayload;
}

export function createAuthMiddleware(tokenService: ITokenService) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) {
      res.status(401).json({ error: "Missing token" });
      return;
    }
    try {
      req.user = tokenService.verify(header.slice(7));
      next();
    } catch {
      res.status(401).json({ error: "Invalid token" });
    }
  };
}
