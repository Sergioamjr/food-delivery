import { v4 as uuidv4 } from "uuid";
import { Order } from "../domain/order.entity";
import { IOrderRepositoryInterface } from "../domain/order.interface.repository";
import { IOrderEventPublisher } from "../domain/order.interface.event-publisher";
import { OrderItem } from "@food-delivery/shared-types";

export type CreateOrderInput = {
  customerId: string;
  restaurantId: string;
  items: OrderItem[];
};

export class CreateOrderUseCase {
  constructor(
    private readonly orderRepository: IOrderRepositoryInterface,
    private readonly eventPublisher: IOrderEventPublisher,
  ) {}

  async execute(input: CreateOrderInput): Promise<Order> {
    const { customerId, restaurantId, items } = input;

    if (
      !customerId ||
      !restaurantId ||
      !Array.isArray(items) ||
      items.length === 0
    ) {
      throw new Error("Missing required fields");
    }

    const totalAmount = items.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0,
    );

    const order: Order = {
      id: uuidv4(),
      customerId,
      restaurantId,
      items,
      totalAmount,
      status: "placed",
    };
    await this.orderRepository.create(order);
    await this.eventPublisher.publishOrderPlaced(order);
    return order;
  }
}
