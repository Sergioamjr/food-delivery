import { BaseEvent } from ".";

export interface RestaurantOrderAcceptedEvent extends BaseEvent {
  type: "restaurant.order_accepted";
  payload: {
    orderId: string;
    restaurantId: string;
  };
}

export interface RestaurantOrderRejectedEvent extends BaseEvent {
  type: "restaurant.order_rejected";
  payload: {
    orderId: string;
    restaurantId: string;
    reason: string;
  };
}

export type RestaurantOrderStatus = "preparing" | "ready";

export interface RestaurantOrderStatusUpdatedEvent extends BaseEvent {
  type: "restaurant.order_status_updated";
  payload: {
    orderId: string;
    restaurantId: string;
    status: RestaurantOrderStatus;
  };
}
