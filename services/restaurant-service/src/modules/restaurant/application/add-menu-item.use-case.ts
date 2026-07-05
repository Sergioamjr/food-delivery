import { v4 as uuidv4 } from "uuid";
import { MenuItem } from "../domain/restaurant.entity";
import { IMenuItemRepositoryInterface } from "../domain/menu-item.interface.repository";
import { IRestaurantRepositoryInterface } from "../domain/restaurant.interface.repository";

export type AddMenuItemInput = {
  restaurantId: string;
  name: string;
  description?: string;
  price: number;
};

export class AddMenuItemUseCase {
  constructor(
    private readonly menuItemRepository: IMenuItemRepositoryInterface,
    private readonly restaurantRepository: IRestaurantRepositoryInterface,
  ) {}

  async execute(input: AddMenuItemInput): Promise<MenuItem> {
    const { restaurantId, name, description, price } = input;

    if (!restaurantId || !name || typeof price !== "number") {
      throw new Error("Missing required fields");
    }

    const restaurant = await this.restaurantRepository.findById(restaurantId);
    if (!restaurant) {
      throw new Error("Restaurant not found");
    }

    const item: MenuItem = {
      id: uuidv4(),
      restaurantId,
      name,
      description,
      price,
      available: true,
    };

    await this.menuItemRepository.create(item);
    return item;
  }
}
