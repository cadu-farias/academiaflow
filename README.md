# AcademiaFlow

**Sistema de Organização de Atividades e Lembretes Acadêmicos** — Trabalho Final de Programação Orientada a Objetos (TypeScript).

Estudante organiza o semestre letivo em **Workspaces de Disciplina**, cada um com atividades práticas, trabalhos em grupo e lembretes — com dashboard global de prazos, atrasos e produtividade.

## Equipe

| Membro | Papel / Classes | Revisor |
|---|---|---|
| CADU | `ItemAcademico` (base) + `Workspace` + README | Luan / Igor |
| Luan | `AtividadePratica` + `Estudante` + Dashboard + Filtros/Ordenação/Busca | CADU / Igor |
| Igor | `TrabalhoEmGrupo` + `dados-iniciais.json` + CI | Luan / CADU |
| Felipe | `Lembrete` + UML | CADU / Igor |

## Pré-requisitos

- Node.js LTS (node + npm)
- Git

## Execução

```bash
npm install
npm start
npm run build
npm run typecheck
```

Abra http://localhost:1234. No primeiro acesso, a interface carrega o cenário de `dados-iniciais.json`. As alterações são salvas no `localStorage` e ficam disponíveis ao recarregar a página no mesmo navegador e endereço.

## Arquitetura DoFunIU

| Camada | Local | Responsabilidade |
|---|---|---|
| Domínio | `src/dominio/` | Classes, regras e consultas acadêmicas |
| Funções | `src/funcoes/` | Operações disponíveis para a interface e carregamento dos dados iniciais |
| Interação com Usuário | `index.html` e `src/visao/` | Interface em HTML, CSS e Bootstrap |

O `src/main.ts` cria as Funções e conecta a interface. O diagrama de classes do domínio fica em `docs/uml/`.

## Fluxo de contribuição

1. Publicar em uma issue (`RD-XX`) e mover para `In Progress` no Kanban
2. Branch `feat/RD-XX-descricao`; commits `RD-XX: descrição`
3. PR para `main`; revisor designado aprova; merge resolve a issue
