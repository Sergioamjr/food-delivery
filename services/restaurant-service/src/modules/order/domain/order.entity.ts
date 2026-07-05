import { OrderItem } from "@food-delivery/shared-types";

export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "rejected",
  "preparing",
  "ready",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const UPDATEABLE_ORDER_STATUSES = ["preparing", "ready"] as const;

export type UpdateableOrderStatus = (typeof UPDATEABLE_ORDER_STATUSES)[number];

export type RestaurantOrder = {
  id: string;
  restaurantId: string;
  customerId: string;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  rejectionReason?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
};
