import { Order, UpdateableOrderStatus } from "./order.entity";

export interface IOrderRepositoryInterface {
  create(order: Order): Promise<void>;
  findById(id: string): Promise<Order | null>;
  updateStatus(id: string, status: UpdateableOrderStatus): Promise<Order | null>;
}
