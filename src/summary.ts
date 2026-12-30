import type { Task } from "./task.ts";

/** Indicadores de desempenho da equipe. */
export type Summary = {
    open: number;
    critical_open: number;
    /** Percentual de tarefas concluídas, de 0 a 100. */
    done_percent: number;
    /** Conclusões por responsável; tarefas sem responsável ficam de fora. */
    assignees: { name: string; done: number; total: number }[];
};

/** Calcula os indicadores a partir das tarefas, sem acessar o banco. */
export function summarize(tasks: Task[]): Summary {
    const open = tasks.filter((task) => task.status !== "done");
    const done = tasks.length - open.length;
    const assignees = new Map<string, { done: number; total: number }>();
    for (const { assignee, status } of tasks) {
        if (!assignee) continue;
        const count = assignees.get(assignee) ?? { done: 0, total: 0 };
        count.total += 1;
        if (status === "done") count.done += 1;
        assignees.set(assignee, count);
    }
    return {
        open: open.length,
        critical_open: open.filter((task) => task.priority === "critical")
            .length,
        done_percent: tasks.length
            ? Math.round((done / tasks.length) * 100)
            : 0,
        assignees: [...assignees]
            .map(([name, count]) => ({ name, ...count }))
            .sort((a, b) => a.name.localeCompare(b.name, "pt-BR")),
    };
}
