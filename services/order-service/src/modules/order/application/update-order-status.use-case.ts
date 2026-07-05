import { Order, VALID_ORDER_STATUSES, UpdateableOrderStatus } from "../domain/order.entity";
import { IOrderRepositoryInterface } from "../domain/order.interface.repository";

export class UpdateOrderStatusUseCase {
  constructor(private readonly orderRepository: IOrderRepositoryInterface) {}

  async execute(id: string, status: string): Promise<Order | null> {
    if (!VALID_ORDER_STATUSES.includes(status as UpdateableOrderStatus)) {
      throw new Error(`Invalid status. Must be one of: ${VALID_ORDER_STATUSES.join(", ")}`);
    }
    return this.orderRepository.updateStatus(id, status as UpdateableOrderStatus);
  }
}
