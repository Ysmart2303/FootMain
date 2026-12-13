/* FootMain — tela inicial e gerenciador de carreiras salvas. */
(() => {
  "use strict";

  const CHAVE_SESSAO = "footmain_tela_inicial_vista";
  const CHAVE_NOVA_CARREIRA = "footmain_abrir_nova_carreira";
  const LIMITE_ARQUIVO = 8 * 1024 * 1024;
  const MENSAGENS_IMPORTACAO = {
    "arquivo-invalido":
      "Arquivo inválido. Escolha um .json exportado pelo FootMain.",
    "sem-vagas":
      "Os 3 slots estão ocupados. Apague ou baixe uma carreira antes de importar.",
    "duplicada": "Essa carreira já está salva neste dispositivo.",
    "versao-nova":
      "Este backup foi criado por uma versão mais nova do FootMain.",
    "armazenamento":
      "Sem espaço no armazenamento do navegador. Baixe um backup e libere espaço.",
    "slot-ocupado": "Esse slot já está ocupado.",
    "vazio": "Esse slot está vazio.",
    "slot-invalido": "Slot inválido.",
    "nome-vazio": "Digite um nome para o save.",
  };

  let api = null;
  let tela = null;
  let conteudo = null;
  let painel = null;
  let lista = null;
  let statusPrincipal = null;
  let statusPainel = null;
  let cardContinuar = null;
  let botaoContinuar = null;
  let botaoNova = null;
  let botaoCarreiras = null;
  let botaoVoltar = null;
  let botaoImportar = null;
  let inputImportar = null;
  let painelAberto = false;
  let ultimoFoco = null;
  let sugestao = null;
  let resumosAtuais = [];

  function sessaoLer(chave) {
    try {
      return sessionStorage.getItem(chave);
    } catch {
      return null;
    }
  }

  function sessaoGravar(chave, valor) {
    try {
      sessionStorage.setItem(chave, valor);
    } catch {
      /* armazenamento de sessão indisponível */
    }
  }

  function sessaoRemover(chave) {
    try {
      sessionStorage.removeItem(chave);
    } catch {
      /* armazenamento de sessão indisponível */
    }
  }

  function escapar(valor) {
    return String(valor ?? "").replace(
      /[&<>"']/g,
      (caractere) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[caractere],
    );
  }

  function mostrarStatus(elemento, texto, erro = false) {
    if (!elemento) return;
    elemento.textContent = texto || "";
    elemento.hidden = !texto;
    elemento.classList.toggle("ti-status--erro", !!erro);
  }

  function mensagemErro(motivo) {
    return MENSAGENS_IMPORTACAO[motivo] || "Não foi possível concluir a ação.";
  }

  function obterResumos() {
    if (!api) return [];
    try {
      const resumos = api.listar();
      if (Array.isArray(resumos)) {
        if (resumos.erro === "armazenamento") {
          mostrarStatus(
            statusPrincipal,
            "Sem espaço para salvar a carreira atual. Baixe um backup em Carreiras salvas.",
            true,
          );
        }
        return resumos;
      }
    } catch (erro) {
      console.error("[FootMain] Falha ao listar carreiras:", erro);
    }
    return [];
  }

  function detalhesDoSlot(slot) {
    return [
      slot.clube,
      slot.ano ? `Temporada ${slot.ano}` : "",
      slot.idade ? `${slot.idade} anos` : "",
    ]
      .filter(Boolean)
      .join(" · ");
  }

  function seloDoSlot(slot) {
    if (slot.encerrada) return "ENCERRADA";
    if (slot.ativo) return "ATIVA";
    if (slot.emAndamento) return "EM ANDAMENTO";
    return "ENTRE TEMPORADAS";
  }

  function rotuloAbrir(slot) {
    if (slot.encerrada) return "Ver resumo";
    if (slot.ativo) return "Continuar";
    return "Abrir";
  }

  function renderizarPrincipal() {
    if (!tela) return;
    resumosAtuais = obterResumos();
    const ocupados = resumosAtuais.filter((slot) => slot.ocupado);
    const ativo = ocupados.find((slot) => slot.ativo) || null;
    sugestao = ativo || (ocupados.length === 1 ? ocupados[0] : null);

    if (cardContinuar && botaoContinuar) {
      if (sugestao) {
        cardContinuar.hidden = false;
        const nome =
          sugestao.apelido || sugestao.nome || `Slot ${sugestao.id}`;
        const elementos = {
          "ti-continuar-avatar": (sugestao.nome || "J").trim().charAt(0).toUpperCase() || "J",
          "ti-continuar-selo": seloDoSlot(sugestao),
          "ti-continuar-nome": nome,
          "ti-continuar-meta":
            detalhesDoSlot(sugestao) ||
            (sugestao.temporadas
              ? `${sugestao.temporadas} temporada(s) registrada(s)`
              : "Carreira salva"),
        };
        Object.entries(elementos).forEach(([id, texto]) => {
          const elemento = document.getElementById(id);
          if (elemento) elemento.textContent = texto;
        });
        botaoContinuar.textContent = rotuloAbrir(sugestao);
      } else {
        cardContinuar.hidden = true;
      }
    }

    if (botaoNova && botaoContinuar) {
      const destaqueNova = !sugestao;
      botaoNova.classList.toggle("ti-btn--primary", destaqueNova);
      botaoNova.classList.toggle("ti-btn--soft", !destaqueNova);
      botaoContinuar.classList.toggle("ti-btn--primary", !destaqueNova);
    }

    const contagem = document.getElementById("ti-contagem");
    if (contagem) contagem.textContent = `${ocupados.length}/3`;
  }

  function renderizarPainel() {
    if (!lista) return;
    resumosAtuais = obterResumos();
    const cartoes = resumosAtuais
      .map((slot) => {
        if (!slot.ocupado) {
          return `
            <article class="ti-slot ti-slot--vazio">
              <div class="ti-slot__topo">
                <span class="ti-slot__numero">Slot ${slot.id}</span>
                <span class="ti-slot__selo ti-slot__selo--vazio">LIVRE</span>
              </div>
              <h3>Slot vazio</h3>
              <p class="ti-slot__detalhes">Crie uma nova carreira neste espaço.</p>
              <div class="ti-slot__acoes">
                <button type="button" class="ti-acao ti-acao--primaria" data-acao="novo" data-slot="${slot.id}">Nova carreira aqui</button>
              </div>
            </article>`;
        }
        const titulo = slot.apelido || slot.nome || `Slot ${slot.id}`;
        const subtitulo =
          slot.apelido && slot.nome && slot.apelido !== slot.nome
            ? `${slot.nome} · ${detalhesDoSlot(slot)}`
            : detalhesDoSlot(slot) || "Carreira salva";
        return `
          <article class="ti-slot${slot.ativo ? " is-ativa" : ""}${
            slot.encerrada ? " is-encerrada" : ""
          }">
            <div class="ti-slot__topo">
              <span class="ti-slot__numero">Slot ${slot.id}</span>
              <span class="ti-slot__selo">${escapar(seloDoSlot(slot))}</span>
            </div>
            <h3>${escapar(titulo)}</h3>
            <p class="ti-slot__detalhes">${escapar(subtitulo)}</p>
            <p class="ti-slot__extra">${slot.temporadas} temporada(s)${
              slot.liga ? ` · ${escapar(slot.liga)}` : ""
            }</p>
            <div class="ti-slot__acoes">
              <button type="button" class="ti-acao ti-acao--primaria" data-acao="abrir" data-slot="${slot.id}">${escapar(rotuloAbrir(slot))}</button>
              <button type="button" class="ti-acao" data-acao="renomear" data-slot="${slot.id}">Renomear</button>
              <button type="button" class="ti-acao" data-acao="baixar" data-slot="${slot.id}">Baixar</button>
              <button type="button" class="ti-acao ti-acao--perigo" data-acao="apagar" data-slot="${slot.id}">Apagar</button>
            </div>
          </article>`;
      })
      .join("");
    lista.innerHTML = cartoes;
  }

  function obterSlot(id) {
    return resumosAtuais.find((slot) => slot.id === Number(id)) || null;
  }

  function ativarSlot(id) {
    if (!api) return;
    const resultado = api.ativar(id);
    if (!resultado.ok) {
      mostrarStatus(statusPainel || statusPrincipal, mensagemErro(resultado.motivo), true);
      return;
    }
    if (resultado.jaAtivo) {
      fecharTela();
      return;
    }
    sessaoGravar(CHAVE_SESSAO, "1");
    location.hash = "#inicio";
    location.reload();
  }

  function criarCarreira(slotId) {
    if (!api) return;
    const ativo = resumosAtuais.find((slot) => slot.ativo && slot.ocupado);
    if (ativo && !ativo.encerrada) {
      const nome = ativo.apelido || ativo.nome || "Sua carreira atual";
      const confirmado = window.confirm(
        `Criar uma nova carreira?\n\n"${nome}" continua salva em Carreiras salvas.`,
      );
      if (!confirmado) return;
    }
    const resultado = api.prepararNovaCarreira(slotId);
    if (!resultado.ok) {
      const destino = painelAberto ? statusPainel : statusPrincipal;
      mostrarStatus(destino, mensagemErro(resultado.motivo), true);
      if (resultado.motivo === "sem-vagas") abrirPainel();
      return;
    }
    sessaoGravar(CHAVE_SESSAO, "1");
    sessaoGravar(CHAVE_NOVA_CARREIRA, "1");
    location.hash = "#inicio";
    location.reload();
  }

  function renomearSlot(id) {
    const slot = obterSlot(id);
    if (!slot || !api) return;
    const atual = slot.apelido || slot.nome || "";
    const novo = window.prompt(
      "Nome do save (aparece na tela inicial):",
      atual,
    );
    if (novo === null) return;
    const resultado = api.renomear(id, novo);
    if (!resultado.ok) {
      mostrarStatus(statusPainel, mensagemErro(resultado.motivo), true);
      return;
    }
    mostrarStatus(statusPainel, "Save renomeado.");
    renderizarPainel();
    renderizarPrincipal();
  }

  function baixarSlot(id) {
    const slot = obterSlot(id);
    if (!slot || !api) return;
    const resultado = api.exportar(id);
    if (!resultado.ok) {
      mostrarStatus(statusPainel, mensagemErro(resultado.motivo), true);
      return;
    }
    try {
      const texto = JSON.stringify(resultado.dados, null, 2);
      const blob = new Blob([texto], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const nome = (slot.apelido || slot.nome || "carreira")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-zA-Z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .toLowerCase();
      link.href = url;
      link.download = `footmain-${nome || "carreira"}${
        slot.ano ? `-${slot.ano}` : ""
      }.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      mostrarStatus(statusPainel, `Backup do Slot ${id} baixado.`);
    } catch (erro) {
      console.error("[FootMain] Falha ao exportar carreira:", erro);
      mostrarStatus(statusPainel, "Não foi possível gerar o arquivo.", true);
    }
  }

  function apagarSlot(id) {
    const slot = obterSlot(id);
    if (!slot || !api) return;
    const nome = slot.apelido || slot.nome || `Slot ${id}`;
    const aviso = slot.ativo
      ? `Apagar a carreira ativa "${nome}"?\n\nAs temporadas dela também saem do histórico. Baixe um backup antes se quiser guardar.`
      : `Apagar a carreira "${nome}"?\n\nAs temporadas dela também saem do histórico. Essa ação não pode ser desfeita.`;
    if (!window.confirm(aviso)) return;
    const resultado = api.apagar(id);
    if (!resultado.ok) {
      mostrarStatus(statusPainel, mensagemErro(resultado.motivo), true);
      return;
    }
    if (resultado.eraAtivo) {
      sessaoRemover(CHAVE_SESSAO);
      location.hash = "#inicio";
      location.reload();
      return;
    }
    mostrarStatus(statusPainel, `Slot ${id} liberado.`);
    renderizarPainel();
    renderizarPrincipal();
  }

  function abrirPainel() {
    if (!painel || !conteudo) return;
    conteudo.hidden = true;
    painel.hidden = false;
    painelAberto = true;
    mostrarStatus(statusPainel, "");
    renderizarPainel();
    requestAnimationFrame(() => botaoVoltar?.focus());
  }

  function fecharPainel() {
    if (!painel || !conteudo) return;
    painel.hidden = true;
    conteudo.hidden = false;
    painelAberto = false;
    mostrarStatus(statusPrincipal, "");
    renderizarPrincipal();
    requestAnimationFrame(() => botaoCarreiras?.focus());
  }

  function focaveis() {
    if (!tela) return [];
    return Array.from(
      tela.querySelectorAll(
        'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    ).filter(
      (elemento) =>
        !elemento.hidden &&
        elemento.offsetParent !== null &&
        !elemento.closest("[hidden]"),
    );
  }

  function aoTeclar(evento) {
    if (evento.key === "Escape") {
      evento.preventDefault();
      evento.stopPropagation();
      if (painelAberto) fecharPainel();
      else fecharTela();
      return;
    }
    if (evento.key !== "Tab") return;
    const elementos = focaveis();
    if (!elementos.length) return;
    const primeiro = elementos[0];
    const ultimo = elementos[elementos.length - 1];
    if (
      evento.shiftKey &&
      (document.activeElement === primeiro ||
        !tela.contains(document.activeElement))
    ) {
      evento.preventDefault();
      ultimo.focus();
    } else if (
      !evento.shiftKey &&
      (document.activeElement === ultimo ||
        !tela.contains(document.activeElement))
    ) {
      evento.preventDefault();
      primeiro.focus();
    }
  }

  function fecharTela(opcoes = {}) {
    if (!tela || tela.hidden) return;
    const { focar = true, marcarSessao = true } = opcoes;
    tela.hidden = true;
    document.documentElement.classList.remove("ti-sem-rolagem");
    document.body.classList.remove("tela-inicial-aberta");
    const fundo = [document.querySelector("header"), document.querySelector("main")];
    fundo.forEach((elemento) => {
      if (elemento) elemento.inert = false;
    });
    document.removeEventListener("keydown", aoTeclar, true);
    painelAberto = false;
    if (painel) painel.hidden = true;
    if (conteudo) conteudo.hidden = false;
    if (marcarSessao) sessaoGravar(CHAVE_SESSAO, "1");
    if (focar) {
      const alvo =
        ultimoFoco && ultimoFoco.isConnected && ultimoFoco.offsetParent !== null
          ? ultimoFoco
          : document.getElementById("abrir-tela-inicial-topo") ||
            document.getElementById("menu-toggle");
      alvo?.focus?.();
    }
  }

  function abrirTela(opcoes = {}) {
    if (!api || !tela) return false;
    const { forcar = false } = opcoes;
    if (!forcar && sessaoLer(CHAVE_SESSAO) === "1") return false;
    if (!tela.hidden) {
      renderizarPrincipal();
      return true;
    }
    const menu = document.getElementById("side-menu");
    if (menu?.classList.contains("is-open")) {
      document.getElementById("menu-close")?.click();
    }
    ultimoFoco = document.activeElement;
    if (painel) painel.hidden = true;
    if (conteudo) conteudo.hidden = false;
    painelAberto = false;
    tela.hidden = false;
    document.documentElement.classList.add("ti-sem-rolagem");
    document.body.classList.add("tela-inicial-aberta");
    const fundo = [document.querySelector("header"), document.querySelector("main")];
    fundo.forEach((elemento) => {
      if (elemento) elemento.inert = true;
    });
    document.addEventListener("keydown", aoTeclar, true);
    mostrarStatus(statusPrincipal, "");
    renderizarPrincipal();
    requestAnimationFrame(() => {
      const foco = sugestao ? botaoContinuar : botaoNova;
      foco?.focus();
    });
    return true;
  }

  function navegar(seletor) {
    const secao = document.querySelector(seletor);
    fecharTela({ focar: false });
    if (!secao) return;
    const detalhe = secao.querySelector("details.secao-colapsavel");
    if (detalhe) detalhe.open = true;
    requestAnimationFrame(() => {
      secao.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  function abrirConfiguracaoNova() {
    const configuracao = document.getElementById("configuracao-jogador");
    if (!configuracao) return;
    configuracao.open = true;
    requestAnimationFrame(() => {
      configuracao.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  function importarArquivo(arquivo) {
    if (!arquivo || !api) return;
    if (arquivo.size > LIMITE_ARQUIVO) {
      mostrarStatus(
        statusPainel,
        "Arquivo grande demais. Use um backup exportado pelo FootMain.",
        true,
      );
      return;
    }
    const leitor = new FileReader();
    leitor.onload = () => {
      let dados = null;
      try {
        dados = JSON.parse(String(leitor.result || ""));
      } catch {
        mostrarStatus(statusPainel, mensagemErro("arquivo-invalido"), true);
        return;
      }
      const resultado = api.importar(dados);
      if (!resultado.ok) {
        mostrarStatus(statusPainel, mensagemErro(resultado.motivo), true);
        return;
      }
      mostrarStatus(
        statusPainel,
        `Carreira "${resultado.nome}" importada para o Slot ${resultado.slot}.`,
      );
      renderizarPainel();
      renderizarPrincipal();
    };
    leitor.onerror = () => {
      mostrarStatus(statusPainel, "Não foi possível ler o arquivo.", true);
    };
    leitor.readAsText(arquivo);
  }

  function iniciar() {
    api = window.FootMainCarreiras || null;
    tela = document.getElementById("tela-inicial");
    conteudo = document.getElementById("ti-conteudo");
    painel = document.getElementById("ti-painel-carreiras");
    lista = document.getElementById("ti-lista-carreiras");
    statusPrincipal = document.getElementById("ti-status");
    statusPainel = document.getElementById("ti-painel-status");
    cardContinuar = document.getElementById("ti-continuar-card");
    botaoContinuar = document.getElementById("ti-continuar");
    botaoNova = document.getElementById("ti-nova");
    botaoCarreiras = document.getElementById("ti-carreiras");
    botaoVoltar = document.getElementById("ti-voltar");
    botaoImportar = document.getElementById("ti-importar");
    inputImportar = document.getElementById("ti-importar-arquivo");

    if (!tela) return;
    if (!api) {
      console.error("[FootMain] Gerenciador de carreiras não carregado.");
      tela.hidden = true;
      return;
    }

    botaoContinuar?.addEventListener("click", () => {
      if (!sugestao) return;
      if (sugestao.ativo) {
        fecharTela();
        return;
      }
      ativarSlot(sugestao.id);
    });

    botaoNova?.addEventListener("click", () => criarCarreira());
    botaoCarreiras?.addEventListener("click", abrirPainel);
    botaoVoltar?.addEventListener("click", fecharPainel);
    botaoImportar?.addEventListener("click", () => inputImportar?.click());
    inputImportar?.addEventListener("change", () => {
      const arquivo = inputImportar.files?.[0];
      inputImportar.value = "";
      if (arquivo) importarArquivo(arquivo);
    });

    lista?.addEventListener("click", (evento) => {
      const botao = evento.target.closest("[data-acao]");
      if (!botao) return;
      const id = Number(botao.dataset.slot);
      if (!id) return;
      const acao = botao.dataset.acao;
      if (acao === "abrir") ativarSlot(id);
      else if (acao === "novo") criarCarreira(id);
      else if (acao === "renomear") renomearSlot(id);
      else if (acao === "baixar") baixarSlot(id);
      else if (acao === "apagar") apagarSlot(id);
    });

    tela.querySelectorAll("[data-ti-nav]").forEach((botao) => {
      botao.addEventListener("click", () => navegar(botao.dataset.tiNav));
    });

    document
      .getElementById("abrir-tela-inicial")
      ?.addEventListener("click", (evento) => {
        evento.preventDefault();
        document.getElementById("menu-close")?.click();
        setTimeout(() => abrirTela({ forcar: true }), 0);
      });

    document
      .getElementById("abrir-tela-inicial-topo")
      ?.addEventListener("click", () => abrirTela({ forcar: true }));

    document.getElementById("clear-storage")?.addEventListener(
      "click",
      () => {
        sessaoRemover(CHAVE_SESSAO);
        sessaoRemover(CHAVE_NOVA_CARREIRA);
      },
      true,
    );

    const parametros = new URLSearchParams(location.search);
    const pedidoMenu =
      parametros.get("menu") === "1" || location.hash === "#menu";
    if (pedidoMenu) {
      parametros.delete("menu");
      const busca = parametros.toString();
      history.replaceState(
        null,
        "",
        `${location.pathname}${busca ? `?${busca}` : ""}`,
      );
    }

    const veioDeNovaCarreira = sessaoLer(CHAVE_NOVA_CARREIRA) === "1";
    if (veioDeNovaCarreira) sessaoRemover(CHAVE_NOVA_CARREIRA);

    const deveMostrar =
      pedidoMenu || sessaoLer(CHAVE_SESSAO) !== "1";
    if (deveMostrar) {
      abrirTela({ forcar: true });
    } else if (veioDeNovaCarreira) {
      setTimeout(abrirConfiguracaoNova, 80);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciar);
  } else {
    iniciar();
  }
})();
