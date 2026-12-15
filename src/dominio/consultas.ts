import type { ItemAcademico } from "./ItemAcademico";

export function filtrarPendentes(
  itens: readonly ItemAcademico[],
): ItemAcademico[] {
  return itens.filter(
    (item) => item.estaPendente() && item.getDataLimite() !== undefined,
  );
}

export function filtrarConcluidas(
  itens: readonly ItemAcademico[],
): ItemAcademico[] {
  return itens.filter((item) => item.getDataConclusao() !== undefined);
}

export function filtrarFixados(
  itens: readonly ItemAcademico[],
): ItemAcademico[] {
  return itens.filter((item) => item.estaFixado() && !item.estaArquivado());
}

export function ordenarFixadosNoTopo(itens: readonly ItemAcademico[]): ItemAcademico[] {
  const fixados: ItemAcademico[] = [];
  const demais: ItemAcademico[] = [];

  for (const item of itens) {
    if (item.estaFixado() && !item.estaArquivado()) {
      fixados.push(item);
    } else {
      demais.push(item);
    }
  }

  return fixados.concat(demais);
}

export function ordenarPorPrazo(
  itens: readonly ItemAcademico[],
): ItemAcademico[] {
  return itens.slice().sort((a, b) => {
    const prazoA = a.getDataLimite()?.getTime() ?? Number.MAX_SAFE_INTEGER;
    const prazoB = b.getDataLimite()?.getTime() ?? Number.MAX_SAFE_INTEGER;
    return prazoA - prazoB;
  });
}

export function ordenarPorDataCadastro(
  itens: readonly ItemAcademico[],
): ItemAcademico[] {
  return itens.slice().sort((a, b) => {
    return a.getDataCriacao().getTime() - b.getDataCriacao().getTime();
  });
}

export function ordenarPorOrigem(
  itens: readonly ItemAcademico[],
): ItemAcademico[] {
  const ordem = { PROFESSOR: 0, AUTOESTUDO: 1 };

  return itens.slice().sort((a, b) => {
    const origemA = a.getOrigem();
    const origemB = b.getOrigem();
    const ordemA = origemA === undefined ? 2 : ordem[origemA];
    const ordemB = origemB === undefined ? 2 : ordem[origemB];
    return ordemA - ordemB;
  });
}

function normalizarTexto(texto: string): string {
  return texto.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

export function buscarTextual(
  itens: readonly ItemAcademico[],
  termo: string,
): ItemAcademico[] {
  const busca = normalizarTexto(termo.trim());

  return itens.filter((item) => {
    return (
      normalizarTexto(item.getTitulo()).includes(busca) ||
      normalizarTexto(item.getDescricao()).includes(busca)
    );
  });
}
