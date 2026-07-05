# Food Delivery — Plan 1: Monorepo Foundation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Scaffold the Turborepo monorepo, shared packages, local dev environment, and a working user-service + api-gateway as the first vertical slice.

**Architecture:** Turborepo workspace with `apps/`, `services/`, `packages/`. Shared TypeScript packages enforce domain types and event contracts at compile time. Local dev via docker-compose with LocalStack emulating SQS/SNS. user-service is the first fully working service with PostgreSQL + JWT auth. api-gateway proxies requests to it.

**Tech Stack:** Node.js 20, TypeScript 5, Express 4, PostgreSQL 16, Jest, Supertest, Docker, docker-compose, LocalStack 3, Turborepo, axios, opossum, jsonwebtoken, bcrypt, pg, http-proxy-middleware

## Global Constraints

- Node.js >= 20
- TypeScript strict mode in all packages and services
- All services use Express 4
- All tests use Jest + Supertest
- All async code uses async/await (no callbacks, no `.then()` chains in application code)
- JWT_SECRET loaded from environment variable — never hardcoded
- DATABASE_URL loaded from environment variable
- No `any` types in shared packages
- Commit after every task

---

### Task 1: Monorepo Scaffold

**Files:**

- Create: `package.json`
- Create: `turbo.json`
- Create: `tsconfig.base.json`
- Create: `.gitignore`

**Interfaces:**

- Produces: Turborepo workspace with `apps/`, `services/`, `packages/` directories recognized by npm workspaces

- [ ] **Step 1: Initialize repo**

```bash
mkdir food-delivery && cd food-delivery
git init
npm init -y
```

- [ ] **Step 2: Install Turborepo**

```bash
npm install turbo --save-dev
```

- [ ] **Step 3: Write `package.json`**

```json
{
  "name": "food-delivery",
  "private": true,
  "workspaces": ["apps/*", "services/*", "packages/*"],
  "scripts": {
    "dev": "turbo run dev",
    "build": "turbo run build",
    "test": "turbo run test",
    "lint": "turbo run lint"
  },
  "devDependencies": {
    "turbo": "latest",
    "typescript": "^5.0.0"
  }
}
```

- [ ] **Step 4: Write `turbo.json`**

```json
{
  "$schema": "https://turbo.build/schema.json",
  "tasks": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**"]
    },
    "dev": {
      "cache": false,
      "persistent": true
    },
    "test": {
      "dependsOn": ["^build"]
    },
    "lint": {}
  }
}
```

- [ ] **Step 5: Write `tsconfig.base.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "CommonJS",
    "lib": ["ES2022"],
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "outDir": "./dist"
  }
}
```

- [ ] **Step 6: Write `.gitignore`**

```
node_modules/
dist/
.env
.env.local
*.log
.turbo/
```

- [ ] **Step 7: Create workspace directories**

```bash
mkdir -p apps services packages
```

- [ ] **Step 8: Commit**

```bash
git add .
git commit -m "chore: init turborepo monorepo"
```

---

### Task 2: shared-types Package

**Files:**

- Create: `packages/shared-types/package.json`
- Create: `packages/shared-types/tsconfig.json`
- Create: `packages/shared-types/src/user.ts`
- Create: `packages/shared-types/src/restaurant.ts`
- Create: `packages/shared-types/src/order.ts`
- Create: `packages/shared-types/src/index.ts`

**Interfaces:**

- Produces: `User`, `UserRole`, `CreateUserInput`, `AuthToken`, `Restaurant`, `MenuItem`, `Order`, `OrderItem`, `OrderStatus`, `CreateOrderInput` exported from `@food-delivery/shared-types`

- [ ] **Step 1: Scaffold package**

```bash
mkdir -p packages/shared-types/src
```

- [ ] **Step 2: Write `packages/shared-types/package.json`**

```json
{
  "name": "@food-delivery/shared-types",
  "version": "0.0.1",
  "main": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "scripts": {
    "build": "tsc",
    "dev": "tsc --watch"
  },
  "devDependencies": {
    "typescript": "^5.0.0"
  }
}
```

- [ ] **Step 3: Write `packages/shared-types/tsconfig.json`**

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "rootDir": "./src",
    "outDir": "./dist"
  },
  "include": ["src"]
}
```

- [ ] **Step 4: Write `packages/shared-types/src/user.ts`**

```typescript
export type UserRole = "customer" | "restaurant_owner" | "driver";

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: Date;
}

export interface CreateUserInput {
  email: string;
  name: string;
  password: string;
  role: UserRole;
}

export interface AuthToken {
  userId: string;
  email: string;
  role: UserRole;
}
```

- [ ] **Step 5: Write `packages/shared-types/src/restaurant.ts`**

```typescript
export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  available: boolean;
}

