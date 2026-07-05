import { BaseEvent } from ".";
import { OrderItem } from "@food-delivery/shared-types";

export interface OrderPlacedEvent extends BaseEvent {
  type: "order.placed";
  payload: {
    orderId: string;
    customerId: string;
    restaurantId: string;
    items: OrderItem[];
    totalAmount: number;
  };
}
