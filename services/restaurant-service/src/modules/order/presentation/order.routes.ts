import { Router, Request, Response } from "express";
import { ReceiveOrderUseCase } from "../application/receive-order.use-case";
import { GetOrderUseCase } from "../application/get-order.use-case";
import { ListOrdersUseCase } from "../application/list-orders.use-case";
import { RespondToOrderUseCase } from "../application/respond-to-order.use-case";
import { UpdateOrderStatusUseCase } from "../application/update-order-status.use-case";
import { OrderRepository } from "../infrastructure/order.repository";
import { OrderEventPublisher } from "../infrastructure/order.event-publisher";

export function orderRoutes(router: Router): void {
  const orderRepository = new OrderRepository();
  const eventPublisher = new OrderEventPublisher();

  const receiveOrderUseCase = new ReceiveOrderUseCase(orderRepository);
  const getOrderUseCase = new GetOrderUseCase(orderRepository);
  const listOrdersUseCase = new ListOrdersUseCase(orderRepository);
  const respondToOrderUseCase = new RespondToOrderUseCase(orderRepository, eventPublisher);
  const updateOrderStatusUseCase = new UpdateOrderStatusUseCase(
    orderRepository,
    eventPublisher,
  );

  // Receive an order from a customer (via order-service)
  router.post("/", async (req: Request, res: Response) => {
    const { orderId, restaurantId, customerId, items, totalAmount } = req.body;
    try {
      const order = await receiveOrderUseCase.execute({
        orderId,
        restaurantId,
        customerId,
        items,
        totalAmount,
      });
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

  // List all orders for a restaurant
  router.get("/", async (req: Request, res: Response) => {
    try {
      const orders = await listOrdersUseCase.execute(req.query.restaurantId as string);
      res.json(orders);
    } catch (error) {
      if (error instanceof Error && error.message.startsWith("Missing required field")) {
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

  // Accept or reject an order
  router.patch("/:id/decision", async (req: Request, res: Response) => {
    try {
      const order = await respondToOrderUseCase.execute({
        orderId: req.params.id,
        decision: req.body.decision,
        reason: req.body.reason,
      });
      if (!order) {
        res.status(404).json({ error: "Order not found" });
        return;
      }
      res.json(order);
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message.startsWith("Invalid decision") ||
          error.message.startsWith("Order cannot be responded to"))
      ) {
        res.status(400).json({ error: error.message });
        return;
      }
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Update order status (e.g., preparing, ready for pickup)
  router.patch("/:id/status", async (req: Request, res: Response) => {
    try {
      const order = await updateOrderStatusUseCase.execute(req.params.id, req.body.status);
      if (!order) {
        res.status(404).json({ error: "Order not found" });
        return;
      }
      res.json(order);
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message.startsWith("Invalid status") ||
          error.message.startsWith("Cannot move order"))
      ) {
        res.status(400).json({ error: error.message });
        return;
      }
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
}
