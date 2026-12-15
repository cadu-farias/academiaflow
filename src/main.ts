import { ArmazenamentoAcademico } from "./funcoes/ArmazenamentoAcademico";
import { OrganizadorAcademico } from "./funcoes/OrganizadorAcademico";
import { VisaoAcademica } from "./visao/VisaoAcademica";

const armazenamento = new ArmazenamentoAcademico(() => window.localStorage);
const estudante = armazenamento.carregar();
const funcoes = new OrganizadorAcademico(estudante, armazenamento);
const interfaceAcademica = new VisaoAcademica(funcoes);

interfaceAcademica.iniciar();