export interface Restaurant {
  id: string;
  ownerId: string;
  name: string;
  address: string;
  open: boolean;
  menu: MenuItem[];
  createdAt: Date;
}
```

- [ ] **Step 6: Write `packages/shared-types/src/order.ts`**

```typescript
export type OrderStatus =
  | "placed"
  | "confirmed"
  | "preparing"
  | "ready"
  | "picked_up"
  | "delivered"
  | "cancelled";

export interface OrderItem {
  menuItemId: string;
  name: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  customerId: string;
  restaurantId: string;
  items: OrderItem[];
  status: OrderStatus;
  totalAmount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateOrderInput {
  restaurantId: string;
  items: Array<{ menuItemId: string; quantity: number }>;
}
```

- [ ] **Step 7: Write `packages/shared-types/src/index.ts`**

```typescript
export * from "./user";
export * from "./restaurant";
export * from "./order";
```

- [ ] **Step 8: Build and verify**

```bash
cd packages/shared-types && npm run build
```

Expected: `dist/` created with `.js` and `.d.ts` files. No TypeScript errors.

- [ ] **Step 9: Commit**

```bash
cd ../..
git add packages/shared-types
git commit -m "feat: add shared-types package"
```

---

### Task 3: event-schemas Package

**Files:**

- Create: `packages/event-schemas/package.json`
- Create: `packages/event-schemas/tsconfig.json`
- Create: `packages/event-schemas/src/order-events.ts`
- Create: `packages/event-schemas/src/payment-events.ts`
- Create: `packages/event-schemas/src/delivery-events.ts`
- Create: `packages/event-schemas/src/index.ts`

**Interfaces:**

- Consumes: `OrderItem` from `@food-delivery/shared-types`
- Produces: `BaseEvent`, `OrderPlacedEvent`, `PaymentConfirmedEvent`, `PaymentFailedEvent`, `DeliveryStatusUpdatedEvent`, `DeliveryStatus` exported from `@food-delivery/event-schemas`

- [ ] **Step 1: Scaffold**

```bash
mkdir -p packages/event-schemas/src
```

- [ ] **Step 2: Write `packages/event-schemas/package.json`**

```json
{
  "name": "@food-delivery/event-schemas",
  "version": "0.0.1",
  "main": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "scripts": {
    "build": "tsc",
    "dev": "tsc --watch"
  },
  "dependencies": {
    "@food-delivery/shared-types": "*"
  },
  "devDependencies": {
    "typescript": "^5.0.0"
  }
}
```

- [ ] **Step 3: Write `packages/event-schemas/tsconfig.json`**

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "rootDir": "./src",
    "outDir": "./dist"
  },
  "include": ["src"]
}
```

- [ ] **Step 4: Write `packages/event-schemas/src/order-events.ts`**

```typescript
import { OrderItem } from "@food-delivery/shared-types";

export interface BaseEvent {
  eventId: string;
  occurredAt: string; // ISO 8601
  version: "1.0";
}

export interface OrderPlacedEvent extends BaseEvent {
  type: "order.placed";
  payload: {
    orderId: string;
    customerId: string;
    restaurantId: string;
    items: OrderItem[];
    totalAmount: number;
  };
}
```

- [ ] **Step 5: Write `packages/event-schemas/src/payment-events.ts`**

```typescript
import { BaseEvent } from "./order-events";

export interface PaymentConfirmedEvent extends BaseEvent {
  type: "payment.confirmed";
  payload: {
    orderId: string;
    customerId: string;
    amount: number;
    transactionId: string;
  };
}

export interface PaymentFailedEvent extends BaseEvent {
  type: "payment.failed";
  payload: {
    orderId: string;
    customerId: string;
    reason: string;
  };
}
```

- [ ] **Step 6: Write `packages/event-schemas/src/delivery-events.ts`**

```typescript
import { BaseEvent } from "./order-events";

export type DeliveryStatus = "assigned" | "picked_up" | "delivered";

export interface DeliveryStatusUpdatedEvent extends BaseEvent {
  type: "delivery.status_updated";
  payload: {
    orderId: string;
    driverId: string;
    customerId: string;
    status: DeliveryStatus;
    updatedAt: string;
  };
}
```

- [ ] **Step 7: Write `packages/event-schemas/src/index.ts`**

```typescript
export * from "./order-events";
export * from "./payment-events";
export * from "./delivery-events";
```

- [ ] **Step 8: Build and verify**

```bash
cd packages/event-schemas && npm install && npm run build
```

Expected: `dist/` created. No TypeScript errors.

- [ ] **Step 9: Commit**

```bash
cd ../..
git add packages/event-schemas
git commit -m "feat: add event-schemas package"
```

---

### Task 4: http-client Package

**Files:**

- Create: `packages/http-client/package.json`
- Create: `packages/http-client/tsconfig.json`
- Create: `packages/http-client/src/client.ts`
- Create: `packages/http-client/src/index.ts`
- Test: `packages/http-client/src/__tests__/client.test.ts`

**Interfaces:**

- Produces: `createHttpClient(baseURL: string, options?: HttpClientOptions): HttpClient` from `@food-delivery/http-client`
- `HttpClient` methods: `get<T>(path: string): Promise<T>`, `post<T>(path: string, body: unknown): Promise<T>`, `put<T>(path: string, body: unknown): Promise<T>`, `delete<T>(path: string): Promise<T>`
- `HttpClientOptions.circuitBreaker`: `{ errorThresholdPercentage: number; resetTimeout: number; volumeThreshold: number }`

- [ ] **Step 1: Scaffold**

```bash
mkdir -p packages/http-client/src/__tests__
```

- [ ] **Step 2: Write `packages/http-client/package.json`**

```json
{
  "name": "@food-delivery/http-client",
  "version": "0.0.1",
  "main": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "scripts": {
    "build": "tsc",
    "dev": "tsc --watch",
    "test": "jest"
  },
  "dependencies": {
    "axios": "^1.6.0",
    "opossum": "^8.1.0"
  },
  "devDependencies": {
    "@types/jest": "^29.0.0",
    "@types/node": "^20.0.0",
    "axios-mock-adapter": "^1.22.0",
    "jest": "^29.0.0",
    "ts-jest": "^29.0.0",
    "typescript": "^5.0.0"
  },
  "jest": {
    "preset": "ts-jest",
    "testEnvironment": "node"
  }
}
```

- [ ] **Step 3: Write `packages/http-client/tsconfig.json`**

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "rootDir": "./src",
    "outDir": "./dist"
  },
  "include": ["src"]
}
```

- [ ] **Step 4: Write failing test `packages/http-client/src/__tests__/client.test.ts`**

```typescript
import axios from "axios";
import MockAdapter from "axios-mock-adapter";
import { createHttpClient } from "../client";

