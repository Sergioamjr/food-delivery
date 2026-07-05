// TODO: import createApp, call app.listen on PORT (default 3000)
import { createApp } from "./app";

const PORT = process.env.PORT ?? 3000;
const app = createApp();
app.listen(PORT, () => console.log(`api-gateway running on :${PORT}`));
