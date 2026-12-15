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
import { Lembrete } from "./Lembrete";
import { TrabalhoEmGrupo } from './TrabalhoEmGrupo';
import dadosIniciais from '../../dados-iniciais.json';

console.log("AcademiaFlow — domínio inicializado (Parcel).");

// --- Demo: Lembrete (Felipe) ---
const amanha = new Date(Date.now() + 24 * 60 * 60 * 1000);
const fixado = new Lembrete("Prova de POO", "Prova valendo 10 pontos", "poo", "PROVA", true, amanha);
const semAviso = new Lembrete("Material extra", "Slides da aula 5", "poo", "MATERIAL");
const arquivado = new Lembrete("Recado antigo", "Aviso do professor", "poo", "RECADO", false, amanha);
arquivado.arquivar();

console.log(fixado.obterExibicaoFormatada());
console.log("Pendente (fixado, aviso futuro):", fixado.estaPendente()); // true
console.log("Pendente (sem aviso):", semAviso.estaPendente()); // false
console.log("Pendente (arquivado):", arquivado.estaPendente()); // false
semAviso.alternarFixacao();
console.log("Fixado após alternar:", semAviso.estaFixado()); // true

// --- Demo: TrabalhoEmGrupo (Igor) ---
let trabalho = new TrabalhoEmGrupo(
  amanha,
  'PROFESSOR',
  'Seminário de POO',
  'poo',
  'Preparar uma apresentação sobre encapsulamento.',
  ['Felipe'],
  'Apresentação',
  [
    { titulo: 'Preparar os slides', responsavel: 'Felipe', entregue: false },
    { titulo: 'Ensaiar a apresentação', responsavel: 'Igor', entregue: false },
  ],
);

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

const itensPoo = [atividadePoo, atividadeConcluida, fixado];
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

console.log(trabalho.obterExibicaoFormatada());
console.log('Trabalho pendente:', trabalho.estaPendente()); // true
trabalho.marcarEtapaComoEntregue('Preparar os slides');
console.log('Progresso após a primeira etapa:', trabalho.progressoPercentual()); // 50
console.log('Trabalho pendente:', trabalho.estaPendente()); // true
trabalho.marcarEtapaComoEntregue('Ensaiar a apresentação');
console.log('Progresso após a última etapa:', trabalho.progressoPercentual()); // 100
console.log('Trabalho pendente:', trabalho.estaPendente()); // false
console.log('Data de conclusão:', trabalho.getDataConclusao());

// --- Cenário de dados iniciais (Igor) ---
console.log('Dados iniciais de', dadosIniciais.estudante.nome);
for (let disciplina of dadosIniciais.estudante.workspaces) {
  console.log(`${disciplina.codigo} — ${disciplina.nome} (${disciplina.itens.length} itens)`);
  console.table(disciplina.itens, [
    'titulo',
    'tipo',
    'dataLimite',
    'dataAviso',
    'dataConclusao',
    'fixado',
  ]);
}
