import { RestaurantOrder, UpdateableOrderStatus } from "./order.entity";

export interface IOrderRepositoryInterface {
  create(order: RestaurantOrder): Promise<void>;
  findById(id: string): Promise<RestaurantOrder | null>;
  findByRestaurantId(restaurantId: string): Promise<RestaurantOrder[]>;
  updateStatus(
    id: string,
    status: UpdateableOrderStatus,
  ): Promise<RestaurantOrder | null>;
  confirm(id: string): Promise<RestaurantOrder | null>;
  reject(id: string, reason: string): Promise<RestaurantOrder | null>;
}
