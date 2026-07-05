import { Router, Request, Response } from "express";
import { CreateOrderUseCase } from "../application/create-order.use-case";
import { GetOrderUseCase } from "../application/get-order.use-case";
import { UpdateOrderStatusUseCase } from "../application/update-order-status.use-case";
import { OrderRepository } from "../infrastructure/order.repository";
import { OrderEventPublisher } from "../infrastructure/order.event-publisher";

export function orderRoutes(router: Router): void {
  const orderRepository = new OrderRepository();
  const eventPublisher = new OrderEventPublisher();
  const createOrderUseCase = new CreateOrderUseCase(orderRepository, eventPublisher);
  const getOrderUseCase = new GetOrderUseCase(orderRepository);
  const updateOrderStatusUseCase = new UpdateOrderStatusUseCase(orderRepository);

  router.post("/", async (req: Request, res: Response) => {
    const { customerId, restaurantId, items } = req.body;
    try {
      const order = await createOrderUseCase.execute({ customerId, restaurantId, items });
      res.status(201).json(order);
    } catch (error) {
      if (error instanceof Error && error.message === "Missing required fields") {
        res.status(400).json({ error: error.message });
        return;
      }
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  router.get("/:id", async (req: Request, res: Response) => {
    try {
      const order = await getOrderUseCase.execute(req.params.id);
      if (!order) {
        res.status(404).json({ error: "Order not found" });
        return;
      }
      res.json(order);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  router.patch("/:id/status", async (req: Request, res: Response) => {
    try {
      const order = await updateOrderStatusUseCase.execute(req.params.id, req.body.status);
      if (!order) {
        res.status(404).json({ error: "Order not found" });
        return;
      }
      res.json(order);
    } catch (error) {
      if (error instanceof Error && error.message.startsWith("Invalid status")) {
        res.status(400).json({ error: error.message });
        return;
      }
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
}