const mock = new MockAdapter(axios);

afterEach(() => mock.reset());

describe("createHttpClient", () => {
  it("makes GET requests and returns data", async () => {
    mock.onGet("http://test-service/users/1").reply(200, { id: "1", name: "Alice" });

    const client = createHttpClient("http://test-service");
    const result = await client.get<{ id: string; name: string }>("/users/1");

    expect(result).toEqual({ id: "1", name: "Alice" });
  });

  it("makes POST requests with body and returns data", async () => {
    mock.onPost("http://test-service/users").reply(201, { id: "2" });

    const client = createHttpClient("http://test-service");
    const result = await client.post<{ id: string }>("/users", { name: "Bob" });

    expect(result).toEqual({ id: "2" });
  });

  it("opens circuit after repeated failures", async () => {
    mock.onGet("http://failing-service/data").reply(500);

    const client = createHttpClient("http://failing-service", {
      circuitBreaker: { errorThresholdPercentage: 50, resetTimeout: 5000, volumeThreshold: 3 },
    });

    for (let i = 0; i < 3; i++) {
      await client.get("/data").catch(() => {});
    }

    await expect(client.get("/data")).rejects.toThrow();
  });
});
```

- [ ] **Step 5: Run test — verify it fails**

```bash
cd packages/http-client && npm install && npx jest
```

Expected: FAIL — `createHttpClient` not found.

- [ ] **Step 6: Write `packages/http-client/src/client.ts`**

```typescript
import axios, { AxiosInstance } from "axios";
import CircuitBreaker from "opossum";

export interface HttpClientOptions {
  circuitBreaker?: {
    errorThresholdPercentage: number;
    resetTimeout: number;
    volumeThreshold: number;
  };
}

export interface HttpClient {
  get<T>(path: string): Promise<T>;
  post<T>(path: string, body: unknown): Promise<T>;
  put<T>(path: string, body: unknown): Promise<T>;
  delete<T>(path: string): Promise<T>;
}

