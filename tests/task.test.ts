import { beforeEach, describe, expect, it } from "vitest";
import { openDatabase } from "../src/database.ts";
import { NotFoundError } from "../src/errors.ts";
import { TaskRepository } from "../src/task.ts";
import { newTask, parse } from "../src/validator.ts";

let tasks: TaskRepository;
const create = (input: object) => tasks.create(parse(newTask, input));

beforeEach(() => {
    tasks = new TaskRepository(openDatabase(":memory:"));
});

describe("TaskRepository", () => {
    it("cria e lê uma tarefa", () => {
        const task = create({ title: "Conferir carga", assignee: "Ana" });
        expect(tasks.get(task.id)).toMatchObject({
            title: "Conferir carga",
            assignee: "Ana",
            status: "todo",
        });
    });

    it("altera só os campos enviados", () => {
        const task = create({ title: "Conferir carga", assignee: "Ana" });
        expect(tasks.update(task.id, { status: "done" })).toMatchObject({
            title: "Conferir carga",
            assignee: "Ana",
            status: "done",
        });
    });

    it("lista as críticas primeiro e, no empate, a mais antiga", () => {
        create({ title: "Baixa", priority: "low" });
        create({ title: "Crítica 1", priority: "critical" });
        create({ title: "Média" });
        create({ title: "Crítica 2", priority: "critical" });
        expect(tasks.list().map((task) => task.title)).toEqual([
            "Crítica 1",
            "Crítica 2",
            "Média",
            "Baixa",
        ]);
    });

    it("exclui só a tarefa pedida", () => {
        const first = create({ title: "Primeira" });
        const second = create({ title: "Segunda" });
        tasks.delete(first.id);
        expect(tasks.list().map((task) => task.id)).toEqual([second.id]);
    });

    it("trata o texto como dado, e não como SQL", () => {
        const title = "'); DROP TABLE tasks; --";
        create({ title });
        expect(tasks.list()[0]?.title).toBe(title);
    });

    it("falha ao ler, alterar ou excluir uma tarefa inexistente", () => {
        expect(() => tasks.get(99)).toThrow(NotFoundError);
        expect(() => tasks.update(99, {})).toThrow(NotFoundError);
        expect(() => tasks.delete(99)).toThrow(NotFoundError);
    });
});
