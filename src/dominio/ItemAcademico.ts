import type { Origem, VisitanteItem } from "./domain.model";

export abstract class ItemAcademico {
  private static proximoId = 1;
  private id: string;
  private dataCriacao: Date;

  constructor(
    private titulo: string,
    private descricao: string,
    private workspaceId: string,
  ) {
    if (!this.validarTitulo(titulo)) {
      throw new Error("Titulo inválido");
    }
    if (!this.validarDescricao(descricao)) {
      throw new Error("Descrição inválida");
    }

    this.id = `i-${Date.now()}-${ItemAcademico.proximoId}`;
    ItemAcademico.proximoId += 1;
    this.titulo = titulo;
    this.descricao = descricao;
    this.workspaceId = workspaceId;
    this.dataCriacao = new Date();
  }

  validarTitulo(titulo: string): boolean {
    return titulo.trim().length > 3 ? true : false;
  }

  validarDescricao(descricao: string): boolean {
    return descricao.trim().length > 3 ? true : false;
  }

  getId(): string {
    return this.id;
  }

  getTitulo(): string {
    return this.titulo;
  }

  getDescricao(): string {
    return this.descricao;
  }
  getDataCriacao(): Date {
    return new Date(this.dataCriacao.getTime());
  }

  resumo(): string {
    return this.titulo + " — " + this.descricao;
  }

  restaurarDataCriacao(dataCriacao: Date): void {
    if (!Number.isFinite(dataCriacao.getTime())) {
      throw new Error("Data de criação inválida");
    }

    this.dataCriacao = new Date(dataCriacao.getTime());
  }

  getWorkspaceId(): string {
    return this.workspaceId;
  }
  getDataLimite(): Date | undefined {
    return undefined;
  }

  getDataConclusao(): Date | undefined {
    return undefined;
  }

  getOrigem(): Origem | undefined {
    return undefined;
  }

  verificarSeAtrasada(): boolean {
    return false;
  }

  estaFixado(): boolean {
    return false;
  }

  estaArquivado(): boolean {
    return false;
  }
  abstract obterCategoria(): string;
  abstract estaPendente(): boolean;
  abstract obterExibicaoFormatada(): string;
  abstract aceitar<T>(visitante: VisitanteItem<T>): T;
}
