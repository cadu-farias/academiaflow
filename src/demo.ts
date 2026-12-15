import { carregarDadosIniciais } from "./funcoes/dadosIniciais";
import type { ItemAcademico } from "./dominio/ItemAcademico";
import {
  buscarTextual,
  filtrarConcluidas,
  filtrarFixados,
  filtrarPendentes,
  ordenarPorDataCadastro,
  ordenarPorOrigem,
  ordenarPorPrazo,
} from "./dominio/consultas";

function titulos(itens: readonly ItemAcademico[]): string[] {
  return itens.map((item) => item.getTitulo());
}

const estudante = carregarDadosIniciais();
const workspaces = estudante.listarWorkspaces();
const itens = workspaces.flatMap((workspace) => workspace.listarItens());

console.log(estudante.getNome(), workspaces.length, "disciplinas", itens.length, "itens");
console.log("Próximos prazos", titulos(estudante.proximosPrazosDaSemana()));
console.log("Atividades em atraso", titulos(estudante.atividadesEmAtraso()));
console.log("Mural", titulos(estudante.muralFixados()));
console.log("Concluídas na semana", estudante.concluidasNaSemana());
console.log("Concluídas no mês", estudante.concluidasNoMes());
console.log("Pendentes por disciplina", estudante.pendentesPorDisciplina());

console.log("Pendentes", titulos(filtrarPendentes(itens)));
console.log("Concluídas", titulos(filtrarConcluidas(itens)));
console.log("Fixados", titulos(filtrarFixados(itens)));
console.log("Por prazo", titulos(ordenarPorPrazo(itens)));
console.log("Por cadastro", titulos(ordenarPorDataCadastro(itens)));
console.log("Por origem", titulos(ordenarPorOrigem(itens)));
console.log("Busca por revisao", titulos(buscarTextual(itens, "revisao")));
console.log("Busca por SQL", titulos(buscarTextual(itens, "SQL")));
