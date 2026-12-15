import type { ItemAcademico } from "../dominio/ItemAcademico";
import type { OrganizadorAcademico } from "../funcoes/OrganizadorAcademico";

function elemento<T extends HTMLElement>(id: string): T {
  const resultado = document.getElementById(id);
  if (!resultado) throw new Error("Elemento ausente: " + id);
  return resultado as T;
}

function criar<K extends keyof HTMLElementTagNameMap>(tag: K, classe = "", texto = "") {
  const no = document.createElement(tag);
  no.className = classe;
  no.textContent = texto;
  return no;
}

function botao(texto: string, classe: string, acao: () => void): HTMLButtonElement {
  const controle = criar("button", "btn " + classe, texto);
  controle.type = "button";
  controle.addEventListener("click", acao);
  return controle;
}

function textoCampo(dados: FormData, nome: string): string {
  return String(dados.get(nome) ?? "").trim();
}

export class VisaoAcademica {
  private codigo = "";
  private busca = elemento<HTMLInputElement>("busca");
  private filtro = elemento<HTMLSelectElement>("filtro");
  private ordem = elemento<HTMLSelectElement>("ordem");
  private tipo = elemento<HTMLSelectElement>("tipo");
  private colegas = elemento<HTMLTextAreaElement>("colegas");
  private etapas = elemento("etapas");
  private formularioDisciplina = elemento<HTMLFormElement>("form-disciplina");
  private formularioItem = elemento<HTMLFormElement>("form-item");
  private dialogoDisciplina = elemento<HTMLDialogElement>("dialogo-disciplina");
  private dialogoItem = elemento<HTMLDialogElement>("dialogo-item");
  private dialogoDetalhe = elemento<HTMLDialogElement>("dialogo-detalhe");

  constructor(private funcoes: OrganizadorAcademico) {}

  iniciar(): void {
    elemento("nova-disciplina").addEventListener("click", () => {
      this.abrirFormulario(this.dialogoDisciplina, this.formularioDisciplina);
    });
    elemento("novo-item").addEventListener("click", () => {
      this.etapas.replaceChildren();
      this.abrirFormulario(this.dialogoItem, this.formularioItem);
      this.adicionarEtapa();
      this.atualizarCampos();
    });
    elemento("remover-disciplina").addEventListener("click", () => {
      const nome = this.funcoes.buscarDisciplina(this.codigo).getNome();
      if (window.confirm("Remover a disciplina " + nome + " e todos os seus itens?")) {
        this.funcoes.removerDisciplina(this.codigo);
        this.selecionarDisciplina("");
        this.mostrarMensagem("Disciplina removida.");
      }
    });

    this.formularioDisciplina.addEventListener("submit", (evento) => this.cadastrarDisciplina(evento));
    this.formularioItem.addEventListener("submit", (evento) => this.cadastrarItem(evento));
    this.tipo.addEventListener("change", () => this.atualizarCampos());
    this.colegas.addEventListener("input", () => this.atualizarResponsaveis());
    elemento("adicionar-etapa").addEventListener("click", () => this.adicionarEtapa(true));
    this.busca.addEventListener("input", () => this.renderizarItens());
    this.filtro.addEventListener("change", () => this.renderizarItens());
    this.ordem.addEventListener("change", () => this.renderizarItens());

    document.querySelectorAll<HTMLButtonElement>("[data-fechar]").forEach((controle) => {
      controle.addEventListener("click", () => controle.closest("dialog")?.close());
    });
    this.renderizar();
  }

  private abrirFormulario(dialogo: HTMLDialogElement, formulario: HTMLFormElement): void {
    formulario.reset();
    const mensagem = formulario.querySelector<HTMLElement>("[role=alert]");
    if (mensagem) mensagem.hidden = true;
    dialogo.showModal();
  }

  private atualizarCampos(): void {
    const tipo = this.tipo.value;
    this.alternarCampos("campos-pratica", tipo === "pratica");
    this.alternarCampos("campos-grupo", tipo === "grupo");
    this.alternarCampos("campos-lembrete", tipo === "lembrete");
    this.alternarCampos("campos-origem", tipo !== "lembrete");
    elemento("rotulo-prazo").textContent = tipo === "lembrete" ? "Data do aviso" : "Data limite";
    elemento<HTMLInputElement>("prazo").required = tipo !== "lembrete";
  }

