import { describe, expect, it } from "vitest";
import { ValidationError } from "../src/errors.ts";
import { newTask, parse, taskChanges } from "../src/validator.ts";

describe("newTask", () => {
    it("aceita só o título e preenche o restante com os padrões", () => {
        expect(parse(newTask, { title: "  Entregar pedido 42  " })).toEqual({
            title: "Entregar pedido 42",
            description: null,
            assignee: null,
            status: "todo",
            priority: "medium",
        });
    });

    it.each([
        ["ausente", {}],
        ["vazio", { title: "" }],
        ["só com espaços", { title: "   " }],
        ["longo demais", { title: "a".repeat(121) }],
        ["com caractere invisível", { title: "Rota\u202E 7" }],
    ])("recusa título %s", (_caso, input) => {
        expect(() => parse(newTask, input)).toThrow(ValidationError);
    });

    it("recusa prioridade desconhecida", () => {
        expect(() =>
            parse(newTask, { title: "Rota 7", priority: "urgente" }),
        ).toThrow(ValidationError);
    });

    it("aponta o campo inválido", () => {
        try {
            parse(newTask, { title: "Rota 7", status: "cancelada" });
            expect.unreachable();
        } catch (error) {
            expect((error as ValidationError).details).toEqual([
                { path: "status", message: "status inválido" },
            ]);
        }
    });
});

describe("taskChanges", () => {
    it("mantém fora do resultado os campos não enviados", () => {
        expect(parse(taskChanges, { status: "done" })).toEqual({
            status: "done",
        });
    });

    it("trata texto em branco como ausente", () => {
        expect(parse(taskChanges, { assignee: " " })).toEqual({
            assignee: null,
        });
    });
});
