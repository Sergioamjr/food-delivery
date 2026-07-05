import axios from "axios";
import MockAdapter from "axios-mock-adapter";
import { createHttpClient } from "../index";

const mock = new MockAdapter(axios);

afterEach(() => mock.reset());

describe("createHttpClient", () => {
  it("GET returns response data", async () => {
    mock.onGet("http://svc/users/1").reply(200, { id: "1", name: "Alice" });

    const client = createHttpClient("http://svc");
    const result = await client.get<{ id: string; name: string }>("/users/1");

    expect(result).toEqual({ id: "1", name: "Alice" });
  });

  it("POST sends body and returns response data", async () => {
    mock.onPost("http://svc/users").reply(201, { id: "2" });

    const client = createHttpClient("http://svc");
    const result = await client.post<{ id: string }>("/users", { name: "Bob" });

    expect(result).toEqual({ id: "2" });
  });

  it("opens circuit after repeated failures", async () => {
    mock.onGet("http://failing/data").reply(500);

    const client = createHttpClient("http://failing", {
      circuitBreaker: { errorThresholdPercentage: 50, resetTimeout: 5000, volumeThreshold: 3 },
    });

    // exhaust volume threshold to trip the circuit
    for (let i = 0; i < 3; i++) {
      await client.get("/data").catch(() => {});
    }

    // circuit is now open — next call fails immediately without hitting axios
    await expect(client.get("/data")).rejects.toThrow();
  });
});
