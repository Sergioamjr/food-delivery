import { SNSClient, PublishCommand } from "@aws-sdk/client-sns";
import { v4 as uuidv4 } from "uuid";
import {
  RestaurantOrderAcceptedEvent,
  RestaurantOrderRejectedEvent,
  RestaurantOrderStatusUpdatedEvent,
} from "@food-delivery/event-schemas";
import { IOrderEventPublisher } from "../domain/order.interface.event-publisher";
import { RestaurantOrder } from "../domain/order.entity";

const sns = new SNSClient({
  region: process.env.AWS_REGION ?? "us-east-1",
  endpoint: process.env.AWS_ENDPOINT_URL,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID ?? "test",
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY ?? "test",
  },
});

export class OrderEventPublisher implements IOrderEventPublisher {
  async publishOrderAccepted(order: RestaurantOrder): Promise<void> {
    const event: RestaurantOrderAcceptedEvent = {
      eventId: uuidv4(),
      occurredAt: new Date().toISOString(),
      version: "1.0",
      type: "restaurant.order_accepted",
      payload: {
        orderId: order.id,
        restaurantId: order.restaurantId,
      },
    };
    await this.publish(event, process.env.ORDER_ACCEPTED_TOPIC_ARN);
  }

  async publishOrderRejected(order: RestaurantOrder): Promise<void> {
    const event: RestaurantOrderRejectedEvent = {
      eventId: uuidv4(),
      occurredAt: new Date().toISOString(),
      version: "1.0",
      type: "restaurant.order_rejected",
      payload: {
        orderId: order.id,
        restaurantId: order.restaurantId,
        reason: order.rejectionReason ?? "Rejected by restaurant",
      },
    };
    await this.publish(event, process.env.ORDER_REJECTED_TOPIC_ARN);
  }

  async publishOrderStatusUpdated(order: RestaurantOrder): Promise<void> {
    if (order.status !== "preparing" && order.status !== "ready") return;

    const event: RestaurantOrderStatusUpdatedEvent = {
      eventId: uuidv4(),
      occurredAt: new Date().toISOString(),
      version: "1.0",
      type: "restaurant.order_status_updated",
      payload: {
        orderId: order.id,
        restaurantId: order.restaurantId,
        status: order.status,
      },
    };
    await this.publish(event, process.env.ORDER_STATUS_UPDATED_TOPIC_ARN);
  }

  private async publish(
    event: { type: string },
    topicArn: string | undefined,
  ): Promise<void> {
    await sns.send(
      new PublishCommand({
        TopicArn: topicArn,
        Message: JSON.stringify(event),
        MessageAttributes: {
          eventType: { DataType: "String", StringValue: event.type },
        },
      }),
    );
  }
}
