import supertest from "supertest";
import { createApp } from "../app";
import { pool, initDb } from "../db";

const app = createApp();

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
    const res = await supertest(app)
      .get(`/users/${userId}`)
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.id).toBe(userId);
    expect(res.body.email).toBe("dave@test.com");
  });

  it("returns 401 without token", async () => {
    const res = await supertest(app).get(`/users/${userId}`);
    expect(res.status).toBe(401);
  });

  it("returns 404 for unknown id", async () => {
    const res = await supertest(app)
      .get("/users/00000000-0000-0000-0000-000000000000")
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(404);
  });
});
