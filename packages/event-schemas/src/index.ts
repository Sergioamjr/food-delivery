// TODO: create order-events.ts, payment-events.ts, delivery-events.ts and export them here
// Example: export * from './order-events';

// Learning goal: SNS/SQS messages are just JSON. These interfaces define the shape
// of every message published to SNS and consumed from SQS.
// If order-service publishes { orderId, customerId, totalAmount },
// payment-service knows exactly what fields to expect — enforced at compile time.

// Every event should extend BaseEvent:
export interface BaseEvent {
  eventId: string; // unique message ID (use uuid)
  occurredAt: string; // ISO 8601 timestamp
  version: "1.0";
}

export * from "./order-events";
export * from "./payment-events";
export * from "./delivery-events";
export * from "./restaurant-events";
