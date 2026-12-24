import { test } from "node:test";
import app from "../src/app.ts";
import assert from "node:assert/strict";

test("GET /health returns backend status", async () => {
  const response = await app.request("/health");
  const body = await response.json();

  assert.equal(response.status, 200);

  assert.deepEqual(body, {
    status: "ok",
    service: "backend",
  });
});