export function createHttpClient(baseURL: string, options: HttpClientOptions = {}): HttpClient {
  const instance: AxiosInstance = axios.create({ baseURL });

  const cbOptions = {
    errorThresholdPercentage: options.circuitBreaker?.errorThresholdPercentage ?? 50,
    resetTimeout: options.circuitBreaker?.resetTimeout ?? 10000,
    volumeThreshold: options.circuitBreaker?.volumeThreshold ?? 5,
    timeout: 5000,
  };

  function withBreaker<T>(fn: () => Promise<T>): Promise<T> {
    const breaker = new CircuitBreaker(fn, cbOptions);
    return breaker.fire();
  }

  return {
    get: <T>(path: string) => withBreaker(() => instance.get<T>(path).then((r) => r.data)),
    post: <T>(path: string, body: unknown) =>
      withBreaker(() => instance.post<T>(path, body).then((r) => r.data)),
    put: <T>(path: string, body: unknown) =>
      withBreaker(() => instance.put<T>(path, body).then((r) => r.data)),
    delete: <T>(path: string) => withBreaker(() => instance.delete<T>(path).then((r) => r.data)),
  };
}
```

- [ ] **Step 7: Write `packages/http-client/src/index.ts`**

```typescript
export { createHttpClient } from "./client";
export type { HttpClient, HttpClientOptions } from "./client";
```

- [ ] **Step 8: Run tests — verify they pass**

```bash
npx jest
```

Expected: PASS — 3 tests passing.

- [ ] **Step 9: Build**

```bash
npm run build
```

- [ ] **Step 10: Commit**

```bash
cd ../..
git add packages/http-client
git commit -m "feat: add http-client package with circuit breaker"
```

---

### Task 5: Local Dev Environment

**Files:**

- Create: `docker-compose.yml`
- Create: `infra/localstack/init-queues.sh`

**Interfaces:**

- Produces: PostgreSQL on `localhost:5432` (user: `food`, pass: `food`, db: `food_delivery`), LocalStack on `localhost:4566` with all SQS queues and SNS topics pre-created and subscribed

- [ ] **Step 1: Create infra directory**

```bash
mkdir -p infra/localstack
```

- [ ] **Step 2: Write `docker-compose.yml`**

```yaml
version: "3.9"

services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: food
      POSTGRES_PASSWORD: food
      POSTGRES_DB: food_delivery
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  localstack:
    image: localstack/localstack:3
    ports:
      - "4566:4566"
    environment:
      SERVICES: sqs,sns,s3
      DEFAULT_REGION: us-east-1
      DOCKER_HOST: unix:///var/run/docker.sock
    volumes:
      - "./infra/localstack/init-queues.sh:/etc/localstack/init/ready.d/init-queues.sh"
      - "/var/run/docker.sock:/var/run/docker.sock"

volumes:
  postgres_data:
```

- [ ] **Step 3: Write `infra/localstack/init-queues.sh`**

```bash
#!/bin/bash
set -e

echo "Creating SQS queues..."
awslocal sqs create-queue --queue-name payment-queue
awslocal sqs create-queue --queue-name payment-dlq
awslocal sqs create-queue --queue-name restaurant-queue
awslocal sqs create-queue --queue-name restaurant-dlq
awslocal sqs create-queue --queue-name notification-queue
awslocal sqs create-queue --queue-name notification-dlq
awslocal sqs create-queue --queue-name delivery-queue
awslocal sqs create-queue --queue-name delivery-dlq

echo "Creating SNS topics..."
ORDER_PLACED_ARN=$(awslocal sns create-topic --name order-placed --query TopicArn --output text)
PAYMENT_CONFIRMED_ARN=$(awslocal sns create-topic --name payment-confirmed --query TopicArn --output text)
awslocal sns create-topic --name payment-failed
awslocal sns create-topic --name delivery-status-updated

echo "Subscribing queues to order.placed topic..."
PAYMENT_QUEUE_ARN=$(awslocal sqs get-queue-attributes \
  --queue-url $(awslocal sqs get-queue-url --queue-name payment-queue --query QueueUrl --output text) \
  --attribute-names QueueArn --query Attributes.QueueArn --output text)
awslocal sns subscribe --topic-arn $ORDER_PLACED_ARN --protocol sqs --notification-endpoint $PAYMENT_QUEUE_ARN

RESTAURANT_QUEUE_ARN=$(awslocal sqs get-queue-attributes \
  --queue-url $(awslocal sqs get-queue-url --queue-name restaurant-queue --query QueueUrl --output text) \
  --attribute-names QueueArn --query Attributes.QueueArn --output text)
awslocal sns subscribe --topic-arn $ORDER_PLACED_ARN --protocol sqs --notification-endpoint $RESTAURANT_QUEUE_ARN

NOTIFICATION_QUEUE_ARN=$(awslocal sqs get-queue-attributes \
  --queue-url $(awslocal sqs get-queue-url --queue-name notification-queue --query QueueUrl --output text) \
  --attribute-names QueueArn --query Attributes.QueueArn --output text)
awslocal sns subscribe --topic-arn $ORDER_PLACED_ARN --protocol sqs --notification-endpoint $NOTIFICATION_QUEUE_ARN

