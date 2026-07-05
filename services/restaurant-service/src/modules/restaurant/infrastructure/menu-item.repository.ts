import {
  IMenuItemRepositoryInterface,
  MenuItemUpdate,
} from "../domain/menu-item.interface.repository";
import { MenuItem } from "../domain/restaurant.entity";
import { pool } from "../../../db";

const UPDATABLE_COLUMNS: Record<keyof MenuItemUpdate, string> = {
  name: "name",
  description: "description",
  price: "price",
  available: "available",
};

export class MenuItemRepository implements IMenuItemRepositoryInterface {
  async create(item: MenuItem): Promise<void> {
    const { id, restaurantId, name, description, price, available } = item;
    await pool.query(
      `INSERT INTO menu_items (id, restaurant_id, name, description, price, available)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [id, restaurantId, name, description ?? null, price, available],
    );
  }

  async findById(id: string): Promise<MenuItem | null> {
    const result = await pool.query(
      `SELECT id, restaurant_id, name, description, price, available, created_at, updated_at
       FROM menu_items WHERE id = $1`,
      [id],
    );
    if (result.rows.length === 0) return null;
    return this.mapRow(result.rows[0]);
  }

  async findByRestaurantId(restaurantId: string): Promise<MenuItem[]> {
    const result = await pool.query(
      `SELECT id, restaurant_id, name, description, price, available, created_at, updated_at
       FROM menu_items WHERE restaurant_id = $1 ORDER BY created_at ASC`,
      [restaurantId],
    );
    return result.rows.map((row) => this.mapRow(row));
  }

  async update(id: string, update: MenuItemUpdate): Promise<MenuItem | null> {
    const entries = Object.entries(update).filter(([, value]) => value !== undefined) as [
      keyof MenuItemUpdate,
      string | number | boolean,
    ][];
    if (entries.length === 0) return this.findById(id);

    const setClauses = entries.map(
      ([key], index) => `${UPDATABLE_COLUMNS[key]} = $${index + 1}`,
    );
    const values = entries.map(([, value]) => value);

    const result = await pool.query(
      `UPDATE menu_items SET ${setClauses.join(", ")}, updated_at = NOW()
       WHERE id = $${entries.length + 1}
       RETURNING id, restaurant_id, name, description, price, available, created_at, updated_at`,
      [...values, id],
    );
    if (result.rows.length === 0) return null;
    return this.mapRow(result.rows[0]);
  }

  async delete(id: string): Promise<boolean> {
    const result = await pool.query(`DELETE FROM menu_items WHERE id = $1`, [id]);
    return (result.rowCount ?? 0) > 0;
  }

  private mapRow(row: Record<string, unknown>): MenuItem {
    return {
      id: row.id as string,
      restaurantId: row.restaurant_id as string,
      name: row.name as string,
      description: (row.description as string | null) ?? undefined,
      price: row.price as number,
      available: row.available as boolean,
      createdAt: row.created_at as Date,
      updatedAt: row.updated_at as Date,
    };
  }
}
