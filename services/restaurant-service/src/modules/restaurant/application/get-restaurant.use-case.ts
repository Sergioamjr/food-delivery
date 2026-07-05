import { Restaurant } from "../domain/restaurant.entity";
import { IRestaurantRepositoryInterface } from "../domain/restaurant.interface.repository";

export class GetRestaurantUseCase {
  constructor(private readonly restaurantRepository: IRestaurantRepositoryInterface) {}

  async execute(id: string): Promise<Restaurant | null> {
    return this.restaurantRepository.findById(id);
  }
}
