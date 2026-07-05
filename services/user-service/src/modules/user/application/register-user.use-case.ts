import { v4 as uuidv4 } from "uuid";
import { PublicUser } from "../domain/user.entity";
import { IUserRepository } from "../domain/user.interface.repository";
import { ITokenService } from "../domain/user.interface.token-service";
import { IPasswordHasher } from "../domain/user.interface.password-hasher";

export type RegisterInput = { email: string; name: string; password: string; role: string };
export type AuthResult = { token: string; user: PublicUser };

export class RegisterUserUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly tokenService: ITokenService,
    private readonly passwordHasher: IPasswordHasher,
  ) {}

  async execute(input: RegisterInput): Promise<AuthResult> {
    const { email, name, password, role } = input;

    if (!email || !name || !password || !role) {
      throw new Error("Missing required fields");
    }

    const passwordHash = await this.passwordHasher.hash(password);
    const user = await this.userRepository.create({
      id: uuidv4(),
      email,
      name,
      passwordHash,
      role,
    });
    const token = this.tokenService.sign({ userId: user.id, email: user.email, role: user.role });

    return { token, user };
  }
}
