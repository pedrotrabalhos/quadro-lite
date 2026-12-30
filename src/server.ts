import { serve } from "@hono/node-server";
import { createApp } from "./app.ts";
import { openDatabase } from "./database.ts";

const port = Number(process.env.PORT ?? 3000);
const app = createApp(openDatabase(process.env.DATABASE ?? "quadro.db"));

// Só escuta na própria máquina: o sistema não tem login.
serve({ fetch: app.fetch, port, hostname: "127.0.0.1" }, () => {
    console.log(`Quadro Lite em http://localhost:${port}`);
});
