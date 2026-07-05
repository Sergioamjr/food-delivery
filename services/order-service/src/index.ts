import "dotenv/config";
import express, { Router } from "express";
import { orderRoutes } from "./modules/order/presentation/order.routes";
import { initDb } from "./db";
import { OrderRepository } from "./modules/order/infrastructure/order.repository";
import { UpdateOrderStatusUseCase } from "./modules/order/application/update-order-status.use-case";
import { RestaurantOrderConsumer } from "./events/restaurant-order.consumer";

const PORT = process.env.PORT ?? 3003;

async function main() {
  await initDb();

  const app = express();
  app.use(express.json());
  app.get("/health", (_req, res) => res.json({ status: "ok" }));

  const router = Router();
  orderRoutes(router);
  app.use("/orders", router);

  app.listen(PORT, () => console.log(`order-service running on :${PORT}`));

  if (process.env.ORDER_QUEUE_URL) {
    const updateOrderStatusUseCase = new UpdateOrderStatusUseCase(new OrderRepository());
    const consumer = new RestaurantOrderConsumer(
      updateOrderStatusUseCase,
      process.env.ORDER_QUEUE_URL,
    );
    consumer.start();
  }
}

main().catch(console.error);
