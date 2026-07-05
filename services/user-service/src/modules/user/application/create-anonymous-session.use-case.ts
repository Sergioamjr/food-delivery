import { v4 as uuidv4 } from "uuid";
import { PublicUser } from "../domain/user.entity";
import { IUserRepository } from "../domain/user.interface.repository";
import { ITokenService } from "../domain/user.interface.token-service";
import { IPasswordHasher } from "../domain/user.interface.password-hasher";

export type AuthResult = { token: string; user: PublicUser };

const GUEST_NAMES = ["Guest Customer", "Guest Diner", "Guest Visitor"];

// Anonymous demo users never log in with a password, so we still need a
// hash to satisfy the NOT NULL column — it's never checked or exposed.
export class CreateAnonymousSessionUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly tokenService: ITokenService,
    private readonly passwordHasher: IPasswordHasher,
  ) {}

  async execute(): Promise<AuthResult> {
    const id = uuidv4();
    const passwordHash = await this.passwordHasher.hash(uuidv4());
    const name = GUEST_NAMES[Math.floor(Math.random() * GUEST_NAMES.length)];

    const user = await this.userRepository.create({
      id,
      email: `guest-${id}@food-delivery.local`,
      name,
      passwordHash,
      role: "customer",
    });

    const token = this.tokenService.sign({ userId: user.id, email: user.email, role: user.role });
    return { token, user };
  }
}
