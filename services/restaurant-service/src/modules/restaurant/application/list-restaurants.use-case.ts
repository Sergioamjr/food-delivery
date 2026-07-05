import { Restaurant } from "../domain/restaurant.entity";
import { IRestaurantRepositoryInterface } from "../domain/restaurant.interface.repository";

export class ListRestaurantsUseCase {
  constructor(private readonly restaurantRepository: IRestaurantRepositoryInterface) {}

  async execute(): Promise<Restaurant[]> {
    return this.restaurantRepository.findAll();
  }
}
