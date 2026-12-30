import type { DatabaseSync } from "node:sqlite";
import { serveStatic } from "@hono/node-server/serve-static";
import { type Context, Hono } from "hono";
import { HttpError, NotFoundError, ValidationError } from "./errors.ts";
import { summarize } from "./summary.ts";
import { TaskRepository } from "./task.ts";
import { newTask, parse, taskChanges } from "./validator.ts";

/** Lê o id da URL; qualquer coisa que não seja um inteiro positivo não existe. */
function taskId(c: Context): number {
    const id = Number(c.req.param("id"));
    if (!Number.isSafeInteger(id) || id < 1) {
        throw new NotFoundError("Tarefa não encontrada");
    }
    return id;
}

/** Lê o corpo JSON; um corpo malformado é erro do cliente, não do servidor. */
async function body(c: Context): Promise<unknown> {
    try {
        return await c.req.json();
    } catch {
        throw new ValidationError("O corpo da requisição deve ser um JSON");
    }
}

/** Monta a aplicação. Recebe o banco para que os testes usem um em memória. */
export function createApp(db: DatabaseSync): Hono {
    const tasks = new TaskRepository(db);
    const app = new Hono();

    app.get("/api/tasks", (c) => c.json(tasks.list()));
    app.post("/api/tasks", async (c) =>
        c.json(tasks.create(parse(newTask, await body(c))), 201),
    );
    app.get("/api/tasks/:id", (c) => c.json(tasks.get(taskId(c))));
    app.patch("/api/tasks/:id", async (c) =>
        c.json(tasks.update(taskId(c), parse(taskChanges, await body(c)))),
    );
    app.delete("/api/tasks/:id", (c) => {
        tasks.delete(taskId(c));
        return c.body(null, 204);
    });

    app.get("/api/summary", (c) => c.json(summarize(tasks.list())));

    app.use("*", serveStatic({ root: "./src/public" }));

    app.onError((error, c) => {
        if (error instanceof HttpError) {
            const { code, message, details } = error;
            return c.json({ code, message, details }, error.status);
        }
        console.error(error);
        return c.json({ code: "internal", message: "Erro interno" }, 500);
    });

    return app;
}
