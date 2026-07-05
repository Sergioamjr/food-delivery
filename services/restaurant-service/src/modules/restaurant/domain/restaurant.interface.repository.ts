import { Restaurant } from "./restaurant.entity";

export interface IRestaurantRepositoryInterface {
  create(restaurant: Restaurant): Promise<void>;
  findById(id: string): Promise<Restaurant | null>;
  findAll(): Promise<Restaurant[]>;
}
