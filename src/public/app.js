/** Colunas do quadro, na ordem em que o trabalho avança. */
const COLUMNS = [
    { status: "todo", title: "A Fazer" },
    { status: "in_progress", title: "Em Progresso" },
    { status: "done", title: "Concluído" },
];

const PRIORITIES = {
    low: "Baixa",
    medium: "Média",
    high: "Alta",
    critical: "Crítica",
};

const $ = (id) => document.getElementById(id);
const board = $("board");
const dialog = $("dialog");
const form = $("form");

let tasks = [];
let summary = null;
/** Id da tarefa aberta no formulário, ou `null` ao criar uma nova. */
let editingId = null;

/** Chama a API e lança um erro com a mensagem dela quando algo é recusado. */
async function api(method, path, body = undefined) {
    const response = await fetch(`/api${path}`, {
        method,
        headers: { "Content-Type": "application/json" },
        body: body && JSON.stringify(body),
    });
    if (response.status === 204) return null;
    const data = await response.json();
    if (response.ok) return data;
    const details = data.details?.map((d) => `${d.path}: ${d.message}`);
    throw new Error(details?.join("; ") || data.message);
}

/** Cria um elemento. O texto entra por `textContent`, o que impede injeção de HTML. */
function element(tag, className, text = "") {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = text;
    return node;
}

function showError(target, error) {
    target.textContent = error?.message ?? "";
    target.hidden = !error;
}

function renderCard(task) {
    const card = element("button", "card");
    card.type = "button";
    card.draggable = true;
    card.append(element("strong", "", task.title));
    card.append(element("small", "", task.assignee ?? "Sem responsável"));
    card.append(
        element("span", `badge ${task.priority}`, PRIORITIES[task.priority]),
    );
    card.addEventListener("click", () => openForm(task));
    card.addEventListener("dragstart", (event) =>
        event.dataTransfer.setData("text/plain", String(task.id)),
    );
    return card;
}

function renderColumn({ status, title }) {
    const onlyCritical = $("only-critical").checked;
    const cards = tasks.filter(
        (task) =>
            task.status === status &&
            (!onlyCritical || task.priority === "critical"),
    );
    const column = element("section", "column");
    const heading = element("h2", "", `${title} `);
    heading.append(element("span", "", String(cards.length)));
    column.append(heading, ...cards.map(renderCard));

    column.addEventListener("dragover", (event) => {
        event.preventDefault();
        column.classList.add("over");
    });
    column.addEventListener("dragleave", () => column.classList.remove("over"));
    column.addEventListener("drop", async (event) => {
        event.preventDefault();
        const id = event.dataTransfer.getData("text/plain");
        try {
            await api("PATCH", `/tasks/${id}`, { status });
            await refresh();
        } catch (error) {
            showError($("error"), error);
        }
    });
    return column;
}

/** Mostra os indicadores de desempenho da equipe. */
function renderSummary() {
    const items = [
        ["Abertas", summary.open],
        ["Críticas abertas", summary.critical_open],
        ["Concluídas", `${summary.done_percent}%`],
        ...summary.assignees.map((a) => [a.name, `${a.done} de ${a.total}`]),
    ];
    $("summary").replaceChildren(
        ...items.map(([label, value]) => {
            const item = element("div", "stat");
            item.append(element("small", "", label));
            item.append(element("strong", "", String(value)));
            return item;
        }),
    );
}

function render() {
    renderSummary();
    board.replaceChildren(...COLUMNS.map(renderColumn));
}

/** Recarrega as tarefas e redesenha o quadro. */
async function refresh() {
    try {
        [tasks, summary] = await Promise.all([
            api("GET", "/tasks"),
            api("GET", "/summary"),
        ]);
        showError($("error"), null);
        render();
    } catch (error) {
        showError($("error"), error);
    }
}

function openForm(task = null) {
    editingId = task?.id ?? null;
    form.reset();
    showError($("form-error"), null);
    $("dialog-title").textContent = task ? "Editar tarefa" : "Nova tarefa";
    $("delete").hidden = !task;
    if (task) {
        for (const field of form.querySelectorAll("[name]")) {
            field.value = task[field.name] ?? "";
        }
    }
    dialog.showModal();
}

/** Executa a ação do formulário e só o fecha se ela der certo. */
async function submit(action) {
    try {
        await action();
        dialog.close();
        await refresh();
    } catch (error) {
        showError($("form-error"), error);
    }
}

form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    submit(() =>
        editingId === null
            ? api("POST", "/tasks", data)
            : api("PATCH", `/tasks/${editingId}`, data),
    );
});
$("delete").addEventListener("click", () => {
    if (confirm("Excluir esta tarefa?")) {
        submit(() => api("DELETE", `/tasks/${editingId}`));
    }
});
$("cancel").addEventListener("click", () => dialog.close());
$("only-critical").addEventListener("change", render);
$("new-task").addEventListener("click", () => openForm());

await refresh();
// Mantém o quadro em dia com o que outras pessoas da equipe alterarem.
setInterval(refresh, 5000);
