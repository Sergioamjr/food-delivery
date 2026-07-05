import jwt from "jsonwebtoken";
import { ITokenService, TokenPayload } from "../domain/user.interface.token-service";

export class JwtTokenService implements ITokenService {
  sign(payload: TokenPayload): string {
    return jwt.sign(payload, process.env.JWT_SECRET!, { expiresIn: "7d" });
  }

  verify(token: string): TokenPayload {
    return jwt.verify(token, process.env.JWT_SECRET!) as TokenPayload;
  }
}
