import { filtrarConcluidas, filtrarPendentes } from "./consultas";
import type { ItemAcademico } from "./ItemAcademico";

export class Workspace {
  private itens: ItemAcademico[] = [];

  constructor(
    private codigo: string,
    private nome: string,
    private professor: string,
    private salaOuLink?: string,
    private horario?: string,
  ) {
    if (codigo.trim().length === 0) {
      throw new Error("Código inválido");
    }
    if (nome.trim().length === 0) {
      throw new Error("Nome inválido");
    }
  }

  getCodigo(): string {
    return this.codigo;
  }

  getNome(): string {
    return this.nome;
  }

  getProfessor(): string {
    return this.professor;
  }

  getSalaOuLink(): string | undefined {
    return this.salaOuLink;
  }

  getHorario(): string | undefined {
    return this.horario;
  }

  adicionarItem(item: ItemAcademico): void {
    if (item.getWorkspaceId() !== this.codigo) {
      throw new Error("Item pertence a outro workspace");
    }
    if (this.buscarItem(item.getId()) !== undefined) {
      throw new Error("Item já cadastrado");
    }

    this.itens.push(item);
  }

  buscarItem(id: string): ItemAcademico | undefined {
    return this.itens.find((item) => item.getId() === id);
  }

  removerItem(id: string): boolean {
    const indice = this.itens.findIndex((item) => item.getId() === id);
    if (indice === -1) {
      return false;
    }

    this.itens.splice(indice, 1);
    return true;
  }

  listarItens(fixadosNoTopo = true): readonly ItemAcademico[] {
    return fixadosNoTopo ? this.listarFixadosNoTopo() : this.itens.slice();
  }

  listarPendentes(): readonly ItemAcademico[] {
    return filtrarPendentes(this.itens);
  }

  listarConcluidos(): readonly ItemAcademico[] {
    return filtrarConcluidas(this.itens);
  }

  listarEmAtraso(): readonly ItemAcademico[] {
    return this.itens.filter((item) => item.verificarSeAtrasada());
  }

  totalAtividades(): number {
    return this.itens.filter((item) => item.getDataLimite() !== undefined).length;
  }

  taxaConclusao(): number {
    const total = this.totalAtividades();
    if (total === 0) {
      return 0;
    }

    return (this.listarConcluidos().length / total) * 100;
  }

  listarFixadosNoTopo(): readonly ItemAcademico[] {
    const fixados: ItemAcademico[] = [];
    const demais: ItemAcademico[] = [];

    for (const item of this.itens) {
      if (item.estaFixado() && !item.estaArquivado()) {
        fixados.push(item);
      } else {
        demais.push(item);
      }
    }

    return fixados.concat(demais);
  }
}
