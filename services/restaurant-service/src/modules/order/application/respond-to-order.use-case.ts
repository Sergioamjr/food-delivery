import { RestaurantOrder } from "../domain/order.entity";
import { IOrderRepositoryInterface } from "../domain/order.interface.repository";
import { IOrderEventPublisher } from "../domain/order.interface.event-publisher";

export type OrderDecision = "accept" | "reject";

export type RespondToOrderInput = {
  orderId: string;
  decision: OrderDecision;
  reason?: string;
};

export class RespondToOrderUseCase {
  constructor(
    private readonly orderRepository: IOrderRepositoryInterface,
    private readonly eventPublisher: IOrderEventPublisher,
  ) {}

  async execute(input: RespondToOrderInput): Promise<RestaurantOrder | null> {
    const { orderId, decision, reason } = input;

    if (decision !== "accept" && decision !== "reject") {
      throw new Error("Invalid decision. Must be one of: accept, reject");
    }

    const order = await this.orderRepository.findById(orderId);
    if (!order) return null;

    if (order.status !== "pending") {
      throw new Error(`Order cannot be responded to from status: ${order.status}`);
    }

    if (decision === "reject") {
      const rejected = await this.orderRepository.reject(
        orderId,
        reason ?? "Rejected by restaurant",
      );
      if (rejected) await this.eventPublisher.publishOrderRejected(rejected);
      return rejected;
    }

    const confirmed = await this.orderRepository.confirm(orderId);
    if (confirmed) await this.eventPublisher.publishOrderAccepted(confirmed);
    return confirmed;
  }
}
