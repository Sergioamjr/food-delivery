# Food Delivery Microservices — Design Spec

**Date:** 2026-06-26
**Stack:** Node.js, React, AWS (ECS EC2, RDS, SQS, SNS, API Gateway, S3, CloudFront)
**Repo:** Monorepo (Turborepo)

---

## 1. Goals

- Study microservices architecture patterns (saga, event-driven, circuit breaker)
- Study AWS services for compute, messaging, storage, and scaling
- Build a realistic food delivery domain with three user roles
- Stay within AWS free tier ($200 credits, 6-month validity)

---

## 2. Services

| Service                  | Responsibility                                                | Communicates via                                |
| ------------------------ | ------------------------------------------------------------- | ----------------------------------------------- |
| **user-service**         | Auth, customer/driver/restaurant profiles                     | REST (inbound)                                  |
| **restaurant-service**   | Restaurant catalog, menus, availability                       | REST (inbound), SQS (consumer)                  |
| **order-service**        | Order lifecycle: placed → confirmed → ready → delivered       | REST (inbound), SNS (publisher), SQS (consumer) |
| **payment-service**      | Charge customer, refunds, payment status                      | SQS (consumer), SNS (publisher)                 |
| **delivery-service**     | Driver assignment, tracking, delivery status                  | SQS (consumer), SNS (publisher)                 |
| **notification-service** | Email/SMS/push — reacts to events only, never called directly | SQS (consumer)                                  |
| **api-gateway**          | Single HTTP entry point, routes to services                   | REST (outbound), circuit breaker                |

---

## 3. Frontend Apps

**Single demo app** — one React app with three split-screen panels side by side. No login, no auth. The viewer watches the full order lifecycle play out in real time across all three panels simultaneously.

| Panel          | Perspective | Interactions                                                           |
| -------------- | ----------- | ---------------------------------------------------------------------- |
| **Customer**   | Left        | Browse menu, place order, see status updates in real time              |
| **Restaurant** | Center      | See incoming order appear, click "Preparing", click "Ready for pickup" |
| **Driver**     | Right       | See pickup request appear, click "Picked up", click "Delivered"        |

**Key UX goal:** user triggers an action in one panel (e.g. place order) and watches the ripple effect appear in the other panels automatically — powered by real backend events via polling or WebSocket.

No authentication. No session management. Hardcoded mock customer/restaurant/driver IDs for the demo.

Each panel is an independent React component. Deployed as one app to S3 + CloudFront.

> **Note for Plan 3 (UI phase):** Design as a single-page "event visualizer". Real-time updates via polling the order status endpoint every 2s (simple) or WebSocket (stretch goal). Focus on making the event flow _visible_ — status changes should animate or highlight to show causality.

---

## 4. Monorepo Structure

```
food-delivery/
├── apps/
│   ├── customer-ui/         # React (Vite)
│   ├── restaurant-ui/       # React (Vite)
│   └── driver-ui/           # React (Vite)
├── services/
│   ├── user-service/
│   ├── restaurant-service/
│   ├── order-service/
│   ├── payment-service/
│   ├── delivery-service/
│   └── notification-service/
├── packages/
│   ├── shared-types/        # TypeScript interfaces shared across services
│   ├── event-schemas/       # SNS/SQS message contracts (enforced at compile time)
│   └── http-client/         # Internal REST client with circuit breaker
├── infra/
│   └── terraform/           # All AWS resources as code
├── docker-compose.yml        # Local dev: all services + LocalStack
└── package.json              # Turborepo workspace root
```

Each service follows this internal structure:

```
<service>/
├── src/
│   ├── routes/
│   ├── controllers/
│   ├── services/
│   ├── repositories/
│   ├── events/              # SNS publishers + SQS consumers
│   └── index.ts
├── Dockerfile
└── package.json
```

---

## 5. Communication Patterns

### Sync (REST) — queries and direct requests

```
UI apps → API Gateway → user-service       (login, profile)
UI apps → API Gateway → restaurant-service (browse menu)
UI apps → API Gateway → order-service      (place order, get status)
```

### Async (SNS → SQS) — state changes and cross-service reactions

```
order-service publishes → SNS: order.placed
  ├── payment-service    (SQS: payment-queue)     → charges customer
  ├── restaurant-service (SQS: restaurant-queue)  → notifies restaurant
  └── notification-service (SQS: notification-queue) → sends confirmation

payment-service publishes → SNS: payment.confirmed
  ├── delivery-service   (SQS: delivery-queue)    → assigns driver
  └── notification-service (SQS: notification-queue) → sends receipt

delivery-service publishes → SNS: delivery.status_updated
  └── notification-service (SQS: notification-queue) → notifies customer/restaurant
```

### Pattern: Choreography-based Saga

