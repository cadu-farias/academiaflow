import dadosIniciais from "../../dados-iniciais.json";
import { AtividadePratica } from "../dominio/AtividadePratica";
import { Estudante } from "../dominio/Estudante";
import type { ItemAcademico } from "../dominio/ItemAcademico";
import { Lembrete } from "../dominio/Lembrete";
import { TrabalhoEmGrupo } from "../dominio/TrabalhoEmGrupo";
import { Workspace } from "../dominio/Workspace";
import type { EtapaTrabalho, ItemChecklist, Origem } from "../dominio/domain.model";

interface ItemSalvo {
  tipo: string;
  titulo: string;
  descricao: string;
  dataCriacao?: string | undefined;
  dataLimite?: string | undefined;
  dataConclusao?: string | undefined;
  origem?: string | undefined;
  linkEntrega?: string | undefined;
  checklist?: readonly ItemChecklist[] | undefined;
  colegasDeEquipe?: readonly string[] | undefined;
  papelDoAluno?: string | undefined;
  etapas?: readonly EtapaTrabalho[] | undefined;
  etiqueta?: string | undefined;
  fixado?: boolean | undefined;
  arquivado?: boolean | undefined;
  dataAviso?: string | undefined;
}

interface DisciplinaSalva {
  codigo: string;
  nome: string;
  professor: string;
  salaOuLink?: string | undefined;
  horario?: string | undefined;
  itens: ItemSalvo[];
}

export interface DadosAcademicos {
  nome: string;
  workspaces: DisciplinaSalva[];
}

function lerData(valor: string, hora = "00:00:00"): Date {
  const data = new Date(valor.length === 10 ? valor + "T" + hora : valor);
  if (!Number.isFinite(data.getTime())) {
    throw new Error("Data inválida nos dados acadêmicos.");
  }
  return data;
}

function lerOrigem(origem: string | undefined): Origem {
  if (origem === "PROFESSOR" || origem === "AUTOESTUDO") {
    return origem;
  }

  throw new Error("Origem inválida: " + origem);
}

function criarItem(dados: ItemSalvo, codigo: string): ItemAcademico {
  const { titulo, descricao } = dados;

  switch (dados.tipo) {
    case "ATIVIDADE_PRATICA": {
      if (!dados.dataLimite) {
        throw new Error("Atividade sem prazo: " + titulo);
      }

      const atividade = new AtividadePratica(
        lerData(dados.dataLimite, "23:59:59"),
        lerOrigem(dados.origem),
        titulo,
        codigo,
        descricao,
        dados.linkEntrega,
        dados.checklist,
      );

      if (dados.dataConclusao) {
        atividade.marcarComoConcluida(lerData(dados.dataConclusao));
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
        lerData(dados.dataLimite, "23:59:59"),
        lerOrigem(dados.origem),
        titulo,
        codigo,
        descricao,
        dados.colegasDeEquipe,
        dados.papelDoAluno,
        dados.etapas,
        dados.dataConclusao ? lerData(dados.dataConclusao) : undefined,
      );
    }

    case "LEMBRETE": {
      if (!dados.etiqueta) {
        throw new Error("Lembrete sem etiqueta: " + titulo);
      }

      const dataAviso = dados.dataAviso
        ? lerData(dados.dataAviso)
        : undefined;

      const lembrete = new Lembrete(
        titulo,
        descricao,
        codigo,
        dados.etiqueta,
        dados.fixado ?? false,
        dataAviso,
      );
      if (dados.arquivado) lembrete.arquivar();
      return lembrete;
    }

    default:
      throw new Error("Tipo de item inválido: " + dados.tipo);
  }
}

export function carregarDadosIniciais(dados: DadosAcademicos = dadosIniciais.estudante): Estudante<Workspace> {
  const estudante = new Estudante<Workspace>(dados.nome);

  for (const disciplina of dados.workspaces) {
    const workspace = new Workspace(
      disciplina.codigo,
      disciplina.nome,
      disciplina.professor,
      disciplina.salaOuLink,
      disciplina.horario,
    );

    for (const dados of disciplina.itens) {
      const item = criarItem(dados, workspace.getCodigo());
      if (dados.dataCriacao) {
        item.restaurarDataCriacao(lerData(dados.dataCriacao));
      }
      workspace.adicionarItem(item);
    }

    estudante.adicionarWorkspace(workspace);
  }

  return estudante;
}

export function exportarDadosAcademicos(estudante: Estudante<Workspace>): DadosAcademicos {
  return {
    nome: estudante.getNome(),
    workspaces: estudante.listarWorkspaces().map((disciplina) => ({
      codigo: disciplina.getCodigo(),
      nome: disciplina.getNome(),
      professor: disciplina.getProfessor(),
      salaOuLink: disciplina.getSalaOuLink(),
      horario: disciplina.getHorario(),
      itens: disciplina.listarItens(false).map(exportarItem),
    })),
  };
}

function exportarItem(item: ItemAcademico): ItemSalvo {
  const dados: ItemSalvo = {
    tipo: "",
    titulo: item.getTitulo(),
    descricao: item.getDescricao(),
    dataCriacao: item.getDataCriacao().toISOString(),
    dataLimite: item.getDataLimite()?.toISOString(),
    dataConclusao: item.getDataConclusao()?.toISOString(),
    origem: item.getOrigem(),
  };

  item.aceitar<void>({
    visitarAtividade(atividade) {
      dados.tipo = "ATIVIDADE_PRATICA";
      dados.linkEntrega = atividade.getLinkEntrega();
      dados.checklist = atividade.getChecklist();
    },
    visitarTrabalho(trabalho) {
      dados.tipo = "TRABALHO_EM_GRUPO";
      dados.colegasDeEquipe = trabalho.getColegasDeEquipe();
      dados.papelDoAluno = trabalho.getPapelDoAluno();
      dados.etapas = trabalho.getEtapas();
    },
    visitarLembrete(lembrete) {
      dados.tipo = "LEMBRETE";
      dados.etiqueta = lembrete.getEtiqueta();
      dados.fixado = lembrete.estaFixado();
      dados.arquivado = lembrete.estaArquivado();
      dados.dataAviso = lembrete.getDataAviso()?.toISOString();
    },
  });

  return dados;
}