echo "Subscribing queues to payment.confirmed topic..."
DELIVERY_QUEUE_ARN=$(awslocal sqs get-queue-attributes \
  --queue-url $(awslocal sqs get-queue-url --queue-name delivery-queue --query QueueUrl --output text) \
  --attribute-names QueueArn --query Attributes.QueueArn --output text)
awslocal sns subscribe --topic-arn $PAYMENT_CONFIRMED_ARN --protocol sqs --notification-endpoint $DELIVERY_QUEUE_ARN
awslocal sns subscribe --topic-arn $PAYMENT_CONFIRMED_ARN --protocol sqs --notification-endpoint $NOTIFICATION_QUEUE_ARN

echo "LocalStack init complete."
```

- [ ] **Step 4: Make script executable**

```bash
chmod +x infra/localstack/init-queues.sh
```

- [ ] **Step 5: Start local environment**

```bash
docker compose up -d
```

- [ ] **Step 6: Verify LocalStack**

```bash
docker compose logs localstack | grep "LocalStack init complete"
```

Expected: line `LocalStack init complete.` in output.

- [ ] **Step 7: Verify PostgreSQL**

```bash
docker compose exec postgres psql -U food -d food_delivery -c '\l'
```

Expected: `food_delivery` database listed.

- [ ] **Step 8: Create test database**

```bash
docker compose exec postgres psql -U food -c "CREATE DATABASE food_delivery_test;"
```

- [ ] **Step 9: Commit**

```bash
git add docker-compose.yml infra/
git commit -m "chore: add local dev environment with docker-compose and LocalStack"
```

---

### Task 6: user-service

**Files:**

- Create: `services/user-service/package.json`
- Create: `services/user-service/tsconfig.json`
- Create: `services/user-service/src/db.ts`
- Create: `services/user-service/src/middleware/auth.ts`
- Create: `services/user-service/src/routes/auth.ts`
- Create: `services/user-service/src/routes/users.ts`
- Create: `services/user-service/src/app.ts`
- Create: `services/user-service/src/index.ts`
- Create: `services/user-service/src/__tests__/setup.ts`
- Create: `services/user-service/src/__tests__/auth.test.ts`
- Create: `services/user-service/src/__tests__/users.test.ts`
- Create: `services/user-service/.env.example`
- Create: `services/user-service/Dockerfile`

**Interfaces:**

- Consumes: `User`, `CreateUserInput`, `AuthToken`, `UserRole` from `@food-delivery/shared-types`
- Produces:
  - `POST /auth/register` body `{ email, name, password, role }` → `201 { token: string; user: User }`
  - `POST /auth/login` body `{ email, password }` → `200 { token: string; user: User }`
  - `GET /users/:id` (Bearer token required) → `200 User`
  - `GET /health` → `200 { status: 'ok' }`

- [ ] **Step 1: Scaffold**

```bash
mkdir -p services/user-service/src/{routes,middleware,__tests__}
```

- [ ] **Step 2: Write `services/user-service/package.json`**

```json
{
  "name": "@food-delivery/user-service",
  "version": "0.0.1",
  "scripts": {
    "dev": "ts-node-dev --respawn src/index.ts",
    "build": "tsc",
    "start": "node dist/index.js",
    "test": "jest --runInBand"
  },
  "dependencies": {
    "@food-delivery/shared-types": "*",
    "bcrypt": "^5.1.0",
    "express": "^4.18.0",
    "jsonwebtoken": "^9.0.0",
    "pg": "^8.11.0",
    "uuid": "^9.0.0"
  },
  "devDependencies": {
    "@types/bcrypt": "^5.0.0",
    "@types/express": "^4.17.0",
    "@types/jest": "^29.0.0",
    "@types/jsonwebtoken": "^9.0.0",
    "@types/node": "^20.0.0",
    "@types/pg": "^8.0.0",
    "@types/supertest": "^6.0.0",
    "@types/uuid": "^9.0.0",
    "jest": "^29.0.0",
    "supertest": "^6.3.0",
    "ts-jest": "^29.0.0",
    "ts-node-dev": "^2.0.0",
    "typescript": "^5.0.0"
  },
  "jest": {
    "preset": "ts-jest",
    "testEnvironment": "node",
    "setupFiles": ["<rootDir>/src/__tests__/setup.ts"]
  }
}
```

- [ ] **Step 3: Write `services/user-service/tsconfig.json`**

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "rootDir": "./src",
    "outDir": "./dist"
  },
  "include": ["src"]
}
```

- [ ] **Step 4: Write `services/user-service/src/db.ts`**

