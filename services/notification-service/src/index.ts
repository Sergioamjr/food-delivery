// Notification Service — consumes ALL event types, never publishes, never has a REST API
//
// Learning goal: fan-out pattern.
// One SNS topic (order.placed) has MULTIPLE SQS subscribers.
// notification-service gets its own SQS queue subscribed to order.placed,
// payment.confirmed, and delivery.status_updated.
// It reacts to all of them without any service knowing about it.
// Adding a new consumer never changes the publisher.

const PORT = process.env.PORT ?? 3006;

// TODO: poll notification-queue from SQS
// TODO: for each message, log "Sending notification: <event type> to <customerId>"
//       (mock — no real email/SMS needed for study)

console.log(`notification-service running on :${PORT}`);
