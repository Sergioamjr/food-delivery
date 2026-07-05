import "dotenv/config";
import express, { Router } from "express";
import { orderRoutes } from "./modules/order/presentation/order.routes";
import { restaurantRoutes } from "./modules/restaurant/presentation/restaurant.routes";
import { initDb } from "./db";
import { OrderRepository } from "./modules/order/infrastructure/order.repository";
import { ReceiveOrderUseCase } from "./modules/order/application/receive-order.use-case";
import { OrderPlacedConsumer } from "./events/order-placed.consumer";

const PORT = process.env.PORT ?? 3007;

async function main() {
  await initDb();

  const app = express();
  app.use(express.json());
  app.get("/health", (_req, res) => res.json({ status: "ok" }));

  const orderRouter = Router();
  orderRoutes(orderRouter);
  app.use("/orders", orderRouter);

  const restaurantRouter = Router();
  restaurantRoutes(restaurantRouter);
  app.use("/restaurants", restaurantRouter);

  app.listen(PORT, () => console.log(`restaurant-service running on :${PORT}`));

  if (process.env.RESTAURANT_QUEUE_URL) {
    const receiveOrderUseCase = new ReceiveOrderUseCase(new OrderRepository());
    const consumer = new OrderPlacedConsumer(receiveOrderUseCase, process.env.RESTAURANT_QUEUE_URL);
    consumer.start();
  }
}

main().catch(console.error);
