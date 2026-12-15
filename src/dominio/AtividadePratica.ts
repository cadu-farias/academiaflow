/**
 * Atividade individual proposta pelo professor ou criada para autoestudo.
 * A conclusão é registrada quando o aluno marca a atividade como feita.
 */
import { AtividadeComPrazo } from "./AtividadeComPrazo";
import type { Origem } from "./domain.model";

export class AtividadePratica extends AtividadeComPrazo {
  constructor(
    dataLimite: Date,
    origem: Origem,
    titulo: string,
    workspaceId: string,
    descricao: string,
    private linkEntrega?: string | undefined,
  ) {
    super(titulo, descricao, workspaceId);
    this.dataLimite = dataLimite;
    this.concluida = false;
    this.origem = origem;
    this.linkEntrega = linkEntrega;
    this.dataConclusao = undefined;
  }
  getDataLimite(): Date {
    return this.dataLimite;
  }
  getDataConclusao(): Date | undefined {
    return this.dataConclusao;
  }
  getOrigem(): Origem | undefined {
    return this.origem;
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
  marcarComoConcluida(): void {
    this.registrarConclusao();
  }
}
