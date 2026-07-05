import { ReceiveMessageCommand, DeleteMessageCommand, Message } from "@aws-sdk/client-sqs";
import { OrderPlacedEvent } from "@food-delivery/event-schemas";
import { sqs } from "./sqs-client";
import { ReceiveOrderUseCase } from "../modules/order/application/receive-order.use-case";

function parseEvent(message: Message): OrderPlacedEvent | null {
  if (!message.Body) return null;
  const body = JSON.parse(message.Body);
  // SNS-to-SQS delivery wraps the published event in an envelope unless
  // RawMessageDelivery is enabled on the subscription.
  const payload = typeof body.Message === "string" ? JSON.parse(body.Message) : body;
  return payload as OrderPlacedEvent;
}

export class OrderPlacedConsumer {
  private running = false;

  constructor(
    private readonly receiveOrderUseCase: ReceiveOrderUseCase,
    private readonly queueUrl: string,
  ) {}

  start(): void {
    this.running = true;
    this.poll().catch((error) => console.error("OrderPlacedConsumer crashed:", error));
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
      if (event?.type === "order.placed") {
        await this.receiveOrderUseCase.execute({
          orderId: event.payload.orderId,
          restaurantId: event.payload.restaurantId,
          customerId: event.payload.customerId,
          items: event.payload.items,
          totalAmount: event.payload.totalAmount,
        });
      }
      await sqs.send(
        new DeleteMessageCommand({
          QueueUrl: this.queueUrl,
          ReceiptHandle: message.ReceiptHandle,
        }),
      );
    } catch (error) {
      console.error("Failed to process order.placed message:", error);
    }
  }
}
