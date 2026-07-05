import { MenuItem } from "../domain/restaurant.entity";
import {
  IMenuItemRepositoryInterface,
  MenuItemUpdate,
} from "../domain/menu-item.interface.repository";

export class UpdateMenuItemUseCase {
  constructor(private readonly menuItemRepository: IMenuItemRepositoryInterface) {}

  async execute(id: string, update: MenuItemUpdate): Promise<MenuItem | null> {
    const fields = Object.fromEntries(
      Object.entries(update).filter(([, value]) => value !== undefined),
    ) as MenuItemUpdate;

    if (Object.keys(fields).length === 0) {
      throw new Error("No fields to update");
    }
    return this.menuItemRepository.update(id, fields);
  }
}