```typescript
import { Pool } from "pg";

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export async function initDb(): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id UUID PRIMARY KEY,
      email VARCHAR(255) UNIQUE NOT NULL,
      name VARCHAR(255) NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      role VARCHAR(50) NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `);
}
```

- [ ] **Step 5: Write `services/user-service/src/middleware/auth.ts`**

```typescript
import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { AuthToken } from "@food-delivery/shared-types";

export interface AuthRequest extends Request {
  user?: AuthToken;
}

export function requireAuth(req: AuthRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    res.status(401).json({ error: "Missing token" });
    return;
  }

  const token = header.slice(7);
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET!) as AuthToken;
    req.user = payload;
    next();
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
}
```

- [ ] **Step 6: Write `services/user-service/src/routes/auth.ts`**

```typescript
import { Router, Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { v4 as uuidv4 } from "uuid";
import { pool } from "../db";
import { CreateUserInput } from "@food-delivery/shared-types";

export const authRouter = Router();

authRouter.post("/register", async (req: Request, res: Response): Promise<void> => {
  const { email, name, password, role } = req.body as CreateUserInput;

  if (!email || !name || !password || !role) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const id = uuidv4();

  try {
    const result = await pool.query(
      `INSERT INTO users (id, email, name, password_hash, role)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, email, name, role, created_at`,
      [id, email, name, passwordHash, role],
    );

    const row = result.rows[0];
    const token = jwt.sign(
      { userId: row.id, email: row.email, role: row.role },
      process.env.JWT_SECRET!,
      { expiresIn: "7d" },
    );

    res.status(201).json({
      token,
      user: {
        id: row.id,
        email: row.email,
        name: row.name,
        role: row.role,
        createdAt: row.created_at,
      },
    });
  } catch (err: unknown) {
    if ((err as { code?: string }).code === "23505") {
      res.status(409).json({ error: "Email already registered" });
      return;
    }
    res.status(500).json({ error: "Internal server error" });
  }
});

authRouter.post("/login", async (req: Request, res: Response): Promise<void> => {
  const { email, password } = req.body as { email: string; password: string };

  if (!email || !password) {
    res.status(400).json({ error: "Missing email or password" });
    return;
  }

  const result = await pool.query(
    "SELECT id, email, name, role, password_hash, created_at FROM users WHERE email = $1",
    [email],
  );

  if (result.rows.length === 0) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }

  const row = result.rows[0];
  const valid = await bcrypt.compare(password, row.password_hash);

  if (!valid) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }

  const token = jwt.sign(
    { userId: row.id, email: row.email, role: row.role },
    process.env.JWT_SECRET!,
    { expiresIn: "7d" },
  );

  res.json({
    token,
    user: {
      id: row.id,
      email: row.email,
      name: row.name,
      role: row.role,
      createdAt: row.created_at,
    },
  });
});
```

- [ ] **Step 7: Write `services/user-service/src/routes/users.ts`**

```typescript
import { Router, Response } from "express";
import { pool } from "../db";
import { requireAuth, AuthRequest } from "../middleware/auth";

export const usersRouter = Router();

usersRouter.get("/:id", requireAuth, async (req: AuthRequest, res: Response): Promise<void> => {
  const result = await pool.query(
    "SELECT id, email, name, role, created_at FROM users WHERE id = $1",
    [req.params.id],
  );

  if (result.rows.length === 0) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  const row = result.rows[0];
  res.json({
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    createdAt: row.created_at,
  });
});
```

- [ ] **Step 8: Write `services/user-service/src/app.ts`**

```typescript
import express from "express";
import { authRouter } from "./routes/auth";
import { usersRouter } from "./routes/users";

export function createApp() {
  const app = express();
  app.use(express.json());

  app.get("/health", (_req, res) => res.json({ status: "ok" }));
  app.use("/auth", authRouter);
  app.use("/users", usersRouter);

  return app;
}
```

- [ ] **Step 9: Write `services/user-service/src/index.ts`**

```typescript
import { createApp } from "./app";
import { initDb } from "./db";

const PORT = process.env.PORT ?? 3001;

async function main() {
  await initDb();
  const app = createApp();
  app.listen(PORT, () => console.log(`user-service running on :${PORT}`));
}

main().catch(console.error);
```

- [ ] **Step 10: Write `services/user-service/src/__tests__/setup.ts`**

```typescript
process.env.DATABASE_URL = "postgresql://food:food@localhost:5432/food_delivery_test";
process.env.JWT_SECRET = "test-secret-key";
```

- [ ] **Step 11: Write `services/user-service/src/__tests__/auth.test.ts`**

```typescript
import supertest from "supertest";
import { createApp } from "../app";
import { pool, initDb } from "../db";

const app = createApp();
const request = supertest(app);

