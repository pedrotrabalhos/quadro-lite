import { z } from "zod";
import { type ErrorDetail, ValidationError } from "./errors.ts";

export const TASK_STATUSES = ["todo", "in_progress", "done"] as const;
export const TASK_PRIORITIES = ["low", "medium", "high", "critical"] as const;

/**
 * Caracteres de controle, de formatação e que aparecem em branco. Sem esta regra, um
 * título poderia parecer vazio ou ser exibido diferente do que foi digitado.
 */
const INVISIBLE = /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}\u115F\u1160\u3164\uFFA0\u2800]/u;

const title = z
    .string("é obrigatório")
    .trim()
    .min(1, "não pode ficar vazio")
    .max(120, "deve ter no máximo 120 caracteres")
    .refine((value) => !INVISIBLE.test(value), "contém caracteres invisíveis");

/** Texto opcional: em branco significa ausente (`null`). */
const optionalText = (max: number) =>
    z
        .string("deve ser um texto")
        .trim()
        .max(max, `deve ter no máximo ${max} caracteres`)
        .transform((value) => value || null)
        .nullable();

const status = z.enum(TASK_STATUSES, "status inválido");
const priority = z.enum(TASK_PRIORITIES, "prioridade inválida");

/** Corpo aceito ao criar uma tarefa: só o título é obrigatório. */
export const newTask = z.object({
    title,
    description: optionalText(2000).default(null),
    assignee: optionalText(80).default(null),
    status: status.default("todo"),
    priority: priority.default("medium"),
});

/** Corpo aceito ao editar: só os campos enviados mudam. */
export const taskChanges = z
    .object({
        title,
        description: optionalText(2000),
        assignee: optionalText(80),
        status,
        priority,
    })
    .partial();

export type NewTask = z.output<typeof newTask>;
export type TaskChanges = z.output<typeof taskChanges>;

/** Valida `input` e lança um erro que nomeia cada campo inválido. */
export function parse<Schema extends z.ZodType>(
    schema: Schema,
    input: unknown,
): z.output<Schema> {
    const result = schema.safeParse(input);
    if (result.success) return result.data;
    const details: ErrorDetail[] = result.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
    }));
    throw new ValidationError("Dados inválidos", details);
}
