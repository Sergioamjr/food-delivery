import { SNSClient, PublishCommand } from "@aws-sdk/client-sns";
import { v4 as uuidv4 } from "uuid";
import { OrderPlacedEvent } from "@food-delivery/event-schemas";
import { IOrderEventPublisher } from "../domain/order.interface.event-publisher";
import { Order } from "../domain/order.entity";

const sns = new SNSClient({
  region: process.env.AWS_REGION ?? "us-east-1",
  endpoint: process.env.AWS_ENDPOINT_URL,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID ?? "test",
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY ?? "test",
  },
});

export class OrderEventPublisher implements IOrderEventPublisher {
  async publishOrderPlaced(order: Order): Promise<void> {
    const event: OrderPlacedEvent = {
      eventId: uuidv4(),
      occurredAt: new Date().toISOString(),
      version: "1.0",
      type: "order.placed",
      payload: {
        orderId: order.id,
        customerId: order.customerId,
        restaurantId: order.restaurantId,
        items: order.items,
        totalAmount: order.totalAmount,
      },
    };

    await sns.send(
      new PublishCommand({
        TopicArn: process.env.ORDER_PLACED_TOPIC_ARN,
        Message: JSON.stringify(event),
        MessageAttributes: {
          eventType: { DataType: "String", StringValue: "order.placed" },
        },
      }),
    );
  }
}
