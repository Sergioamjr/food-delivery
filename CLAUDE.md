# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Learning project: food delivery app (client/restaurant/delivery views) built as choreography-based
saga microservices on Node.js/TypeScript, to study event-driven architecture, AWS (ECS EC2, RDS,
SQS, SNS, API Gateway, S3, CloudFront), and GraphQL. Everything is mocked — no real auth requirement,
no real payment processing. See `SPEC.md` for product intent and
`docs/superpowers/specs/2026-06-26-food-delivery-microservices-design.md` for the full architecture
design (services, AWS mapping, communication patterns). `docs/superpowers/plans/` has the phased
implementation plan (Plan 1 = foundation, done; later plans add remaining services + UI).

Note: `SPEC.md` says auth isn't needed (users auto-mocked), but `user-service` already implements
real register/login with bcrypt + JWT. Treat the design spec/plan docs as source of truth over the
looser SPEC.md notes when they conflict.

## Commands

Root (Turborepo, npm workspaces across `apps/*`, `services/*`, `packages/*`):

```bash
npm run dev              # turbo run dev — all services, watch mode
npm run build            # turbo run build — respects dependency graph (^build)
npm run test             # turbo run test — depends on build first
docker compose up -d     # start Postgres (5432) + LocalStack (4566: sqs, sns, s3)
```

Per-service/package (cd into `services/<name>` or `packages/<name>`):

```bash
npm run dev              # ts-node-dev --respawn src/index.ts (services) / tsc --watch (packages)
npm run build             # tsc
npx jest                  # run all tests
npx jest path/to.test.ts  # single test file
npx jest -t "test name"   # single test by name
```

Services needing Postgres (order/restaurant/payment/delivery/notification/user-service) require
`docker compose up -d` first. `user-service` tests load `DATABASE_URL`/`JWT_SECRET` via
`src/__tests__/setup.ts` (jest `setupFiles`) pointed at `food_delivery_test`.

No lint script currently configured despite `turbo.json` not defining one (root `package.json` has
no `lint` script either — don't assume one exists).

## Architecture

### Service boundaries and topology

- **api-gateway** (`services/api-gateway`, port 3000): single HTTP entry point. Uses
  `http-proxy-middleware`'s `pathFilter` (not `app.use('/prefix', proxy)`) to route without
  stripping the path prefix — `/auth/**`, `/users/**` → user-service (3001); `/restaurants/**` →
  restaurant-service (3002); `/orders/**` → order-service (3003).
- **user-service** (3001): REST only, Postgres, bcrypt + JWT auth. The one service NOT using the
  hexagonal module layout below — routes/middleware live flat under `src/routes`, `src/middleware`.
- **restaurant-service** (3002): REST (catalog/menu CRUD) + SQS consumer. Owns its own `order`
  module too (a read/reaction-side view of orders from the restaurant's perspective), separate from
  order-service's `order` module.
- **order-service** (3003): REST (create/get/patch order status) + SQS consumer
  (`restaurant-order.consumer.ts`) reacting to restaurant decisions.
- **payment-service** (3004), **delivery-service** (3005), **notification-service** (3006): stubs
  only (`src/index.ts` has TODOs) — no REST API, pure SQS consumers by design once built.
  notification-service never publishes; payment/delivery consume and publish.

### Module structure (order-service, restaurant-service)

Each domain module (`src/modules/<name>/`) follows a hexagonal layout:

```
domain/            interfaces + entities (order.entity.ts, order.interface.repository.ts, ...)
application/       use-cases, one class per action (create-order.use-case.ts, ...)
infrastructure/    concrete adapters (order.repository.ts using pg, order.event-publisher.ts using SNS)
presentation/      express Router wiring (order.routes.ts) — instantiates repo/publisher/use-cases directly, no DI container
```

`user-service` predates this pattern and does not follow it — don't "fix" it to match unless asked.

### Event-driven saga (choreography, no orchestrator)

Flow, all via SNS topics fanning out to per-consumer SQS queues (+ DLQs), set up locally by
`infra/localstack/init-queues.sh`:

```
order-service      --SNS order.placed-->           payment-service, restaurant-service, notification-service
payment-service    --SNS payment.confirmed/failed--> delivery-service, notification-service
restaurant-service --SNS restaurant.order_*-->      order-service (order.status catches up)
delivery-service   --SNS delivery.status_updated--> notification-service
```

Each service reacts and publishes independently; a failure leaves the message in SQS for
retry/DLQ — no central saga coordinator. `packages/event-schemas` defines the wire contracts
(`BaseEvent` + typed payloads) shared at compile time between publishers and consumers — always add
new event types there, exported from its `index.ts`.

**SNS→SQS envelope gotcha**: messages arrive wrapped (`{ Message: "<json string>", ... }`) unless
`RawMessageDelivery` is enabled on the subscription. Every consumer's `parseEvent` unwraps this —
follow the same pattern (see `restaurant-order.consumer.ts` / `order-placed.consumer.ts`) for new
consumers instead of assuming a raw payload.

### Shared packages

- `packages/shared-types`: cross-service domain interfaces (`User`, `Order`, `Restaurant`, etc.) —
  the contract for REST payloads.
- `packages/event-schemas`: SNS/SQS message contracts, depends on `shared-types`.
- `packages/http-client`: `createHttpClient(baseURL, options)` wraps axios with an `opossum` circuit
  breaker (each call gets its own breaker instance around the axios call) for internal service-to-
  service REST calls — use this instead of raw axios/fetch when one service needs to call another
  synchronously.

### Infra

`docker-compose.yml` runs Postgres (single instance, one schema per service — not one instance per
service) and LocalStack (SQS/SNS/S3) for zero-cost local dev; no AWS credentials needed locally.
`infra/terraform/` will hold the real AWS resources (ECS EC2, RDS, SNS/SQS, API Gateway, S3,
CloudFront) — empty so far. Rule of thumb from the design spec: develop locally, only deploy to AWS
for testing/demos, tear down EC2/RDS when done to stay within free-tier credits.
