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

// --- Demo: Lembrete (Felipe) ---
import { Lembrete } from "./Lembrete";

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
