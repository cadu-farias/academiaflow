import dadosIniciais from "../../dados-iniciais.json";
import { AtividadePratica } from "./AtividadePratica";
import { Estudante } from "./Estudante";
import type { ItemAcademico } from "./ItemAcademico";
import { Lembrete } from "./Lembrete";
import { TrabalhoEmGrupo } from "./TrabalhoEmGrupo";
import { Workspace } from "./Workspace";
import type { Origem } from "./domain.model";
import {
  buscarTextual,
  filtrarConcluidas,
  filtrarFixados,
  filtrarPendentes,
  ordenarPorDataCadastro,
  ordenarPorOrigem,
  ordenarPorPrazo,
} from "./consultas";

type DisciplinaInicial = (typeof dadosIniciais.estudante.workspaces)[number];
type ItemInicial = DisciplinaInicial["itens"][number];

function lerOrigem(origem: string | undefined): Origem {
  if (origem === "PROFESSOR" || origem === "AUTOESTUDO") {
    return origem;
  }

  throw new Error("Origem inválida: " + origem);
}

function criarItem(dados: ItemInicial, codigo: string): ItemAcademico {
  const { titulo, descricao } = dados;

  switch (dados.tipo) {
    case "ATIVIDADE_PRATICA": {
      if (!dados.dataLimite) {
        throw new Error("Atividade sem prazo: " + titulo);
      }

      const atividade = new AtividadePratica(
        new Date(dados.dataLimite + "T23:59:59"),
        lerOrigem(dados.origem),
        titulo,
        codigo,
        descricao,
      );

      if ("dataConclusao" in dados && dados.dataConclusao) {
        atividade.marcarComoConcluida(new Date(dados.dataConclusao + "T00:00:00"));
      }

      return atividade;
    }

    case "TRABALHO_EM_GRUPO": {
      if (
        !dados.dataLimite ||
        !dados.colegasDeEquipe ||
        !dados.papelDoAluno ||
        !dados.etapas
      ) {
        throw new Error("Trabalho em grupo com dados incompletos: " + titulo);
      }

      return new TrabalhoEmGrupo(
        new Date(dados.dataLimite + "T23:59:59"),
        lerOrigem(dados.origem),
        titulo,
        codigo,
        descricao,
        dados.colegasDeEquipe,
        dados.papelDoAluno,
        dados.etapas,
      );
    }

    case "LEMBRETE": {
      if (!dados.etiqueta) {
        throw new Error("Lembrete sem etiqueta: " + titulo);
      }

      const dataAviso = dados.dataAviso
        ? new Date(dados.dataAviso + "T00:00:00")
        : undefined;

      return new Lembrete(
        titulo,
        descricao,
        codigo,
        dados.etiqueta,
        dados.fixado ?? false,
        dataAviso,
      );
    }

    default:
      throw new Error("Tipo de item inválido: " + dados.tipo);
  }
}

function titulos(itens: readonly ItemAcademico[]): string[] {
  return itens.map((item) => item.getTitulo());
}

const estudante = new Estudante(dadosIniciais.estudante.nome);

for (const disciplina of dadosIniciais.estudante.workspaces) {
  const workspace = new Workspace(
    disciplina.codigo,
    disciplina.nome,
    disciplina.professor,
  );

  for (const dados of disciplina.itens) {
    const item = criarItem(dados, workspace.getCodigo());
    if (dados.dataCriacao) {
      item.restaurarDataCriacao(new Date(dados.dataCriacao + "T00:00:00"));
    }
    workspace.adicionarItem(item);
  }

  estudante.adicionarWorkspace(workspace);
  console.log(
    workspace.getNome(),
    workspace.totalAtividades(),
    "atividades",
    workspace.taxaConclusao(),
    "% concluídas",
  );
}

const workspaces = estudante.listarWorkspaces();
const itens = workspaces.flatMap((workspace) => workspace.listarItens());

console.log(estudante.getNome(), workspaces.length, "disciplinas", itens.length, "itens");
console.log("Próximos prazos", titulos(estudante.proximosPrazosDaSemana()));
console.log("Atividades em atraso", titulos(estudante.atividadesEmAtraso()));
console.log("Mural", titulos(estudante.muralFixados()));
console.log("Concluídas na semana", estudante.concluidasNaSemana());
console.log("Concluídas no mês", estudante.concluidasNoMes());
console.log("Pendentes por disciplina", estudante.pendentesPorDisciplina());

console.log("Pendentes", titulos(filtrarPendentes(itens)));
console.log("Concluídas", titulos(filtrarConcluidas(itens)));
console.log("Fixados", titulos(filtrarFixados(itens)));
console.log("Por prazo", titulos(ordenarPorPrazo(itens)));
console.log("Por cadastro", titulos(ordenarPorDataCadastro(itens)));
console.log("Por origem", titulos(ordenarPorOrigem(itens)));
console.log("Busca por revisao", titulos(buscarTextual(itens, "revisao")));
console.log("Busca por SQL", titulos(buscarTextual(itens, "SQL")));
