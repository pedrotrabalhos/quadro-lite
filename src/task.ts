import type { DatabaseSync } from "node:sqlite";
import { NotFoundError } from "./errors.ts";
import type { NewTask, TaskChanges } from "./validator.ts";

/** Uma tarefa do quadro: uma unidade de trabalho da equipe. */
export type Task = NewTask & {
    id: number;
    created_at: string;
    updated_at: string;
};

/**
 * Operações de tarefas sobre o banco. Todo valor vai por parâmetro (`?`), nunca
 * interpolado no SQL, o que impede injeção.
 */
export class TaskRepository {
    readonly #db: DatabaseSync;

    constructor(db: DatabaseSync) {
        this.#db = db;
    }

    /** Lista as tarefas, das mais críticas para as menos; no empate, a mais antiga primeiro. */
    list(): Task[] {
        return this.#db
            .prepare(
                `SELECT * FROM tasks ORDER BY CASE priority
                    WHEN 'critical' THEN 0 WHEN 'high' THEN 1 WHEN 'medium' THEN 2 ELSE 3
                 END, id`,
            )
            .all() as unknown as Task[];
    }

    /** Busca uma tarefa; lança `NotFoundError` se ela não existir. */
    get(id: number): Task {
        const task = this.#db
            .prepare("SELECT * FROM tasks WHERE id = ?")
            .get(id);
        if (!task) throw new NotFoundError("Tarefa não encontrada");
        return task as unknown as Task;
    }

    create(input: NewTask): Task {
        const now = new Date().toISOString();
        const { lastInsertRowid } = this.#db
            .prepare(
                `INSERT INTO tasks (title, description, assignee, status, priority, created_at, updated_at)
                 VALUES (?, ?, ?, ?, ?, ?, ?)`,
            )
            .run(
                input.title,
                input.description,
                input.assignee,
                input.status,
                input.priority,
                now,
                now,
            );
        return this.get(Number(lastInsertRowid));
    }

    /** Altera só os campos enviados e mantém os demais. */
    update(id: number, changes: TaskChanges): Task {
        const task = { ...this.get(id), ...changes };
        this.#db
            .prepare(
                `UPDATE tasks SET title = ?, description = ?, assignee = ?, status = ?, priority = ?, updated_at = ?
                 WHERE id = ?`,
            )
            .run(
                task.title,
                task.description,
                task.assignee,
                task.status,
                task.priority,
                new Date().toISOString(),
                id,
            );
        return this.get(id);
    }

    delete(id: number): void {
        this.get(id);
        this.#db.prepare("DELETE FROM tasks WHERE id = ?").run(id);
    }
}
