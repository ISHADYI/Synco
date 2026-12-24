import { env } from "./config/env.ts";

console.log(`PORT: ${env.PORT}`);
console.log(`type PORT: ${typeof env.PORT}`);