import { OrderItem } from "@food-delivery/shared-types";
import { RestaurantOrder } from "../domain/order.entity";
import { IOrderRepositoryInterface } from "../domain/order.interface.repository";

export type ReceiveOrderInput = {
  orderId: string;
  restaurantId: string;
  customerId: string;
  items: OrderItem[];
  totalAmount: number;
};

export class ReceiveOrderUseCase {
  constructor(private readonly orderRepository: IOrderRepositoryInterface) {}

  async execute(input: ReceiveOrderInput): Promise<RestaurantOrder> {
    const { orderId, restaurantId, customerId, items, totalAmount } = input;

    if (
      !orderId ||
      !restaurantId ||
      !customerId ||
      !Array.isArray(items) ||
      items.length === 0
    ) {
      throw new Error("Missing required fields");
    }

    const existing = await this.orderRepository.findById(orderId);
    if (existing) return existing;

    const order: RestaurantOrder = {
      id: orderId,
      restaurantId,
      customerId,
      items,
      totalAmount,
      status: "pending",
    };

    await this.orderRepository.create(order);
    return order;
  }
}
