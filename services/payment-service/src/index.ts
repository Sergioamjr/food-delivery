// Payment Service — consumes order.placed, publishes payment.confirmed or payment.failed
//
// Learning goal: this service has NO REST API exposed to clients.
// It only reacts to SQS messages. This is a pure event-driven service.
// It runs a polling loop against SQS (long-polling, 20s wait).
//
// Flow:
//   1. SQS receives order.placed (via SNS subscription)
//   2. This service polls, gets the message
//   3. Calls mock payment logic
//   4. Publishes payment.confirmed (or payment.failed) to SNS
//   5. Deletes message from SQS (ack)

const PORT = process.env.PORT ?? 3004;

// TODO: start SQS consumer loop
// TODO: add health check HTTP server (ECS needs it to verify the task is alive)

console.log(`payment-service running on :${PORT}`);
