/**
 * Representa um trabalho com etapas divididas entre os membros da equipe.
 * O trabalho é concluído quando todas as etapas são entregues.
 */
import { AtividadeComPrazo } from './AtividadeComPrazo';
import type { EtapaTrabalho, Origem, VisitanteItem } from './domain.model';

export class TrabalhoEmGrupo extends AtividadeComPrazo {
  private readonly colegasDeEquipe: string[];
  private readonly etapas: EtapaTrabalho[];

  constructor(
    dataLimite: Date,
    origem: Origem,
    titulo: string,
    workspaceId: string,
    descricao: string,
    colegasDeEquipe: readonly string[],
    private readonly papelDoAluno: string,
    etapas: readonly EtapaTrabalho[],
    dataConclusao?: Date,
  ) {
    super(dataLimite, origem, titulo, workspaceId, descricao);

    let titulos = new Set(etapas.map((etapa) => etapa.titulo));
    if (titulos.size !== etapas.length) {
      throw new Error('Os títulos das etapas devem ser únicos');
    }

    this.colegasDeEquipe = colegasDeEquipe.slice();
    this.etapas = this.copiarEtapas(etapas);
    this.atualizarConclusao(dataConclusao);
  }

  getColegasDeEquipe(): string[] {
    return this.colegasDeEquipe.slice();
  }

  aceitar<T>(visitante: VisitanteItem<T>): T {
    return visitante.visitarTrabalho(this);
  }

  getPapelDoAluno(): string {
    return this.papelDoAluno;
  }

  getEtapas(): EtapaTrabalho[] {
    return this.copiarEtapas(this.etapas);
  }

  marcarEtapaComoEntregue(tituloEtapa: string): void {
    let etapa = this.etapas.find((item) => item.titulo === tituloEtapa);
    if (etapa === undefined) {
      throw new Error(`Etapa não encontrada: ${tituloEtapa}`);
    }
    if (etapa.entregue) {
      return;
    }

    etapa.entregue = true;
    this.atualizarConclusao();
  }

  progressoPercentual(): number {
    if (this.etapas.length === 0) {
      return 0;
    }
    let etapasEntregues = this.etapas.filter((etapa) => etapa.entregue).length;
    return (etapasEntregues / this.etapas.length) * 100;
  }

  obterCategoria(): string {
    return 'Trabalho em Grupo';
  }

  obterExibicaoFormatada(): string {
    let prazo = this.getDataLimite().toLocaleDateString('pt-BR');
    let progresso = this.progressoPercentual().toLocaleString('pt-BR', {
      maximumFractionDigits: 2,
    });

    return [
      `${this.obterCategoria()} — ${this.getTitulo()}`,
      this.getDescricao(),
      `Prazo: ${prazo}`,
      `Papel do aluno: ${this.papelDoAluno}`,
      `Progresso: ${progresso}%`,
    ].join('\n');
  }

  private copiarEtapas(etapas: readonly EtapaTrabalho[]): EtapaTrabalho[] {
    let copias: EtapaTrabalho[] = [];

    for (let etapa of etapas) {
      copias.push({
        titulo: etapa.titulo,
        responsavel: etapa.responsavel,
        entregue: etapa.entregue,
      });
    }

    return copias;
  }

  private atualizarConclusao(dataConclusao?: Date): void {
    if (this.progressoPercentual() === 100) {
      this.registrarConclusao(dataConclusao);
    }
  }
}
