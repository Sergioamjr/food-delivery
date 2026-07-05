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
