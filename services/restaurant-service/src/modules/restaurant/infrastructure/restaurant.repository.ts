import { IRestaurantRepositoryInterface } from "../domain/restaurant.interface.repository";
import { Restaurant } from "../domain/restaurant.entity";
import { pool } from "../../../db";

export class RestaurantRepository implements IRestaurantRepositoryInterface {
  async create(restaurant: Restaurant): Promise<void> {
    const { id, ownerId, name, description } = restaurant;
    await pool.query(
      `INSERT INTO restaurants (id, owner_id, name, description)
       VALUES ($1, $2, $3, $4)`,
      [id, ownerId, name, description ?? null],
    );
  }

  async findById(id: string): Promise<Restaurant | null> {
    const result = await pool.query(
      `SELECT id, owner_id, name, description, created_at, updated_at
       FROM restaurants WHERE id = $1`,
      [id],
    );
    if (result.rows.length === 0) return null;
    return this.mapRow(result.rows[0]);
  }

  async findAll(): Promise<Restaurant[]> {
    const result = await pool.query(
      `SELECT id, owner_id, name, description, created_at, updated_at
       FROM restaurants ORDER BY created_at DESC`,
    );
    return result.rows.map((row) => this.mapRow(row));
  }

  private mapRow(row: Record<string, unknown>): Restaurant {
    return {
      id: row.id as string,
      ownerId: row.owner_id as string,
      name: row.name as string,
      description: (row.description as string | null) ?? undefined,
      createdAt: row.created_at as Date,
      updatedAt: row.updated_at as Date,
    };
  }
}