  private alternarCampos(id: string, exibir: boolean): void {
    const campos = elemento<HTMLFieldSetElement>(id);
    campos.hidden = !exibir;
    campos.disabled = !exibir;
  }

  private adicionarEtapa(focar = false): void {
    const etapa = criar("div", "border rounded p-2 mb-2");
    const campos = criar("div", "row g-2");
    const titulo = criar("input", "form-control");
    titulo.name = "tituloEtapa";
    titulo.required = true;
    const responsavel = criar("select", "form-select");
    responsavel.name = "responsavelEtapa";
    responsavel.required = true;
    const rotuloTitulo = criar("label", "col-sm-6", "Título da etapa");
    const rotuloResponsavel = criar("label", "col-sm-6", "Responsável");
    rotuloTitulo.append(titulo);
    rotuloResponsavel.append(responsavel);
    campos.append(rotuloTitulo, rotuloResponsavel);
    etapa.append(campos, botao("Remover etapa", "btn-sm btn-outline-secondary mt-2", () => {
      etapa.remove();
    }));
    this.etapas.append(etapa);
    this.atualizarResponsaveis();
    if (focar) titulo.focus();
  }

  private atualizarResponsaveis(): void {
    const nomes = this.funcoes.listarResponsaveis(this.colegas.value);
    this.etapas.querySelectorAll<HTMLSelectElement>("select").forEach((campo) => {
      const selecionado = campo.value;
      campo.replaceChildren(new Option("Selecione", ""));
      for (const nome of nomes) campo.add(new Option(nome, nome));
      campo.value = nomes.includes(selecionado) ? selecionado : "";
    });
  }

  private cadastrarDisciplina(evento: Event): void {
    evento.preventDefault();
    const dados = new FormData(this.formularioDisciplina);
    const codigo = textoCampo(dados, "codigo");
    try {
      this.funcoes.cadastrarDisciplina(codigo, textoCampo(dados, "nome"), textoCampo(dados, "professor"),
        textoCampo(dados, "sala"), textoCampo(dados, "horario"));
      this.dialogoDisciplina.close();
      this.selecionarDisciplina(codigo);
      this.mostrarMensagem("Disciplina cadastrada.");
    } catch (erro) {
      this.mostrarErro(this.formularioDisciplina, erro);
    }
  }

  private cadastrarItem(evento: Event): void {
    evento.preventDefault();
    const dados = new FormData(this.formularioItem);
    const responsaveis = dados.getAll("responsavelEtapa");
    const etapas = dados.getAll("tituloEtapa").map((titulo, indice) => ({
      titulo: String(titulo),
      responsavel: String(responsaveis[indice] ?? ""),
    }));
    try {
      this.funcoes.cadastrarItem(this.codigo, {
        tipo: textoCampo(dados, "tipo"),
        titulo: textoCampo(dados, "titulo"),
        descricao: textoCampo(dados, "descricao"),
        prazo: textoCampo(dados, "prazo"),
        origem: textoCampo(dados, "origem"),
        link: textoCampo(dados, "link"),
        checklist: textoCampo(dados, "checklist"),
        etiqueta: textoCampo(dados, "etiqueta"),
        fixado: dados.has("fixado"),
        colegas: textoCampo(dados, "colegas"),
        papel: textoCampo(dados, "papel"),
        etapas,
      });
      this.dialogoItem.close();
      this.selecionarDisciplina(this.codigo);
      this.mostrarMensagem("Item cadastrado.");
    } catch (erro) {
      this.mostrarErro(this.formularioItem, erro);
    }
  }

  private mostrarErro(formulario: HTMLFormElement, erro: unknown): void {
    const mensagem = formulario.querySelector<HTMLElement>("[role=alert]");
    if (mensagem) {
      mensagem.textContent = erro instanceof Error ? erro.message : "Não foi possível salvar.";
      mensagem.hidden = false;
    }
  }

