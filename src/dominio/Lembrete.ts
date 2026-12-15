/**
 * Lembrete — subclasse de ItemAcademico para avisos acadêmicos (provas, recados, materiais).
 * Não é uma entrega: por padrão não fica pendente (RN-06), salvo aviso futuro e não arquivado.
 * Pode ser fixado (RN-07) para aparecer no topo do workspace e no mural do dashboard.
 */
import { ItemAcademico } from "./ItemAcademico";
import type { VisitanteItem } from "./domain.model";

export class Lembrete extends ItemAcademico {
  private fixado: boolean;
  private arquivado: boolean;
  private dataAviso: Date | undefined;

  constructor(
    titulo: string,
    descricao: string,
    workspaceId: string,
    private etiqueta: string,
    fixado: boolean = false,
    dataAviso?: Date,
  ) {
    super(titulo, descricao, workspaceId);
    if (etiqueta.trim().length === 0) {
      throw new Error("Etiqueta inválida");
    }
    this.fixado = fixado;
    this.arquivado = false;
    this.dataAviso = dataAviso ? new Date(dataAviso.getTime()) : undefined;
  }

  getDataAviso(): Date | undefined {
    return this.dataAviso ? new Date(this.dataAviso.getTime()) : undefined;
  }

  aceitar<T>(visitante: VisitanteItem<T>): T {
    return visitante.visitarLembrete(this);
  }

  getEtiqueta(): string {
    return this.etiqueta;
  }

  estaFixado(): boolean {
    return this.fixado;
  }

  estaArquivado(): boolean {
    return this.arquivado;
  }

  alternarFixacao(): void {
    this.fixado = !this.fixado;
  }

  arquivar(): void {
    this.arquivado = true;
  }

  obterCategoria(): string {
    return "Lembrete";
  }

  /** RN-06: só é pendente com dataAviso futura e não arquivado. */
  estaPendente(): boolean {
    return (
      !this.arquivado &&
      this.dataAviso !== undefined &&
      this.dataAviso.getTime() > Date.now()
    );
  }

  obterExibicaoFormatada(): string {
    const aviso =
      this.dataAviso?.toLocaleDateString("pt-BR") ?? "Sem data de aviso";
    return [
      `Título: ${this.getTitulo()}`,
      `Descrição: ${this.getDescricao()}`,
      `Data de criação: ${this.getDataCriacao().toLocaleDateString("pt-BR")}`,
      `Workspace Id: ${this.getWorkspaceId()}`,
      `Etiqueta: ${this.etiqueta}`,
      `Data de aviso: ${aviso}`,
      `Fixado: ${this.fixado ? "SIM" : "NÃO"}`,
      `Arquivado: ${this.arquivado ? "SIM" : "NÃO"}`,
      `Categoria: ${this.obterCategoria()}`,
      `Pendente: ${this.estaPendente() ? "SIM" : "NÃO"}`,
    ].join("\n");
  }
}
