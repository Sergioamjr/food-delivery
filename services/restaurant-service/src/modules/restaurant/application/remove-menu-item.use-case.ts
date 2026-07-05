import { IMenuItemRepositoryInterface } from "../domain/menu-item.interface.repository";

export class RemoveMenuItemUseCase {
  constructor(private readonly menuItemRepository: IMenuItemRepositoryInterface) {}

  async execute(id: string): Promise<boolean> {
    return this.menuItemRepository.delete(id);
  }
}