  private mostrarMensagem(texto: string): void {
    elemento("mensagem").replaceChildren(criar("div", "alert alert-success py-2", texto));
  }

  private selecionarDisciplina(codigo: string): void {
    this.codigo = codigo;
    this.busca.value = "";
    this.filtro.value = "";
    this.ordem.value = "";
    elemento("mensagem").replaceChildren();
    this.renderizar();
  }

  private renderizar(): void {
    this.renderizarAvisoArmazenamento();
    const menu = elemento("disciplinas");
    menu.replaceChildren();
    const disciplinas = this.funcoes.listarDisciplinas();
    this.adicionarOpcao(menu, "", "Visão geral");
    for (const disciplina of disciplinas) {
      this.adicionarOpcao(menu, disciplina.getCodigo(), disciplina.getNome());
    }

    elemento("painel").hidden = this.codigo !== "";
    elemento("disciplina").hidden = this.codigo === "";
    elemento("consulta-itens").classList.toggle("mt-3", !this.codigo);
    elemento("titulo-consulta").textContent = this.codigo ? "Itens da disciplina" : "Itens de todas as disciplinas";
    elemento("coluna-disciplina").hidden = this.codigo !== "";
    if (!this.codigo) {
      this.renderizarPainel();
      this.renderizarItens();
      return;
    }
    const disciplina = this.funcoes.buscarDisciplina(this.codigo);
    elemento("nome-disciplina").textContent = disciplina.getNome();
    const dados = [disciplina.getCodigo(), disciplina.getProfessor(), disciplina.getSalaOuLink(), disciplina.getHorario()];
    elemento("dados-disciplina").textContent = dados.filter(Boolean).join(" · ");
    this.renderizarItens();
  }

  private adicionarOpcao(menu: HTMLElement, codigo: string, titulo: string): void {
    const opcao = criar("button", "list-group-item list-group-item-action", titulo);
    opcao.type = "button";
    if (codigo === this.codigo) {
      opcao.classList.add("active");
      opcao.setAttribute("aria-current", "page");
    }
    opcao.addEventListener("click", () => this.selecionarDisciplina(codigo));
    menu.append(opcao);
  }

  private renderizarPainel(): void {
    const painel = this.funcoes.consultarPainel();
    const indicadores = elemento("indicadores");
    indicadores.replaceChildren();
    this.adicionarIndicador(indicadores, "Concluídas na semana", painel.semana, "week");
    this.adicionarIndicador(indicadores, "Concluídas no mês", painel.mes, "month");
    this.adicionarIndicador(indicadores, "Em atraso", painel.atrasos.length, "late");
    const listas = elemento("listas-painel");
    listas.replaceChildren();
    this.adicionarLista(listas, "Próximos prazos (7 dias)", painel.prazos);
    this.adicionarLista(listas, "Atividades em atraso", painel.atrasos);
    this.adicionarLista(listas, "Lembretes fixados", painel.fixados);
    const pendentes = this.criarBloco(listas, "Pendentes por disciplina");
    for (const disciplina of this.funcoes.listarDisciplinas()) {
      const quantidade = painel.pendentes.get(disciplina.getCodigo()) ?? 0;
      pendentes.append(criar("li", "list-group-item", disciplina.getNome() + " · " + quantidade));
    }
    if (!pendentes.children.length) pendentes.append(criar("li", "list-group-item text-body-secondary", "Nenhuma disciplina cadastrada."));
  }

  private adicionarIndicador(destino: HTMLElement, rotulo: string, quantidade: number, variante: string): void {
    const coluna = criar("div", "col-sm-4");
    const cartao = criar("div", "card h-100 metric-card metric-" + variante);
    const corpo = criar("div", "card-body");
    corpo.append(criar("p", "metric-label mb-2", rotulo), criar("p", "metric-value mb-0", String(quantidade)));
    cartao.append(corpo);
    coluna.append(cartao);
    destino.append(coluna);
  }

