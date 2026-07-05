import { RestaurantOrder } from "../domain/order.entity";
import { IOrderRepositoryInterface } from "../domain/order.interface.repository";

export class ListOrdersUseCase {
  constructor(private readonly orderRepository: IOrderRepositoryInterface) {}

  async execute(restaurantId: string): Promise<RestaurantOrder[]> {
    if (!restaurantId) {
      throw new Error("Missing required field: restaurantId");
    }
    return this.orderRepository.findByRestaurantId(restaurantId);
  }
}
