import { IOrderRepositoryInterface } from "../domain/order.interface.repository";
import { Order, UpdateableOrderStatus } from "../domain/order.entity";
import { pool } from "../../../db";

export class OrderRepository implements IOrderRepositoryInterface {
  async create(order: Order): Promise<void> {
    const { id, customerId, restaurantId, items, totalAmount } = order;
    await pool.query(
      `INSERT INTO orders (id, customer_id, restaurant_id, items, total_amount, status)
       VALUES ($1, $2, $3, $4, $5, 'placed')`,
      [id, customerId, restaurantId, JSON.stringify(items), totalAmount],
    );
  }

  async findById(id: string): Promise<Order | null> {
    const result = await pool.query(
      `SELECT id, customer_id, restaurant_id, items, total_amount, status, created_at, updated_at
       FROM orders WHERE id = $1`,
      [id],
    );
    if (result.rows.length === 0) return null;
    return this.mapRow(result.rows[0]);
  }

  async updateStatus(id: string, status: UpdateableOrderStatus): Promise<Order | null> {
    const result = await pool.query(
      `UPDATE orders SET status = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING id, customer_id, restaurant_id, items, total_amount, status, created_at, updated_at`,
      [status, id],
    );
    if (result.rows.length === 0) return null;
    return this.mapRow(result.rows[0]);
  }

  private mapRow(row: Record<string, unknown>): Order {
    return {
      id: row.id as string,
      customerId: row.customer_id as string,
      restaurantId: row.restaurant_id as string,
      items: row.items as Order["items"],
      totalAmount: row.total_amount as number,
      status: row.status as Order["status"],
      createdAt: row.created_at as Date,
      updatedAt: row.updated_at as Date,
    };
  }
}
