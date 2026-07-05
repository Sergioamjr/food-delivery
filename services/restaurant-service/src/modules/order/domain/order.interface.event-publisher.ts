import { RestaurantOrder } from "./order.entity";

export interface IOrderEventPublisher {
  publishOrderAccepted(order: RestaurantOrder): Promise<void>;
  publishOrderRejected(order: RestaurantOrder): Promise<void>;
  publishOrderStatusUpdated(order: RestaurantOrder): Promise<void>;
}
