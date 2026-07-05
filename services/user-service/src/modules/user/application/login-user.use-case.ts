import { PublicUser } from "../domain/user.entity";
import { IUserRepository } from "../domain/user.interface.repository";
import { ITokenService } from "../domain/user.interface.token-service";
import { IPasswordHasher } from "../domain/user.interface.password-hasher";

export type LoginInput = { email: string; password: string };
export type AuthResult = { token: string; user: PublicUser };

export class LoginUserUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly tokenService: ITokenService,
    private readonly passwordHasher: IPasswordHasher,
  ) {}

  async execute(input: LoginInput): Promise<AuthResult> {
    const { email, password } = input;

    if (!email || !password) {
      throw new Error("Missing email or password");
    }

    const user = await this.userRepository.findByEmail(email);
    if (!user) throw new Error("Invalid credentials");

    const valid = await this.passwordHasher.compare(password, user.passwordHash);
    if (!valid) throw new Error("Invalid credentials");

    const { passwordHash: _, ...publicUser } = user;
    const token = this.tokenService.sign({ userId: user.id, email: user.email, role: user.role });

    return { token, user: publicUser };
  }
}