  private criarBloco(destino: HTMLElement, titulo: string): HTMLUListElement {
    const coluna = criar("div", "col-md-6");
    const cartao = criar("section", "card h-100 overview-card");
    const lista = criar("ul", "list-group list-group-flush");
    cartao.append(criar("h2", "card-header h6 mb-0", titulo), lista);
    coluna.append(cartao);
    destino.append(coluna);
    return lista;
  }

  private adicionarLista(destino: HTMLElement, titulo: string, itens: readonly ItemAcademico[]): void {
    const lista = this.criarBloco(destino, titulo);
    for (const item of itens) {
      const linha = criar("li", "list-group-item overview-list-item");
      const disciplina = this.funcoes.buscarDisciplina(item.getWorkspaceId());
      const data = item.getDataLimite();
      linha.append(
        botao(item.getTitulo(), "btn-link text-start p-0", () => {
          this.selecionarDisciplina(item.getWorkspaceId());
          this.abrirDetalhe(item);
        }),
        criar("div", "small text-body-secondary", disciplina.getCodigo() + (data ? " · " + this.formatarData(data) : "")),
      );
      lista.append(linha);
    }
    if (!itens.length) lista.append(criar("li", "list-group-item text-body-secondary", "Nenhum item."));
  }

  private renderizarItens(): void {
    if (this.codigo) {
      const disciplina = this.funcoes.buscarDisciplina(this.codigo);
      const taxa = disciplina.taxaConclusao().toLocaleString("pt-BR", { maximumFractionDigits: 1 });
      elemento("metricas-disciplina").textContent = "Total de atividades: " + disciplina.totalAtividades() + " · Conclusão: " + taxa + "%";
    }
    const tabela = elemento("itens");
    const itens = this.funcoes.listarItens(this.codigo, this.busca.value, this.filtro.value, this.ordem.value);
    tabela.replaceChildren();
    for (const item of itens) {
      const linha = criar("tr");
      const detalhes = this.funcoes.detalharItem(item);
      const data = detalhes.tipo === "lembrete" ? detalhes.aviso : item.getDataLimite();
      const acoes = criar("td");
      acoes.append(botao("Ver detalhes", "btn-sm btn-outline-secondary", () => this.abrirDetalhe(item)));
      linha.append(criar("td", "fw-medium", item.getTitulo()));
      if (!this.codigo) {
        const disciplina = this.funcoes.buscarDisciplina(item.getWorkspaceId());
        linha.append(criar("td", "text-nowrap", disciplina.getCodigo()));
      }
      linha.append(
        criar("td", "", item.obterCategoria()),
        criar("td", "text-nowrap", this.formatarData(data)),
        this.criarSituacao(item),
        acoes,
      );
      tabela.append(linha);
    }
    if (!itens.length) {
      const linha = criar("tr");
      const celula = criar("td", "text-body-secondary", "Nenhum item encontrado.");
      celula.colSpan = this.codigo ? 5 : 6;
      linha.append(celula);
      tabela.append(linha);
    }
  }

  private situacao(item: ItemAcademico): string {
    if (item.getDataConclusao()) return "Concluído";
    if (item.verificarSeAtrasada()) return "Em atraso";
    if (item.estaArquivado()) return "Arquivado";
    if (item.estaFixado()) return "Fixado";
    if (item.estaPendente()) return "Pendente";
    return "—";
  }

  private criarSituacao(item: ItemAcademico): HTMLElement {
    const situacao = this.situacao(item);
    const classe = situacao === "Concluído" ? "status-concluido"
      : situacao === "Em atraso" ? "status-atraso"
      : situacao === "Arquivado" ? "status-arquivado"
      : situacao === "Fixado" ? "status-fixado"
      : situacao === "Pendente" ? "status-pendente" : "";
    const celula = criar("td");
    celula.append(criar("span", "status-badge " + classe, situacao));
    return celula;
  }

  private formatarData(data?: Date): string {
    return data ? data.toLocaleDateString("pt-BR") : "—";
  }

