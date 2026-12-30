import { expect, it } from "vitest";
import { openDatabase } from "../src/database.ts";
import { summarize } from "../src/summary.ts";
import { TaskRepository } from "../src/task.ts";
import { newTask, parse } from "../src/validator.ts";

it("resume um quadro vazio sem dividir por zero", () => {
    expect(summarize([])).toEqual({
        open: 0,
        critical_open: 0,
        done_percent: 0,
        assignees: [],
    });
});

it("conta abertas, críticas abertas e conclusões por responsável", () => {
    const tasks = new TaskRepository(openDatabase(":memory:"));
    for (const task of [
        { title: "A", assignee: "Bruno", priority: "critical" },
        { title: "B", assignee: "Ana", priority: "critical", status: "done" },
        { title: "C", assignee: "Ana", status: "in_progress" },
        { title: "D" },
    ]) {
        tasks.create(parse(newTask, task));
    }
    expect(summarize(tasks.list())).toEqual({
        open: 3,
        critical_open: 1,
        done_percent: 25,
        assignees: [
            { name: "Ana", done: 1, total: 2 },
            { name: "Bruno", done: 0, total: 1 },
        ],
    });
});
