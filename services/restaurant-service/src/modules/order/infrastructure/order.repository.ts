import { IOrderRepositoryInterface } from "../domain/order.interface.repository";
import { RestaurantOrder, UpdateableOrderStatus } from "../domain/order.entity";
import { pool } from "../../../db";

export class OrderRepository implements IOrderRepositoryInterface {
  async create(order: RestaurantOrder): Promise<void> {
    const { id, restaurantId, customerId, items, totalAmount } = order;
    await pool.query(
      `INSERT INTO restaurant_orders (id, restaurant_id, customer_id, items, total_amount, status)
       VALUES ($1, $2, $3, $4, $5, 'pending')`,
      [id, restaurantId, customerId, JSON.stringify(items), totalAmount],
    );
  }

  async findById(id: string): Promise<RestaurantOrder | null> {
    const result = await pool.query(
      `SELECT id, restaurant_id, customer_id, items, total_amount, status, rejection_reason, created_at, updated_at
       FROM restaurant_orders WHERE id = $1`,
      [id],
    );
    if (result.rows.length === 0) return null;
    return this.mapRow(result.rows[0]);
  }

  async findByRestaurantId(restaurantId: string): Promise<RestaurantOrder[]> {
    const result = await pool.query(
      `SELECT id, restaurant_id, customer_id, items, total_amount, status, rejection_reason, created_at, updated_at
       FROM restaurant_orders WHERE restaurant_id = $1 ORDER BY created_at DESC`,
      [restaurantId],
    );
    return result.rows.map((row) => this.mapRow(row));
  }

  async updateStatus(
    id: string,
    status: UpdateableOrderStatus,
  ): Promise<RestaurantOrder | null> {
    return this.setStatus(id, status);
  }

  async confirm(id: string): Promise<RestaurantOrder | null> {
    return this.setStatus(id, "confirmed");
  }

  async reject(id: string, reason: string): Promise<RestaurantOrder | null> {
    const result = await pool.query(
      `UPDATE restaurant_orders SET status = 'rejected', rejection_reason = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING id, restaurant_id, customer_id, items, total_amount, status, rejection_reason, created_at, updated_at`,
      [reason, id],
    );
    if (result.rows.length === 0) return null;
    return this.mapRow(result.rows[0]);
  }

  private async setStatus(
    id: string,
    status: string,
  ): Promise<RestaurantOrder | null> {
    const result = await pool.query(
      `UPDATE restaurant_orders SET status = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING id, restaurant_id, customer_id, items, total_amount, status, rejection_reason, created_at, updated_at`,
      [status, id],
    );
    if (result.rows.length === 0) return null;
    return this.mapRow(result.rows[0]);
  }

  private mapRow(row: Record<string, unknown>): RestaurantOrder {
    return {
      id: row.id as string,
      restaurantId: row.restaurant_id as string,
      customerId: row.customer_id as string,
      items: row.items as RestaurantOrder["items"],
      totalAmount: row.total_amount as number,
      status: row.status as RestaurantOrder["status"],
      rejectionReason: row.rejection_reason as string | null,
      createdAt: row.created_at as Date,
      updatedAt: row.updated_at as Date,
    };
  }
}
