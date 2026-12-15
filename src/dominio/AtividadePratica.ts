/**
 * Atividade individual proposta pelo professor ou criada para autoestudo.
 * A conclusão é registrada quando o aluno marca a atividade como feita.
 */
import { AtividadeComPrazo } from "./AtividadeComPrazo";
import type { ItemChecklist, Origem, VisitanteItem } from "./domain.model";

export class AtividadePratica extends AtividadeComPrazo {
  private checklist: ItemChecklist[];

  constructor(
    dataLimite: Date,
    origem: Origem,
    titulo: string,
    workspaceId: string,
    descricao: string,
    private linkEntrega?: string | undefined,
    checklist: readonly ItemChecklist[] = [],
  ) {
    super(dataLimite, origem, titulo, workspaceId, descricao);
    this.checklist = checklist.map((item) => ({ descricao: item.descricao, feita: item.feita }));
  }

  getChecklist(): readonly ItemChecklist[] {
    return this.checklist.map((item) => ({ descricao: item.descricao, feita: item.feita }));
  }

  aceitar<T>(visitante: VisitanteItem<T>): T {
    return visitante.visitarAtividade(this);
  }

  alternarItemChecklist(indice: number): void {
    const item = this.checklist[indice];
    if (item) {
      item.feita = !item.feita;
    }
  }

  getLinkEntrega(): string | undefined {
    return this.linkEntrega;
  }
  obterCategoria(): string {
    return "Atividade Prática";
  }
  obterExibicaoFormatada(): string {
    const dataConclusao =
      this.getDataConclusao()?.toLocaleDateString("pt-BR") ??
      "Ainda não concluída";

    const linkEntrega = this.getLinkEntrega() || "Sem link de entrega";

    return `Título: ${this.getTitulo()} \nDescrição: ${this.getDescricao()}\nData de criação: ${this.getDataCriacao().getDate()}/${this.getDataCriacao().getMonth() + 1}/${this.getDataCriacao().getFullYear()}\nWorkspace Id:${this.getWorkspaceId()}\nData limite:${this.getDataLimite()}\nData de conclusão:${dataConclusao}\nOrigem:${this.getOrigem()}\nLink de entrega:${linkEntrega}\nCategoria:${this.obterCategoria()}\nPendente:${this.estaPendente() ? "SIM" : "NÃO"}`;
  }
  marcarComoConcluida(dataConclusao?: Date): void {
    this.registrarConclusao(dataConclusao);
  }
}
