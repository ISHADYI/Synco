import { Hono } from "hono";
import health from "./routes/health.ts";

const app = new Hono();

app.route("/health", health);

export default app;
