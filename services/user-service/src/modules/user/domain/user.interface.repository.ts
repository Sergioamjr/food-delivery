import { User, PublicUser } from "./user.entity";

export interface IUserRepository {
  create(user: User): Promise<PublicUser>;
  findByEmail(email: string): Promise<User | null>;
  findById(id: string): Promise<PublicUser | null>;
}
