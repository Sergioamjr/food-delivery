import { Order } from "./order.entity";

export interface IOrderEventPublisher {
  publishOrderPlaced(order: Order): Promise<void>;
}
