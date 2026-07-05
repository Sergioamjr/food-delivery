import { PublicUser } from "../domain/user.entity";
import { IUserRepository } from "../domain/user.interface.repository";

export class GetUserUseCase {
  constructor(private readonly userRepository: IUserRepository) {}

  async execute(id: string): Promise<PublicUser | null> {
    return this.userRepository.findById(id);
  }
}
