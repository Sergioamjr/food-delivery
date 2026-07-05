import { MenuItem } from "./restaurant.entity";

export type MenuItemUpdate = Partial<
  Pick<MenuItem, "name" | "description" | "price" | "available">
>;

export interface IMenuItemRepositoryInterface {
  create(item: MenuItem): Promise<void>;
  findById(id: string): Promise<MenuItem | null>;
  findByRestaurantId(restaurantId: string): Promise<MenuItem[]>;
  update(id: string, update: MenuItemUpdate): Promise<MenuItem | null>;
  delete(id: string): Promise<boolean>;
}
