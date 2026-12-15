# AcademiaFlow — Plano de Implementação por Etapas

**Time:** CADU · Luan · Igor · Felipe (4 integrantes)

**Foco:** Camada de domínio em TypeScript, integração com a visão e preparação da apresentação final.

---

## Legenda de status

| Ícone | Significado |
|---|---|
| :heavy_minus_sign: | Backlog / To Do |
| :construction: | In Progress |
| :mag_right: | In Review |
| :white_check_mark: | Integrado à `main` |

## Etapa 0 — Fundações

- [x] Estrutura do projeto, `package.json`, `tsconfig`, `.gitignore`, README, CI
- [x] Contratos (`domain.model.ts`) e UML de referência
- [x] Repo GitHub + Kanban + Issues

## Etapa 1 — Classe Base

| # | Task | Responsável | Revisão | Status |
|---|---|---|---|---|
| 1.1 | `ItemAcademico` (classe abstrata: id, titulo, descricao, dataCriacao, workspaceId + validação + métodos abstratos `obterCategoria()`, `estaPendente()`, `obterExibicaoFormatada()`) | **CADU** | Luan | :white_check_mark: |

A base da hierarquia inclui o método concreto `resumo()` previsto no enunciado.

## Etapa 2 — Subclasses

| # | Task | Responsável | Revisão | Status |
|---|---|---|---|---|
| 2.1 | `AtividadePratica` — prazo, conclusão, origem, link de entrega e checklist | **Luan** | CADU | :white_check_mark: |
| 2.2 | `TrabalhoEmGrupo` — colegas de equipe, papel do aluno, entrega de etapas e progresso percentual | **Igor** | Luan | :white_check_mark: |
| 2.3 | `Lembrete` — data de aviso, fixação, etiqueta e regra de pendência (RN-06) | **Felipe** | CADU | :white_check_mark: |

## Etapa 3 — Agregado

| # | Task | Responsável | Revisão | Status |
|---|---|---|---|---|
| 3.1 | `Workspace` — dados da disciplina, coleção protegida (RN-08), cadastro, busca, remoção, listagem, consultas por situação, taxa de conclusão e lembretes fixados no topo | **CADU** | Igor | :white_check_mark: |

## Etapa 4 — Integração e Entregáveis

| # | Task | Responsável | Revisão | Status |
|---|---|---|---|---|
| 4.1 | `Estudante` + Dashboard — próximos prazos, atrasos, mural de fixados e contadores | **Luan** | Igor | :white_check_mark: |
| 4.2 | Filtros, ordenação e busca textual (RF-09/10/11) | **Luan** | Igor | :white_check_mark: |
| 4.3 | UML final em PlantUML e imagem exportada | **Felipe** | CADU aprovou e Igor comentou | :white_check_mark: |
| 4.4 | `dados-iniciais.json` — quatro disciplinas, 14 itens e casos de atraso e conclusão | **Igor** | CADU / Luan | :white_check_mark: |
| 4.5 | Atualização da equipe e das responsabilidades no README | **Igor** | Luan / CADU | :white_check_mark: |

## Matriz de Revisão

| Quem implementa | Revisores da equipe |
|---|---|
| CADU | Luan / Igor |
| Luan | CADU / Igor |
| Igor | Luan / CADU |
| Felipe | CADU / Igor |

Cada PR para a `main` precisa de **1 aprovação** antes do merge.

## Fluxo de trabalho (kanban)

1. Mover a issue para **In Progress** só quando for começar
2. Branch: `feat/RD-XX-nome-da-task`
3. Commits: `RD-XX: descrição curta`
4. Abrir PR para `main`, preencher o checklist do template e solicitar revisão
5. Se a tarefa ficar bloqueada por mais de um dia, comentar na issue ou avisar o CADU no grupo

## Milestones

| Milestone | Conteúdo |
|---|---|
| `Status Report 1` | Etapas 0 e 1 com a classe base funcionando |
| `Status Report 2` | Etapa 2 com as três subclasses e as revisões |
| `Status Report 3` | Etapa 3 com o workspace consolidado |
| `Entrega Final` | Integração, UML, dados iniciais, demonstração e arguição |

A [issue #11](https://github.com/cadu-farias/academiaflow/issues/11) acompanha a apresentação preliminar. A [issue #12](https://github.com/cadu-farias/academiaflow/issues/12) acompanha a apresentação final e a arguição.

## Referência para a arguição

- Na versão web, `index.html` carrega `src/main.ts`. Ele conecta Visão, Funções e Domínio. Use `npm start` para demonstrar o fluxo pela interface.
- Em uma atividade prática, abra os detalhes e altere uma tarefa do checklist. Em um trabalho em grupo com duas etapas, mostre a escolha do responsável e a evolução de 0% para 50% e 100%.
- Recarregue a página para mostrar que os estados, os responsáveis e a data de conclusão foram preservados pelo armazenamento local.
- Para explicar polimorfismo, mostre `Workspace.listarEmAtraso()`. Para as operações específicas, mostre como `aceitar()` chama a operação correspondente ao tipo concreto em `VisitanteItem`.
- Para explicar encapsulamento, compare as cópias de etapas e de datas com a alteração controlada por `marcarEtapaComoEntregue()`.

## Definição de Pronto (DoD) por task de domínio

- [ ] `strict` sem `any`, sem erros de `tsc --noEmit`
- [ ] Comportamento demonstrável pela interface (`npm start`) ou por chamadas do domínio
- [ ] Zero referência a DOM/localStorage no domínio (RN-09)
- [ ] UML atualizado caso a classe/assinatura mudar
- [ ] Revisão aprovada pelo revisor designado
