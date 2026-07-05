import { RestaurantOrder } from "../domain/order.entity";
import { IOrderRepositoryInterface } from "../domain/order.interface.repository";

export class GetOrderUseCase {
  constructor(private readonly orderRepository: IOrderRepositoryInterface) {}

  async execute(id: string): Promise<RestaurantOrder | null> {
    return this.orderRepository.findById(id);
  }
}
