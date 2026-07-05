import supertest from "supertest";
import { createApp } from "../app";
import { pool, initDb } from "../db";
import { SESSION_COOKIE_NAME } from "../modules/user/presentation/session.constants";

const app = createApp();
const request = supertest(app);

beforeAll(async () => {
  await initDb();
  await pool.query("DELETE FROM users WHERE email LIKE 'guest-%'");
});

afterAll(async () => {
  await pool.query("DELETE FROM users WHERE email LIKE 'guest-%'");
  await pool.end();
});

function findSessionCookie(setCookieHeader: string | string[] | undefined): string | undefined {
  const cookies = Array.isArray(setCookieHeader) ? setCookieHeader : [setCookieHeader ?? ""];
  return cookies.find((cookie) => cookie.startsWith(`${SESSION_COOKIE_NAME}=`));
}

describe("POST /auth/session", () => {
  it("creates a guest user and sets a session cookie when none is sent", async () => {
    const res = await request.post("/auth/session");

    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe("customer");
    expect(res.body.user.email).toMatch(/^guest-.*@food-delivery\.local$/);
    expect(res.body.token).toBeUndefined();

    const sessionCookie = findSessionCookie(res.headers["set-cookie"]);
    expect(sessionCookie).toBeDefined();
    expect(sessionCookie).toMatch(/HttpOnly/);
  });

  it("recognizes the same guest on a subsequent request via the cookie", async () => {
    const first = await request.post("/auth/session");
    const cookie = findSessionCookie(first.headers["set-cookie"]);

    const second = await request.post("/auth/session").set("Cookie", cookie ?? "");

    expect(second.status).toBe(200);
    expect(second.body.user.id).toBe(first.body.user.id);
    expect(second.headers["set-cookie"]).toBeUndefined();
  });

  it("issues a new guest session when the cookie is invalid", async () => {
    const res = await request
      .post("/auth/session")
      .set("Cookie", `${SESSION_COOKIE_NAME}=not-a-real-token`);

    expect(res.status).toBe(201);
    expect(res.body.user.email).toMatch(/^guest-.*@food-delivery\.local$/);
  });
});