  private abrirDetalhe(item: ItemAcademico): void {
    const detalhe = elemento("detalhe");
    elemento("titulo-detalhe").textContent = item.getTitulo();
    detalhe.replaceChildren();
    const dados = this.funcoes.detalharItem(item);
    detalhe.append(criar("p", "text-body-secondary mb-2", item.obterCategoria() + " · " + this.situacao(item)));
    detalhe.append(criar("p", "", item.getDescricao()));

    const data = dados.tipo === "lembrete" ? dados.aviso : item.getDataLimite();
    if (data) detalhe.append(criar("p", "small", (dados.tipo === "lembrete" ? "Aviso · " : "Prazo · ") + this.formatarData(data)));
    if (dados.tipo === "lembrete") detalhe.append(criar("p", "small", "Etiqueta · " + dados.etiqueta));
    if (dados.tipo === "grupo") {
      detalhe.append(criar("p", "small", "Equipe · " + dados.colegas.join(", ")));
      detalhe.append(criar("p", "small", "Papel · " + dados.papel + " · " + Math.round(dados.progresso) + "% entregue"));
    }
    if (dados.tipo === "pratica" && dados.link) {
      const link = criar("a", "d-block mb-3", dados.link);
      if (/^https?:\/\//i.test(dados.link)) link.href = dados.link;
      detalhe.append(link);
    }
    const checklist = dados.tipo === "pratica" ? dados.checklist : [];
    for (const [indice, tarefa] of checklist.entries()) {
      const linha = criar("div", "form-check mb-2");
      const campo = criar("input", "form-check-input");
      campo.type = "checkbox";
      campo.id = "checklist-" + indice;
      campo.checked = tarefa.feita;
      campo.addEventListener("change", () => this.alterarItem(item, "checklist", indice));
      const rotulo = criar("label", "form-check-label", tarefa.descricao);
      rotulo.htmlFor = campo.id;
      linha.append(campo, rotulo);
      detalhe.append(linha);
    }
    const etapas = dados.tipo === "grupo" ? dados.etapas : [];
    for (const [indice, etapa] of etapas.entries()) {
      const linha = criar("div", "d-flex flex-wrap align-items-center justify-content-between gap-2 border-bottom py-2");
      linha.append(criar("span", "", etapa.titulo + " · " + etapa.responsavel));
      if (etapa.entregue) {
        linha.append(criar("span", "small text-success", "Entregue"));
      } else {
        linha.append(botao("Marcar entregue", "btn-sm btn-outline-primary", () => this.alterarItem(item, "etapa", indice)));
      }
      detalhe.append(linha);
    }

    const acoes = criar("div", "d-flex flex-wrap gap-2 mt-3");
    if (dados.tipo === "pratica" && item.estaPendente()) {
      acoes.append(botao("Concluir atividade", "btn-primary", () => this.alterarItem(item, "concluir")));
    }
    if (dados.tipo === "lembrete") {
      acoes.append(botao(item.estaFixado() ? "Desafixar" : "Fixar lembrete", "btn-outline-primary", () => this.alterarItem(item, "fixar")));
    }
    acoes.append(botao("Remover item", "btn-outline-danger", () => {
      if (window.confirm("Remover " + item.getTitulo() + "?")) this.alterarItem(item, "remover");
    }));
    detalhe.append(acoes);
    if (!this.dialogoDetalhe.open) this.dialogoDetalhe.showModal();
  }

  private alterarItem(item: ItemAcademico, acao: string, indice = 0): void {
    this.funcoes.alterarItem(item.getWorkspaceId(), item.getId(), acao, indice);
    this.renderizarAvisoArmazenamento();
    if (!this.codigo) this.renderizarPainel();
    this.renderizarItens();
    if (acao === "remover") {
      this.dialogoDetalhe.close();
      this.mostrarMensagem("Item removido.");
    } else {
      this.abrirDetalhe(item);
      if (acao === "checklist") elemento("checklist-" + indice).focus();
    }
  }

  private renderizarAvisoArmazenamento(): void {
    const elementoAviso = elemento("aviso-armazenamento");
    const aviso = this.funcoes.getAvisoArmazenamento();
    elementoAviso.textContent = aviso;
    elementoAviso.hidden = aviso === "";
  }
}