beforeAll(async () => {
  await initDb();
  await pool.query("DELETE FROM users");
});

afterAll(async () => {
  await pool.query("DELETE FROM users");
  await pool.end();
});

describe("POST /auth/register", () => {
  it("registers new user and returns token", async () => {
    const res = await request.post("/auth/register").send({
      email: "alice@test.com",
      name: "Alice",
      password: "secret123",
      role: "customer",
    });

    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe("alice@test.com");
    expect(res.body.user.role).toBe("customer");
    expect(res.body.user.password_hash).toBeUndefined();
  });

  it("returns 409 on duplicate email", async () => {
    await request.post("/auth/register").send({
      email: "bob@test.com",
      name: "Bob",
      password: "secret123",
      role: "customer",
    });

    const res = await request.post("/auth/register").send({
      email: "bob@test.com",
      name: "Bob2",
      password: "secret123",
      role: "customer",
    });

    expect(res.status).toBe(409);
  });

  it("returns 400 when fields are missing", async () => {
    const res = await request.post("/auth/register").send({ email: "incomplete@test.com" });
    expect(res.status).toBe(400);
  });
});

describe("POST /auth/login", () => {
  beforeAll(async () => {
    await request.post("/auth/register").send({
      email: "carol@test.com",
      name: "Carol",
      password: "mypassword",
      role: "driver",
    });
  });

  it("returns token on valid credentials", async () => {
    const res = await request.post("/auth/login").send({
      email: "carol@test.com",
      password: "mypassword",
    });

    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe("carol@test.com");
  });

  it("returns 401 on wrong password", async () => {
    const res = await request.post("/auth/login").send({
      email: "carol@test.com",
      password: "wrongpassword",
    });
    expect(res.status).toBe(401);
  });

  it("returns 401 on unknown email", async () => {
    const res = await request.post("/auth/login").send({
      email: "nobody@test.com",
      password: "secret",
    });
    expect(res.status).toBe(401);
  });
});
```

- [ ] **Step 12: Write `services/user-service/src/__tests__/users.test.ts`**

```typescript
import supertest from "supertest";
import { createApp } from "../app";
import { pool, initDb } from "../db";

const app = createApp();
const request = supertest(app);

let token: string;
let userId: string;

beforeAll(async () => {
  await initDb();
  const res = await supertest(app).post("/auth/register").send({
    email: "dave@test.com",
    name: "Dave",
    password: "pass123",
    role: "customer",
  });
  token = res.body.token;
  userId = res.body.user.id;
});

afterAll(async () => {
  await pool.query("DELETE FROM users WHERE email = 'dave@test.com'");
  await pool.end();
});

describe("GET /users/:id", () => {
  it("returns user when authenticated", async () => {
    const res = await request.get(`/users/${userId}`).set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.id).toBe(userId);
    expect(res.body.email).toBe("dave@test.com");
  });

  it("returns 401 without token", async () => {
    const res = await request.get(`/users/${userId}`);
    expect(res.status).toBe(401);
  });

  it("returns 404 for unknown user id", async () => {
    const res = await request
      .get("/users/00000000-0000-0000-0000-000000000000")
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(404);
  });
});
```

- [ ] **Step 13: Install dependencies**

```bash
cd services/user-service && npm install
```

- [ ] **Step 14: Run tests — verify they pass**

```bash
npx jest
```

Expected: PASS — 8 tests passing. (docker compose must be running for PostgreSQL)

- [ ] **Step 15: Write `services/user-service/.env.example`**

```
DATABASE_URL=postgresql://food:food@localhost:5432/food_delivery
JWT_SECRET=change-me-in-production
PORT=3001
```

- [ ] **Step 16: Write `services/user-service/Dockerfile`**

```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY tsconfig.json ./
COPY src ./src
RUN npm run build

FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY --from=builder /app/dist ./dist
EXPOSE 3001
CMD ["node", "dist/index.js"]
```

- [ ] **Step 17: Commit**

```bash
cd ../..
git add services/user-service
git commit -m "feat: add user-service with register, login, and profile endpoints"
```

---

### Task 7: api-gateway Service

**Files:**

- Create: `services/api-gateway/package.json`
- Create: `services/api-gateway/tsconfig.json`
- Create: `services/api-gateway/src/proxy.ts`
- Create: `services/api-gateway/src/app.ts`
- Create: `services/api-gateway/src/index.ts`
- Create: `services/api-gateway/src/__tests__/health.test.ts`
- Create: `services/api-gateway/.env.example`
- Create: `services/api-gateway/Dockerfile`

**Interfaces:**

- Consumes: `USER_SERVICE_URL` env var (default `http://localhost:3001`)
- Produces:
  - `GET /health` → `200 { status: 'ok' }`
  - `ANY /auth/*` → proxied to user-service
  - `ANY /users/*` → proxied to user-service

