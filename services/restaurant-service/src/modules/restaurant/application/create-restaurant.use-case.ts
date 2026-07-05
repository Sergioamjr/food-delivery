import { v4 as uuidv4 } from "uuid";
import { Restaurant } from "../domain/restaurant.entity";
import { IRestaurantRepositoryInterface } from "../domain/restaurant.interface.repository";

export type CreateRestaurantInput = {
  ownerId: string;
  name: string;
  description?: string;
};

export class CreateRestaurantUseCase {
  constructor(private readonly restaurantRepository: IRestaurantRepositoryInterface) {}

  async execute(input: CreateRestaurantInput): Promise<Restaurant> {
    const { ownerId, name, description } = input;

    if (!ownerId || !name) {
      throw new Error("Missing required fields");
    }

    const restaurant: Restaurant = {
      id: uuidv4(),
      ownerId,
      name,
      description,
    };

    await this.restaurantRepository.create(restaurant);
    return restaurant;
  }
}
