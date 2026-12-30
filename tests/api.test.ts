import type { Hono } from "hono";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app.ts";
import { openDatabase } from "../src/database.ts";

let app: Hono;

/** Faz uma requisição à aplicação em memória, sem abrir porta de rede. */
const send = (method: string, path: string, body?: unknown) =>
    app.request(path, {
        method,
        body: body === undefined ? undefined : JSON.stringify(body),
        headers: { "Content-Type": "application/json" },
    });

beforeEach(() => {
    app = createApp(openDatabase(":memory:"));
});

describe("API de tarefas", () => {
    it("percorre o ciclo completo: criar, ler, alterar e excluir", async () => {
        const created = await send("POST", "/api/tasks", { title: "Rota 7" });
        expect(created.status).toBe(201);
        const { id } = (await created.json()) as { id: number };

        const updated = await send("PATCH", `/api/tasks/${id}`, {
            status: "in_progress",
        });
        expect(updated.status).toBe(200);

        const list = await send("GET", "/api/tasks");
        expect(await list.json()).toMatchObject([
            { id, title: "Rota 7", status: "in_progress" },
        ]);

        expect((await send("DELETE", `/api/tasks/${id}`)).status).toBe(204);
        expect((await send("GET", `/api/tasks/${id}`)).status).toBe(404);
    });

    it("responde 422 com o campo inválido", async () => {
        const response = await send("POST", "/api/tasks", { title: "" });
        expect(response.status).toBe(422);
        expect(await response.json()).toMatchObject({
            code: "validation_error",
            details: [{ path: "title" }],
        });
    });

    it("responde 422 para um corpo que não é JSON", async () => {
        const response = await app.request("/api/tasks", {
            method: "POST",
            body: "{",
        });
        expect(response.status).toBe(422);
    });

    it("responde 404 para um id que não é número", async () => {
        expect((await send("GET", "/api/tasks/abc")).status).toBe(404);
    });

    it("resume o desempenho da equipe", async () => {
        await send("POST", "/api/tasks", { title: "Rota 7", status: "done" });
        const response = await send("GET", "/api/summary");
        expect(await response.json()).toMatchObject({
            open: 0,
            done_percent: 100,
        });
    });

    it("entrega a página do quadro", async () => {
        const response = await send("GET", "/");
        expect(response.status).toBe(200);
        expect(await response.text()).toContain("Quadro Lite");
    });
});