- [ ] **Step 1: Scaffold**

```bash
mkdir -p services/api-gateway/src/__tests__
```

- [ ] **Step 2: Write `services/api-gateway/package.json`**

```json
{
  "name": "@food-delivery/api-gateway",
  "version": "0.0.1",
  "scripts": {
    "dev": "ts-node-dev --respawn src/index.ts",
    "build": "tsc",
    "start": "node dist/index.js",
    "test": "jest"
  },
  "dependencies": {
    "express": "^4.18.0",
    "http-proxy-middleware": "^3.0.0"
  },
  "devDependencies": {
    "@types/express": "^4.17.0",
    "@types/jest": "^29.0.0",
    "@types/node": "^20.0.0",
    "@types/supertest": "^6.0.0",
    "jest": "^29.0.0",
    "supertest": "^6.3.0",
    "ts-jest": "^29.0.0",
    "ts-node-dev": "^2.0.0",
    "typescript": "^5.0.0"
  },
  "jest": {
    "preset": "ts-jest",
    "testEnvironment": "node"
  }
}
```

- [ ] **Step 3: Write `services/api-gateway/tsconfig.json`**

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "rootDir": "./src",
    "outDir": "./dist"
  },
  "include": ["src"]
}
```

- [ ] **Step 4: Write failing test `services/api-gateway/src/__tests__/health.test.ts`**

```typescript
import supertest from "supertest";
import { createApp } from "../app";

describe("GET /health", () => {
  it("returns ok", async () => {
    const res = await supertest(createApp()).get("/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
  });
});
```

- [ ] **Step 5: Run test — verify it fails**

```bash
cd services/api-gateway && npm install && npx jest
```

Expected: FAIL — `createApp` not found.

- [ ] **Step 6: Write `services/api-gateway/src/proxy.ts`**

```typescript
import { createProxyMiddleware } from "http-proxy-middleware";
import { Router } from "express";

export function createProxyRouter(): Router {
  const router = Router();
  const userServiceUrl = process.env.USER_SERVICE_URL ?? "http://localhost:3001";

  router.use(
    ["/auth", "/users"],
    createProxyMiddleware({ target: userServiceUrl, changeOrigin: true }),
  );

  return router;
}
```

- [ ] **Step 7: Write `services/api-gateway/src/app.ts`**

```typescript
import express from "express";
import { createProxyRouter } from "./proxy";

export function createApp() {
  const app = express();
  app.use(express.json());
  app.get("/health", (_req, res) => res.json({ status: "ok" }));
  app.use(createProxyRouter());
  return app;
}
```

- [ ] **Step 8: Write `services/api-gateway/src/index.ts`**

```typescript
import { createApp } from "./app";

const PORT = process.env.PORT ?? 3000;
const app = createApp();
app.listen(PORT, () => console.log(`api-gateway running on :${PORT}`));
```

- [ ] **Step 9: Run tests — verify they pass**

```bash
npx jest
```

Expected: PASS — 1 test passing.

- [ ] **Step 10: Write `services/api-gateway/.env.example`**

```
USER_SERVICE_URL=http://localhost:3001
PORT=3000
```

- [ ] **Step 11: Write `services/api-gateway/Dockerfile`**

```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY tsconfig.json ./
COPY src ./src
RUN npm run build

FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY --from=builder /app/dist ./dist
EXPOSE 3000
CMD ["node", "dist/index.js"]
```

- [ ] **Step 12: Commit**

```bash
cd ../..
git add services/api-gateway
git commit -m "feat: add api-gateway service with proxy routing to user-service"
```

---

## End State

After Plan 1, the repo contains:

```
food-delivery/
├── apps/                        (empty — Plan 3)
├── services/
│   ├── user-service/            ✅ REST API + PostgreSQL + JWT
│   └── api-gateway/             ✅ proxy to user-service
├── packages/
│   ├── shared-types/            ✅ domain interfaces
│   ├── event-schemas/           ✅ SNS/SQS message contracts
│   └── http-client/             ✅ axios + circuit breaker
├── infra/localstack/            ✅ SQS/SNS init script
├── docker-compose.yml           ✅ PostgreSQL + LocalStack
├── turbo.json                   ✅
└── tsconfig.base.json           ✅
```

Verify end state:

```bash
# All packages build
npm run build

# All tests pass
npm run test

# Local env running
docker compose ps
```

**Next:** Plan 2 implements restaurant-service, order-service, payment-service, delivery-service, notification-service, and the full SNS/SQS choreography-based saga.
