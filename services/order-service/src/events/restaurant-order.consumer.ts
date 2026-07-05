import { ReceiveMessageCommand, DeleteMessageCommand, Message } from "@aws-sdk/client-sqs";
import {
  RestaurantOrderAcceptedEvent,
  RestaurantOrderRejectedEvent,
  RestaurantOrderStatusUpdatedEvent,
} from "@food-delivery/event-schemas";
import { sqs } from "./sqs-client";
import { UpdateOrderStatusUseCase } from "../modules/order/application/update-order-status.use-case";

type RestaurantOrderEvent =
  | RestaurantOrderAcceptedEvent
  | RestaurantOrderRejectedEvent
  | RestaurantOrderStatusUpdatedEvent;

function parseEvent(message: Message): RestaurantOrderEvent | null {
  if (!message.Body) return null;
  const body = JSON.parse(message.Body);
  // SNS-to-SQS delivery wraps the published event in an envelope unless
  // RawMessageDelivery is enabled on the subscription.
  const payload = typeof body.Message === "string" ? JSON.parse(body.Message) : body;
  return payload as RestaurantOrderEvent;
}

export class RestaurantOrderConsumer {
  private running = false;

  constructor(
    private readonly updateOrderStatusUseCase: UpdateOrderStatusUseCase,
    private readonly queueUrl: string,
  ) {}

  start(): void {
    this.running = true;
    this.poll().catch((error) => console.error("RestaurantOrderConsumer crashed:", error));
  }

  stop(): void {
    this.running = false;
  }

  private async poll(): Promise<void> {
    while (this.running) {
      const result = await sqs.send(
        new ReceiveMessageCommand({
          QueueUrl: this.queueUrl,
          MaxNumberOfMessages: 10,
          WaitTimeSeconds: 20,
        }),
      );

      for (const message of result.Messages ?? []) {
        await this.handle(message);
      }
    }
  }

  private async handle(message: Message): Promise<void> {
    try {
      const event = parseEvent(message);
      if (event) await this.dispatch(event);
      await sqs.send(
        new DeleteMessageCommand({
          QueueUrl: this.queueUrl,
          ReceiptHandle: message.ReceiptHandle,
        }),
      );
    } catch (error) {
      console.error("Failed to process restaurant order message:", error);
    }
  }

  private async dispatch(event: RestaurantOrderEvent): Promise<void> {
    switch (event.type) {
      case "restaurant.order_accepted":
        await this.updateOrderStatusUseCase.execute(event.payload.orderId, "confirmed");
        break;
      case "restaurant.order_rejected":
        await this.updateOrderStatusUseCase.execute(event.payload.orderId, "cancelled");
        break;
      case "restaurant.order_status_updated":
        await this.updateOrderStatusUseCase.execute(event.payload.orderId, event.payload.status);
        break;
    }
  }
}
