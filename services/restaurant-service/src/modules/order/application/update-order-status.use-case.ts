import {
  RestaurantOrder,
  UPDATEABLE_ORDER_STATUSES,
  UpdateableOrderStatus,
} from "../domain/order.entity";
import { IOrderRepositoryInterface } from "../domain/order.interface.repository";
import { IOrderEventPublisher } from "../domain/order.interface.event-publisher";

const ALLOWED_TRANSITIONS: Record<string, UpdateableOrderStatus> = {
  confirmed: "preparing",
  preparing: "ready",
};

export class UpdateOrderStatusUseCase {
  constructor(
    private readonly orderRepository: IOrderRepositoryInterface,
    private readonly eventPublisher: IOrderEventPublisher,
  ) {}

  async execute(id: string, status: string): Promise<RestaurantOrder | null> {
    if (!UPDATEABLE_ORDER_STATUSES.includes(status as UpdateableOrderStatus)) {
      throw new Error(
        `Invalid status. Must be one of: ${UPDATEABLE_ORDER_STATUSES.join(", ")}`,
      );
    }

    const order = await this.orderRepository.findById(id);
    if (!order) return null;

    if (ALLOWED_TRANSITIONS[order.status] !== status) {
      throw new Error(`Cannot move order from ${order.status} to ${status}`);
    }

    const updated = await this.orderRepository.updateStatus(
      id,
      status as UpdateableOrderStatus,
    );
    if (updated) await this.eventPublisher.publishOrderStatusUpdated(updated);
    return updated;
  }
}
