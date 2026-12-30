import { DatabaseSync } from "node:sqlite";

/**
 * Abre o banco SQLite e garante que a tabela de tarefas exista. Os testes usam
 * `:memory:`, que cria um banco novo e isolado a cada chamada.
 */
export function openDatabase(path: string): DatabaseSync {
    const db = new DatabaseSync(path);
    db.exec(`CREATE TABLE IF NOT EXISTS tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT,
        assignee TEXT,
        status TEXT NOT NULL DEFAULT 'todo'
            CHECK (status IN ('todo', 'in_progress', 'done')),
        priority TEXT NOT NULL DEFAULT 'medium'
            CHECK (priority IN ('low', 'medium', 'high', 'critical')),
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
    )`);
    return db;
}