No central orchestrator. Each service reacts to events and publishes its own. Order Service never calls Payment directly. Failure in one service = message stays in SQS queue for retry or moves to dead-letter queue (DLQ).

### Circuit Breaker

`packages/http-client` wraps all internal REST calls with a circuit breaker. If a downstream service is unavailable, the circuit opens and fails fast — prevents cascade failures.

---

## 6. AWS Infrastructure

```
                    ┌─────────────┐
                    │  CloudFront │  CDN for React apps
                    └──────┬──────┘
                           │
              ┌────────────┼────────────┐
              ▼            ▼            ▼
     S3: customer-ui  S3: restaurant-ui  S3: driver-ui

                    ┌─────────────┐
  clients ────────► │ API Gateway │  managed HTTP entry point
                    └──────┬──────┘
                           │ REST
                    ┌──────▼──────────────────┐
                    │  EC2 t2.micro (×2)       │  ECS EC2 launch type
                    │  ┌──────────────────┐   │
                    │  │   ECS Cluster    │   │  all 6 services as containers
                    │  └──────────────────┘   │
                    └──────┬──────────────────┘
          ┌───────────────┬┴──────────────┐
          ▼               ▼               ▼
   RDS t3.micro      SNS Topics       SQS Queues + DLQs
   PostgreSQL        order.placed     payment-queue
   (one schema       payment.confirmed restaurant-queue
    per service)     delivery.updated notification-queue
                                      delivery-queue
```

### Scaling

- **ECS Service Auto Scaling:** CPU > 70% → scale out tasks within EC2 capacity
- **SQS-driven scaling:** queue depth > 100 messages → CloudWatch alarm → scale out consumer tasks
- **RDS:** single t3.micro in dev; add read replica for restaurant-service (read-heavy) when needed

### Free Tier Mapping

AWS updated free tier on July 15, 2025. New accounts use a **credit-based model** instead of the old hours-based model.

| Resource         | Type         | Details                                       |
| ---------------- | ------------ | --------------------------------------------- |
| **ECS**          | Always free  | No ECS charge — pay only for EC2 underneath   |
| **EC2**          | Credit-based | Covered by $200 credits (6 months)            |
| **RDS t3.micro** | Credit-based | Covered by $200 credits (6 months)            |
| **SQS**          | Always free  | 1M requests/month, permanent                  |
| **SNS**          | Always free  | 1M publishes/month, permanent                 |
| **CloudFront**   | Always free  | 100GB transfer + 1M requests/month, permanent |
| **API Gateway**  | 12-month     | 1M REST calls/month for 12 months             |
| **S3**           | Credit-based | Covered by $200 credits (6 months)            |

**Credit validity:** $200 credits expire 6 months after account creation. After expiry, SQS/SNS/CloudFront remain free; EC2/RDS/S3/API Gateway incur normal charges.

---

## 7. Cost Management

**Rule: develop locally, deploy to AWS only for testing/demos.**

- All services run via `docker-compose` + LocalStack locally — zero AWS cost during dev
- Deploy to AWS only when testing real infra behavior or showing progress
- Tear down EC2/RDS instances when not actively testing (`terraform destroy`)
- Use a single RDS instance with multiple schemas in dev (not one instance per service)
- Set AWS billing alerts at $10 and $50 to avoid surprise charges

**Estimated AWS usage per testing session (2-3 hours):**

- EC2 t2.micro: ~$0.012/hr × 2 = ~$0.07/session
- RDS t3.micro: ~$0.017/hr = ~$0.05/session
- SQS/SNS/CloudFront/API Gateway: negligible at study traffic

$200 credits cover ~1,400 hours of EC2+RDS combined — plenty for 6 months of study sessions.

---

## 8. Local Development

`docker-compose.yml` runs:

- All 6 services
- LocalStack (emulates SQS, SNS, S3 locally — zero AWS cost during dev)
- PostgreSQL (one container, multiple schemas)

Developers never need AWS credentials to run the project locally.

---

## 9. Patterns to Study

| Pattern                   | Where applied                        |
| ------------------------- | ------------------------------------ |
| Saga (choreography)       | Order → Payment → Delivery flow      |
| Event-driven architecture | SNS/SQS async communication          |
| Circuit breaker           | `http-client` package on REST calls  |
| Dead-letter queue         | SQS DLQ for failed message handling  |
| Database per service      | Each service owns its schema         |
| API Gateway pattern       | Single entry point, internal routing |
| Auto-scaling              | CloudWatch + ECS scaling policies    |
| Infrastructure as Code    | Terraform for all AWS resources      |

---

## 10. Out of Scope

- Authentication/login — UI is a demo visualizer, no real user accounts needed
- Real payment processing — mock payment-service responses
- Real SMS/email — notification-service logs events, no real provider
- Kubernetes — deliberately excluded, EC2+ECS sufficient for study goals
- Module Federation — separate apps suffice, avoid Webpack complexity
