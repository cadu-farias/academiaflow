import { AtividadePratica } from "./AtividadePratica";
import { Estudante } from "./Estudante";
import {
  buscarTextual,
  filtrarConcluidas,
  filtrarFixados,
  filtrarPendentes,
  ordenarPorDataCadastro,
  ordenarPorOrigem,
  ordenarPorPrazo,
} from "./consultas";

/**
 * demo.ts — driver de execução do domínio (npm start → Parcel).
 * Cada classe implementada será demonstrada aqui, sem frameworks.
 * A saída aparece no Console do navegador (F12) enquanto o frontend
 * completo não é feito. As classes de domínio continuam 100% isoladas.
 */
console.log("AcademiaFlow — domínio inicializado (Parcel).");
console.log("Cenário de demonstração: dados-iniciais.json (4 disciplinas).");
console.log(
  "Classes a implementar: ItemAcademico, AtividadePratica, TrabalhoEmGrupo, Lembrete, Workspace, Estudante.",
);
const amanha = new Date();
amanha.setDate(amanha.getDate() + 1);
const ontem = new Date();
ontem.setDate(ontem.getDate() - 1);

const atividadePoo = new AtividadePratica(
  amanha,
  "PROFESSOR",
  "Revisão de classes",
  "poo",
  "Implementar as classes do exercício",
);

const listaBanco = new AtividadePratica(
  ontem,
  "AUTOESTUDO",
  "Lista de consultas",
  "bd",
  "Praticar comandos SQL",
);

const atividadeConcluida = new AtividadePratica(
  amanha,
  "PROFESSOR",
  "Exercício de encapsulamento",
  "poo",
  "Entregar a lista de exercícios da aula",
);

atividadeConcluida.marcarComoConcluida();

const itensPoo = [atividadePoo, atividadeConcluida];
const itensBanco = [listaBanco];

const estudante = new Estudante("Luan");

estudante.adicionarWorkspace({
  getCodigo: () => "poo",
  listarItens: () => itensPoo.slice(),
});

estudante.adicionarWorkspace({
  getCodigo: () => "bd",
  listarItens: () => itensBanco.slice(),
});

console.log(
  "Próximos prazos",
  estudante.proximosPrazosDaSemana().map((item) => item.getTitulo()),
);
console.log(
  "Atividades em atraso",
  estudante.atividadesEmAtraso().map((item) => item.getTitulo()),
);
console.log(
  "Mural",
  estudante.muralFixados().map((item) => item.getTitulo()),
);
console.log("Concluídas na semana", estudante.concluidasNaSemana());
console.log("Concluídas no mês", estudante.concluidasNoMes());
console.log("Pendentes por disciplina", estudante.pendentesPorDisciplina());

const itens = [...itensPoo, ...itensBanco];

console.log(
  "Pendentes",
  filtrarPendentes(itens).map((item) => item.getTitulo()),
);
console.log(
  "Concluídas",
  filtrarConcluidas(itens).map((item) => item.getTitulo()),
);
console.log(
  "Fixados",
  filtrarFixados(itens).map((item) => item.getTitulo()),
);
console.log(
  "Por prazo",
  ordenarPorPrazo(itens).map((item) => item.getTitulo()),
);
console.log(
  "Por cadastro",
  ordenarPorDataCadastro(itens).map((item) => item.getTitulo()),
);
console.log(
  "Por origem",
  ordenarPorOrigem(itens).map((item) => item.getTitulo()),
);
console.log(
  "Busca por revisao",
  buscarTextual(itens, "revisao").map((item) => item.getTitulo()),
);
console.log(
  "Busca por SQL",
  buscarTextual(itens, "SQL").map((item) => item.getTitulo()),
);
