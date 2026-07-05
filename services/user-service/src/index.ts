// Entry point — start server
// TODO:
//   1. import createApp from './app'
//   2. import initDb from './db'
//   3. call initDb() to create tables if not exist
//   4. call app.listen(PORT)

import "dotenv/config";
import { createApp } from "./app";
import { initDb } from "./db";

const PORT = process.env.PORT ?? 3001;

async function main() {
  await initDb();
  const app = createApp();
  app.listen(PORT, () => console.log(`user-service running on :${PORT}`));
}

main().catch(console.error);
