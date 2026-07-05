import express from "express";
import { createProxyMiddleware } from "http-proxy-middleware";

export function createApp() {
  const app = express();

  const userServiceUrl = process.env.USER_SERVICE_URL ?? "http://localhost:3001";
  const restaurantServiceUrl = process.env.RESTAURANT_SERVICE_URL ?? "http://localhost:3002";
  const orderServiceUrl = process.env.ORDER_SERVICE_URL ?? "http://localhost:3003";

  app.get("/health", (_req, res) => res.json({ status: "ok" }));

  // pathFilter matches without mounting — Express does NOT strip the path prefix.
  // app.use('/auth', proxy) strips '/auth'; pathFilter does not.
  app.use(
    createProxyMiddleware({
      target: userServiceUrl,
      changeOrigin: true,
      pathFilter: ["/auth/**", "/users/**"],
    }),
  );

  app.use(
    createProxyMiddleware({
      target: restaurantServiceUrl,
      changeOrigin: true,
      pathFilter: ["/restaurants/**"],
    }),
  );

  app.use(
    createProxyMiddleware({
      target: orderServiceUrl,
      changeOrigin: true,
      pathFilter: ["/orders/**"],
    }),
  );

  return app;
}
