// Delivery Service — TODO: implement
//
// Placeholder entrypoint so the dev/build pipeline runs. No logic yet.

const PORT = process.env.PORT ?? 3005;

// TODO: expose REST API for delivery tracking / courier assignment
// TODO: consume relevant events from SQS

console.log(`delivery-service running on :${PORT}`);
