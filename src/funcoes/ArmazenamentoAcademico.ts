import { carregarDadosIniciais, exportarDadosAcademicos } from "./dadosIniciais";
import type { DadosAcademicos } from "./dadosIniciais";
import type { Estudante } from "../dominio/Estudante";
import type { Workspace } from "../dominio/Workspace";

const chave = "academiaflow:dados:v1";

export class ArmazenamentoAcademico {
  private aviso = "";

  constructor(private acessar: () => Storage) {}

  carregar(): Estudante<Workspace> {
    try {
      const salvo = this.acessar().getItem(chave);
      if (salvo !== null) {
        const dados = JSON.parse(salvo) as DadosAcademicos;
        if (typeof dados.nome !== "string" || !Array.isArray(dados.workspaces)) {
          throw new Error("Formato de armazenamento inválido.");
        }
        return carregarDadosIniciais(dados);
      }
    } catch {
      this.aviso = "Não foi possível abrir os dados salvos. Os dados de exemplo foram carregados.";
    }
    return carregarDadosIniciais();
  }

  salvar(estudante: Estudante<Workspace>): void {
    try {
      const dados = exportarDadosAcademicos(estudante);
      this.acessar().setItem(chave, JSON.stringify(dados));
      this.aviso = "";
    } catch {
      this.aviso = "Não foi possível salvar neste navegador. A alteração ficará disponível enquanto a página estiver aberta.";
    }
  }

  getAviso(): string {
    return this.aviso;
  }
}
