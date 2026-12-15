import { AtividadePratica } from "../dominio/AtividadePratica";
import type { Estudante } from "../dominio/Estudante";
import type { ItemAcademico } from "../dominio/ItemAcademico";
import { Lembrete } from "../dominio/Lembrete";
import { TrabalhoEmGrupo } from "../dominio/TrabalhoEmGrupo";
import { Workspace } from "../dominio/Workspace";
import type { Origem } from "../dominio/domain.model";
import type { ArmazenamentoAcademico } from "./ArmazenamentoAcademico";
import {
  buscarTextual, filtrarConcluidas, filtrarFixados, filtrarPendentes,
  ordenarPorDataCadastro, ordenarPorOrigem, ordenarPorPrazo,
} from "../dominio/consultas";

export interface DadosNovoItem {
  tipo: string;
  titulo: string;
  descricao: string;
  prazo: string;
  origem: string;
  link: string;
  checklist: string;
  etiqueta: string;
  fixado: boolean;
  colegas: string;
  papel: string;
  etapas: readonly { titulo: string; responsavel: string }[];
}

export class OrganizadorAcademico {
  constructor(
    private estudante: Estudante<Workspace>,
    private armazenamento: ArmazenamentoAcademico,
  ) {}

  getAvisoArmazenamento(): string {
    return this.armazenamento.getAviso();
  }

  listarDisciplinas() {
    return this.estudante.listarWorkspaces();
  }

  buscarDisciplina(codigo: string): Workspace {
    const disciplina = this.estudante.buscarWorkspace(codigo);
    if (!disciplina) {
      throw new Error("Disciplina não encontrada.");
    }
    return disciplina;
  }

  cadastrarDisciplina(codigo: string, nome: string, professor: string, sala: string, horario: string): void {
    this.estudante.adicionarWorkspace(new Workspace(codigo, nome, professor, sala, horario));
    this.armazenamento.salvar(this.estudante);
  }

  removerDisciplina(codigo: string): void {
    if (this.estudante.removerWorkspace(codigo)) this.armazenamento.salvar(this.estudante);
  }

  listarItens(codigo: string, busca: string, filtro: string, ordem: string): ItemAcademico[] {
    const itensConsultados = codigo
      ? this.buscarDisciplina(codigo).listarItens()
      : this.estudante.listarWorkspaces().flatMap((disciplina) => disciplina.listarItens());
    let itens = buscarTextual(itensConsultados, busca);
    if (filtro === "pendentes") itens = filtrarPendentes(itens);
    if (filtro === "concluidas") itens = filtrarConcluidas(itens);
    if (filtro === "fixados") itens = filtrarFixados(itens);
    if (ordem === "prazo") return ordenarPorPrazo(itens);
    if (ordem === "cadastro") return ordenarPorDataCadastro(itens);
    if (ordem === "origem") return ordenarPorOrigem(itens);
    return itens;
  }

  listarResponsaveis(colegasTexto: string): string[] {
    const nomes = [this.estudante.getNome()].concat(this.separarLinhas(colegasTexto));
    return Array.from(new Set(nomes));
  }

  cadastrarItem(codigo: string, dados: DadosNovoItem): void {
    const disciplina = this.buscarDisciplina(codigo);
    const prazo = dados.prazo ? new Date(dados.prazo + "T23:59:59") : undefined;
    if (dados.tipo === "lembrete") {
      disciplina.adicionarItem(new Lembrete(dados.titulo, dados.descricao, codigo, dados.etiqueta, dados.fixado, prazo));
      this.armazenamento.salvar(this.estudante);
      return;
    }

    if (!prazo) throw new Error("Informe a data limite.");
    if (dados.origem !== "PROFESSOR" && dados.origem !== "AUTOESTUDO") {
      throw new Error("Origem inválida.");
    }
    const origem: Origem = dados.origem;
    if (dados.tipo === "pratica") {
      const checklist = this.separarLinhas(dados.checklist).map((descricao) => ({ descricao, feita: false }));
      disciplina.adicionarItem(new AtividadePratica(prazo, origem, dados.titulo, codigo, dados.descricao, dados.link || undefined, checklist));
    } else if (dados.tipo === "grupo") {
      const colegas = this.separarLinhas(dados.colegas);
      const etapas = dados.etapas.map((etapa) => ({
        titulo: etapa.titulo.trim(), responsavel: etapa.responsavel, entregue: false,
      }));
      if (!colegas.length || !etapas.length || !dados.papel.trim()) {
        throw new Error("Informe os colegas, o papel do aluno e as etapas.");
      }
      const responsaveis = this.listarResponsaveis(dados.colegas);
      if (etapas.some((etapa) => !etapa.titulo || !responsaveis.includes(etapa.responsavel))) {
        throw new Error("Preencha o título e escolha um integrante para cada etapa.");
      }
      disciplina.adicionarItem(new TrabalhoEmGrupo(prazo, origem, dados.titulo, codigo, dados.descricao, colegas, dados.papel, etapas));
    } else {
      throw new Error("Tipo de item inválido.");
    }
    this.armazenamento.salvar(this.estudante);
  }

  detalharItem(item: ItemAcademico) {
    const pratica = item instanceof AtividadePratica ? item : undefined;
    const grupo = item instanceof TrabalhoEmGrupo ? item : undefined;
    const lembrete = item instanceof Lembrete ? item : undefined;
    return {
      pratica: pratica !== undefined,
      grupo: grupo !== undefined,
      lembrete: lembrete !== undefined,
      checklist: pratica?.getChecklist() ?? [],
      etapas: grupo?.getEtapas() ?? [],
      colegas: grupo?.getColegasDeEquipe() ?? [],
      papel: grupo?.getPapelDoAluno(),
      progresso: grupo?.progressoPercentual(),
      aviso: lembrete?.getDataAviso(),
      etiqueta: lembrete?.getEtiqueta(),
      link: pratica?.getLinkEntrega(),
    };
  }

  alterarItem(codigo: string, id: string, acao: string, indice: number): void {
    const disciplina = this.buscarDisciplina(codigo);
    const item = disciplina.buscarItem(id);
    if (!item) throw new Error("Item não encontrado.");

    if (acao === "remover") disciplina.removerItem(id);
    if (acao === "concluir" && item instanceof AtividadePratica) item.marcarComoConcluida();
    if (acao === "fixar" && item instanceof Lembrete) item.alternarFixacao();
    if (acao === "checklist" && item instanceof AtividadePratica) item.alternarItemChecklist(indice);
    if (acao === "etapa" && item instanceof TrabalhoEmGrupo) {
      const etapa = item.getEtapas()[indice];
      if (etapa) item.marcarEtapaComoEntregue(etapa.titulo);
    }
    this.armazenamento.salvar(this.estudante);
  }

  consultarPainel() {
    return {
      prazos: this.estudante.proximosPrazosDaSemana(),
      atrasos: this.estudante.atividadesEmAtraso(),
      fixados: this.estudante.muralFixados(),
      semana: this.estudante.concluidasNaSemana(),
      mes: this.estudante.concluidasNoMes(),
      pendentes: this.estudante.pendentesPorDisciplina(),
    };
  }

  private separarLinhas(texto: string): string[] {
    return texto.split("\n").map((linha) => linha.trim()).filter(Boolean);
  }
}
