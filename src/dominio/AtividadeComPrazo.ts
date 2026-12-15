/**
 * Reúne os prazos e o estado de conclusão das atividades individuais e em grupo.
 * Cada subclasse decide quando a atividade pode ser concluída.
 */
import type { Origem } from './domain.model';
import { ItemAcademico } from './ItemAcademico';

export abstract class AtividadeComPrazo extends ItemAcademico {
  private readonly dataLimite: Date;
  private concluida = false;
  private dataConclusao?: Date;

  constructor(
    dataLimite: Date,
    private readonly origem: Origem,
    titulo: string,
    workspaceId: string,
    descricao: string,
  ) {
    super(titulo, descricao, workspaceId);

    if (!Number.isFinite(dataLimite.getTime())) {
      throw new Error('Data limite inválida');
    }
    this.dataLimite = new Date(dataLimite.getTime());
  }

  getDataLimite(): Date {
    return new Date(this.dataLimite.getTime());
  }

  getDataConclusao(): Date | undefined {
    if (this.dataConclusao === undefined) {
      return undefined;
    }
    return new Date(this.dataConclusao.getTime());
  }

  getOrigem(): Origem {
    return this.origem;
  }

  estaPendente(): boolean {
    return !this.concluida;
  }

  verificarSeAtrasada(): boolean {
    return this.estaPendente() && this.dataLimite.getTime() < Date.now();
  }

  calcularDiasRestantes(): number {
    let milissegundosPorDia = 24 * 60 * 60 * 1000;
    let tempoRestante = this.dataLimite.getTime() - Date.now();
    return Math.ceil(tempoRestante / milissegundosPorDia);
  }

  protected registrarConclusao(dataConclusao: Date = new Date()): void {
    if (!Number.isFinite(dataConclusao.getTime())) {
      throw new Error("Data de conclusão inválida");
    }

    this.dataConclusao = new Date(dataConclusao.getTime());
    this.concluida = true;
  }
}
