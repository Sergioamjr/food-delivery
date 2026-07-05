export type TokenPayload = {
  userId: string;
  email: string;
  role: string;
};

export interface ITokenService {
  sign(payload: TokenPayload): string;
  verify(token: string): TokenPayload;
}
