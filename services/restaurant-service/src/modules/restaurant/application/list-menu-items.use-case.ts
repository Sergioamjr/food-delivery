import { MenuItem } from "../domain/restaurant.entity";
import { IMenuItemRepositoryInterface } from "../domain/menu-item.interface.repository";

export class ListMenuItemsUseCase {
  constructor(private readonly menuItemRepository: IMenuItemRepositoryInterface) {}

  async execute(restaurantId: string): Promise<MenuItem[]> {
    return this.menuItemRepository.findByRestaurantId(restaurantId);
  }
}
