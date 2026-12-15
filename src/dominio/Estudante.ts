import type { ItemAcademico } from "./ItemAcademico";
import { filtrarFixados, filtrarPendentes, ordenarPorPrazo } from "./consultas";

interface WorkspaceDoEstudante {
  getCodigo(): string;
  listarItens(): readonly ItemAcademico[];
}

export class Estudante {
  private workspaces: WorkspaceDoEstudante[] = [];

  constructor(private nome: string) {}

  getNome(): string {
    return this.nome;
  }

  adicionarWorkspace(workspace: WorkspaceDoEstudante): void {
    const codigo = workspace.getCodigo();

    if (this.workspaces.some((item) => item.getCodigo() === codigo)) {
      throw new Error("Workspace já cadastrado");
    }

    this.workspaces.push(workspace);
  }

  listarWorkspaces(): readonly WorkspaceDoEstudante[] {
    return this.workspaces.slice();
  }

  proximosPrazosDaSemana(): ItemAcademico[] {
    const agora = new Date();
    const fim = new Date(agora);
    fim.setDate(fim.getDate() + 7);

    const proximosPrazos = filtrarPendentes(this.listarItens()).filter(
      (item) => {
        const prazo = item.getDataLimite();
        return prazo !== undefined && prazo >= agora && prazo <= fim;
      },
    );

    return ordenarPorPrazo(proximosPrazos);
  }

  atividadesEmAtraso(): ItemAcademico[] {
    return ordenarPorPrazo(
      this.listarItens().filter((item) => item.verificarSeAtrasada()),
    );
  }

  muralFixados(): ItemAcademico[] {
    return filtrarFixados(this.listarItens());
  }

  concluidasNaSemana(): number {
    const agora = new Date();
    const inicio = new Date(agora);
    const diasDesdeSegunda = (inicio.getDay() + 6) % 7;

    inicio.setDate(inicio.getDate() - diasDesdeSegunda);
    inicio.setHours(0, 0, 0, 0);

    return this.contarConcluidas(inicio, agora);
  }

  concluidasNoMes(): number {
    const agora = new Date();
    const inicio = new Date(agora.getFullYear(), agora.getMonth(), 1);

    return this.contarConcluidas(inicio, agora);
  }

  pendentesPorDisciplina(): Map<string, number> {
    const pendentes = new Map<string, number>();

    for (const workspace of this.workspaces) {
      const total = filtrarPendentes(workspace.listarItens()).length;
      pendentes.set(workspace.getCodigo(), total);
    }

    return pendentes;
  }

  private listarItens(): ItemAcademico[] {
    return this.workspaces.flatMap((workspace) => workspace.listarItens());
  }

  private contarConcluidas(inicio: Date, fim: Date): number {
    return this.listarItens().filter((item) => {
      const conclusao = item.getDataConclusao();
      return conclusao !== undefined && conclusao >= inicio && conclusao <= fim;
    }).length;
  }
}
