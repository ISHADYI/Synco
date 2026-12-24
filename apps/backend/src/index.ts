import { serve } from "@hono/node-server";
import app from "./app.ts";
import { env } from "./config/env.ts";

serve(
  {
    fetch: app.fetch,
    port: env.PORT,
    hostname: "127.0.0.1",
  },
  (info) => {
    console.log(`Backend is running on http://127.0.0.1:${info.port}`);
  },
);
