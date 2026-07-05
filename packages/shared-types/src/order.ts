type OrderItem = {
  menuItemId: string;
  name: string;
  quantity: number;
  unitPrice: number;
};

type Order = {
  id: string;
  customerId: string;
  restaurantId: string;
  items: OrderItem[];
  totalAmount: number;
  status:
    | "placed"
    | "confirmed"
    | "preparing"
    | "ready"
    | "picked_up"
    | "delivered"
    | "cancelled";
  createdAt: Date;
  updatedAt: Date;
};

export type { Order, OrderItem };
