import { Order as BaseOrder } from "@food-delivery/shared-types";

export type Order = Pick<
  BaseOrder,
  "id" | "customerId" | "restaurantId" | "items" | "totalAmount" | "status"
> & {
  createdAt?: Date;
  updatedAt?: Date;
};

export const VALID_ORDER_STATUSES = [
  "confirmed",
  "preparing",
  "ready",
  "picked_up",
  "delivered",
  "cancelled",
] as const;

export type UpdateableOrderStatus = (typeof VALID_ORDER_STATUSES)[number];
