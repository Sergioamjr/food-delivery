import { BaseEvent } from ".";

export type DeliveryStatus =
  | "placed"
  | "confirmed"
  | "preparing"
  | "ready"
  | "picked_up"
  | "delivered"
  | "cancelled";

export interface DeliveryStatusUpdatedEvent extends BaseEvent {
  type: "delivery.status_updated";
  payload: {
    orderId: string;
    driverId: string;
    customerId: string;
    status: DeliveryStatus;
  };
}
