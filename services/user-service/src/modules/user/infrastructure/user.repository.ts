import { IUserRepository } from "../domain/user.interface.repository";
import { User, PublicUser } from "../domain/user.entity";
import { pool } from "../../../db";

export class UserRepository implements IUserRepository {
  async create(user: User): Promise<PublicUser> {
    const { id, email, name, passwordHash, role } = user;
    const result = await pool.query(
      `INSERT INTO users (id, email, name, password_hash, role)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, email, name, role, created_at`,
      [id, email, name, passwordHash, role],
    );
    return this.mapRow(result.rows[0]);
  }

  async findByEmail(email: string): Promise<User | null> {
    const result = await pool.query(
      "SELECT id, email, name, role, password_hash, created_at FROM users WHERE email = $1",
      [email],
    );
    if (result.rows.length === 0) return null;
    const row = result.rows[0];
    return {
      id: row.id,
      email: row.email,
      name: row.name,
      passwordHash: row.password_hash,
      role: row.role,
      createdAt: row.created_at,
    };
  }

  async findById(id: string): Promise<PublicUser | null> {
    const result = await pool.query(
      "SELECT id, email, name, role, created_at FROM users WHERE id = $1",
      [id],
    );
    if (result.rows.length === 0) return null;
    return this.mapRow(result.rows[0]);
  }

  private mapRow(row: Record<string, unknown>): PublicUser {
    return {
      id: row.id as string,
      email: row.email as string,
      name: row.name as string,
      role: row.role as string,
      createdAt: row.created_at as Date,
    };
  }
}
