# Quadro Lite

[![CI](https://github.com/pedrotrabalhos/quadro-lite/actions/workflows/ci.yml/badge.svg)](https://github.com/pedrotrabalhos/quadro-lite/actions/workflows/ci.yml)

Sistema web de gerenciamento de tarefas em Kanban, feito para a disciplina de Engenharia de
Software da UniFECAF. No cenário do trabalho, a TechFlow Solutions (empresa fictícia)
desenvolve o sistema para uma startup de logística.

## Objetivo

Permitir que a equipe acompanhe o fluxo de trabalho, saiba quem é responsável por cada tarefa
e veja o que está parado, em andamento ou concluído.

## Escopo inicial

- Criar, consultar, editar e excluir tarefas (CRUD).
- Quadro com as colunas **A Fazer**, **Em Progresso** e **Concluído**.
- Mover tarefas entre as colunas arrastando ou pelo formulário.
- Atualização automática do quadro a cada 5 segundos.

Login e controle de acesso estão fora do escopo. Por isso, o servidor só aceita conexões da
própria máquina.

## Mudança de escopo

Depois da primeira versão do quadro, o escopo recebeu duas funcionalidades:

- **Prioridade:** cada tarefa é baixa, média, alta ou crítica. As críticas aparecem no topo da
  coluna, e o filtro **Só críticas** esconde as demais.
- **Painel de desempenho:** mostra tarefas abertas, críticas abertas, percentual concluído e
  conclusões por responsável.

**Justificativa:** o primeiro escopo mostrava em que etapa cada tarefa estava, mas não quais
eram mais urgentes nem como a equipe estava se saindo. Em logística, uma entrega crítica perdida
entre tarefas comuns vira atraso para o cliente.

**Como foi gerenciada:** a mudança virou dois cards novos no Kanban
([#10](https://github.com/pedrotrabalhos/quadro-lite/issues/10) e
[#11](https://github.com/pedrotrabalhos/quadro-lite/issues/11)), cada um concluído por um commit
próprio com seus testes.

## Metodologia

O projeto usa **Kanban**, com o
[quadro no GitHub Projects](https://github.com/users/pedrotrabalhos/projects/1). Cada card é uma issue, e o commit que
a conclui a referencia (`Closes #n`). As colunas A Fazer, Em Progresso e Concluído equivalem a
To Do, In Progress e Done. Os commits seguem o padrão
[Conventional Commits](https://www.conventionalcommits.org/pt-br/).

## Como executar

Requer [Node.js](https://nodejs.org) 24 ou mais recente.

```bash
git clone https://github.com/pedrotrabalhos/quadro-lite.git
cd quadro-lite
npm install
npm start
```

Abra <http://localhost:3000>. As tarefas ficam no arquivo `quadro.db`, criado na primeira
execução.

## Testes e qualidade

```bash
npm test           # testes automatizados (Vitest)
npm run check      # formatação e lint (Biome)
npm run typecheck  # tipos (TypeScript)
```

O GitHub Actions roda os três a cada push na `main`.

## Estrutura

| Caminho | Conteúdo |
|---|---|
| `src/` | Servidor, API, validações e acesso ao banco |
| `src/public/` | Interface do quadro |
| `tests/` | Testes unitários e de integração |
| `docs/` | Diagramas UML e relatório |
| `.github/workflows/` | Pipeline de integração contínua |

## API

| Método | Rota | Ação |
|---|---|---|
| `GET` | `/api/tasks` | Lista as tarefas |
| `POST` | `/api/tasks` | Cria uma tarefa |
| `GET` | `/api/tasks/:id` | Consulta uma tarefa |
| `PATCH` | `/api/tasks/:id` | Altera os campos enviados |
| `DELETE` | `/api/tasks/:id` | Exclui uma tarefa |
| `GET` | `/api/summary` | Resume o desempenho da equipe |

## Origem do código

Este projeto é uma versão reduzida do Quadro, um sistema de gerenciamento de projetos do mesmo
autor, de código fechado. As regras de validação, o formato dos erros, as prioridades, as cores e a
configuração de lint foram adaptados dele. O restante foi escrito para este trabalho, com apoio de
IA (Claude Code).
