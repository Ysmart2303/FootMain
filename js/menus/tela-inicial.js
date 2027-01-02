/* FootMain — tela inicial e gerenciador de carreiras salvas. */
(() => {
  "use strict";

  const CHAVE_SESSAO = "footmain_tela_inicial_vista";
  const CHAVE_NOVA_CARREIRA = "footmain_abrir_nova_carreira";
  const CHAVE_INICIAR_REAL = "footmain_iniciar_real";
  const PAGINA_JOGO = "index.html";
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
  let ehPaginaInicial = false;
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
  let painelReal = null;
  let buscaReal = null;
  let listaReal = null;
  let detalheReal = null;
  let statusReal = null;
  let botaoReal = null;
  let botaoConfirmarReal = null;
  let botaoVoltarReal = null;
  let botaoVoltar = null;
  let botaoImportar = null;
  let inputImportar = null;
  let painelAberto = false;
  let realAberto = false;
  let jogadorRealSelecionado = null;
  let dadosRealSelecionado = null;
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

  function navegarComTransicao(url, texto) {
    if (window.FootMainTransicao?.navegar) {
      window.FootMainTransicao.navegar(url, texto);
    } else {
      location.assign(url);
    }
  }

  function irParaJogo(hash = "#inicio", texto = "Abrindo seu jogo...") {
    sessaoGravar(CHAVE_SESSAO, "1");
    const parametros = new URLSearchParams(location.search);
    parametros.delete("menu");
    const busca = parametros.toString();
    navegarComTransicao(
      `${PAGINA_JOGO}${busca ? `?${busca}` : ""}${hash}`,
      texto,
    );
  }

  function idRankingLocal() {
    if (typeof crypto !== "undefined" && crypto.randomUUID) {
      return crypto.randomUUID();
    }
    return `ranking-${Date.now()}-${Math.random().toString(16).slice(2)}`;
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

  function removerAcentos(texto) {
    return String(texto ?? "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

  function nomeClubeReal(id) {
    if (!id || typeof CLUBES === "undefined" || !Array.isArray(CLUBES)) return "";
    return CLUBES.find((clube) => clube.id === id)?.nome || "";
  }

  function nomeSelecaoReal(id) {
    if (!id || typeof SELECOES === "undefined" || !Array.isArray(SELECOES)) return "";
    return SELECOES.find((selecao) => selecao.id === id)?.nome || "";
  }

  function selecaoValidaReal(id) {
    return id && nomeSelecaoReal(id) ? id : "";
  }

  function clubeValidoReal(id) {
    return id && nomeClubeReal(id) ? id : "";
  }

  function mapearPosicaoReal(codigo) {
    const texto = String(codigo || "").trim().toUpperCase();
    return texto === "ATA" ? "CA" : texto;
  }

  function montarDadosReal(jogador) {
    const nascimento = Math.floor(Number(jogador.anoNascimento)) || 0;
    const historico = Array.isArray(jogador.clubesHistoricos)
      ? jogador.clubesHistoricos
      : [];
    const inicioHistorico = historico.length
      ? Math.floor(Number(historico[0]?.inicio))
      : 0;
    let anoInicio =
      Math.floor(Number(jogador.anoInicioProfissional)) ||
      inicioHistorico ||
      nascimento + 17;
    if (nascimento) anoInicio = Math.max(anoInicio, nascimento + 16);
    const idadeInicio = nascimento ? anoInicio - nascimento : 17;
    const noAno = historico.find(
      (item) =>
        Number(item.inicio) <= anoInicio &&
        (!item.fim || Number(item.fim) >= anoInicio),
    );
    const primeiroValido = historico.find((item) =>
      clubeValidoReal(item.clube),
    );
    const clubeId =
      clubeValidoReal(noAno?.clube) ||
      clubeValidoReal(primeiroValido?.clube) ||
      clubeValidoReal(jogador.clube) ||
      "";
    const aposentadoria = Math.max(
      1,
      Math.min(50, Math.floor(Number(jogador.idadeAposentadoria)) || 40),
    );
    let anoFim = nascimento + aposentadoria;
    const ultimoFim = historico.length
      ? Math.floor(Number(historico[historico.length - 1]?.fim))
      : 0;
    if (ultimoFim && ultimoFim >= anoFim - 3 && ultimoFim < anoFim) {
      anoFim = ultimoFim;
    }
    const idadeLimite = Math.min(
      50,
      Math.max(idadeInicio + 1, anoFim - nascimento),
    );
    const selecaoDoHistorico = Array.isArray(jogador.selecao)
      ? jogador.selecao.find((item) => selecaoValidaReal(item.selecao))
          ?.selecao
      : "";
    const nacionalidade =
      selecaoValidaReal(jogador.nacionalidade) ||
      selecaoValidaReal(selecaoDoHistorico) ||
      "";
    const pesoPico =
      typeof obterPesoRankingPicoJogador === "function"
        ? obterPesoRankingPicoJogador(jogador)
        : Number(jogador.pesoRankingPico) || Number(jogador.pesoRanking) || 6;
    const potencial = Math.max(
      68,
      Math.min(99, Math.round(62 + pesoPico * 3.2)),
    );
    const posicaoNoAno = Array.isArray(jogador.historicoPosicoes)
      ? jogador.historicoPosicoes.find(
          (item) =>
            anoInicio >= Number(item.anoInicio) &&
            (item.anoFim == null || anoInicio <= Number(item.anoFim)),
        )?.posicao
      : "";
    return {
      anoInicio,
      idadeInicio,
      idadeLimite,
      anoFim,
      clubeId,
      posicao: mapearPosicaoReal(posicaoNoAno || jogador.posicao),
      nacionalidade,
      potencial,
      anosPico:
        typeof obterAnosPicoJogador === "function"
          ? obterAnosPicoJogador(jogador)
          : null,
    };
  }

  function jogadoresReaisDisponiveis() {
    if (
      typeof JOGADORES_REAIS === "undefined" ||
      !Array.isArray(JOGADORES_REAIS)
    )
      return [];
    const incluirEspeciais =
      typeof getConfig === "function"
        ? getConfig()?.geral?.jogadoresEspeciais !== false
        : true;
    return typeof filtrarJogadoresReaisEspeciais === "function"
      ? filtrarJogadoresReaisEspeciais(JOGADORES_REAIS, incluirEspeciais)
      : JOGADORES_REAIS;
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
    irParaJogo("#inicio", "Abrindo seu jogo...");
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
    sessaoGravar(CHAVE_NOVA_CARREIRA, "1");
    irParaJogo("#inicio", "Preparando sua carreira...");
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
      if (ehPaginaInicial) {
        renderizarPainel();
        renderizarPrincipal();
        return;
      }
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
    if (painelReal) painelReal.hidden = true;
    realAberto = false;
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
    if (painelReal) painelReal.hidden = true;
    realAberto = false;
    mostrarStatus(statusPrincipal, "");
    renderizarPrincipal();
    requestAnimationFrame(() => botaoCarreiras?.focus());
  }

  function renderizarDetalheReal() {
    if (!detalheReal) return;
    if (!jogadorRealSelecionado || !dadosRealSelecionado) {
      detalheReal.innerHTML =
        "<p>Escolha um jogador da lista para ver os detalhes da carreira.</p>";
      if (botaoConfirmarReal) botaoConfirmarReal.disabled = true;
      return;
    }
    const jogador = jogadorRealSelecionado;
    const dados = dadosRealSelecionado;
    const nascimento = Math.floor(Number(jogador.anoNascimento)) || 0;
    const anosPico = Array.isArray(dados.anosPico) ? dados.anosPico : null;
    const idadeNoPico = (ano) =>
      nascimento ? `${Math.max(0, Number(ano) - nascimento)} anos` : "";
    detalheReal.innerHTML = `
      <h3>${escapar(jogador.nome)}</h3>
      <dl>
        <dt>Clube inicial</dt><dd>${escapar(nomeClubeReal(dados.clubeId) || "Definido pelo jogo nas ofertas")}</dd>
        <dt>Posição</dt><dd>${escapar(dados.posicao)}</dd>
        <dt>Seleção</dt><dd>${escapar(nomeSelecaoReal(dados.nacionalidade) || "Não informada")}</dd>
        <dt>Estreia</dt><dd>${dados.anoInicio} (${dados.idadeInicio} anos)</dd>
        ${anosPico ? `<dt>Auge</dt><dd>${anosPico[0]}–${anosPico[1]} (${idadeNoPico(anosPico[0])} a ${idadeNoPico(anosPico[1])})</dd>` : ""}
        <dt>Aposentadoria</dt><dd>${dados.idadeLimite} anos · ${dados.anoFim}</dd>
      </dl>`;
    if (botaoConfirmarReal) botaoConfirmarReal.disabled = false;
  }

  function renderizarListaReal() {
    if (!listaReal) return;
    const termo = removerAcentos(buscaReal?.value || "").trim();
    const encontrados = jogadoresReaisDisponiveis().filter((jogador) => {
      if (!termo) return true;
      const dados = montarDadosReal(jogador);
      const texto = removerAcentos(
        [
          jogador.nome,
          nomeClubeReal(dados.clubeId),
          nomeSelecaoReal(dados.nacionalidade),
          dados.posicao,
          jogador.posicao,
        ].join(" "),
      );
      return texto.includes(termo);
    });
    listaReal.innerHTML = encontrados.length
      ? encontrados
          .map((jogador) => {
            const dados = montarDadosReal(jogador);
            const selecionado = jogadorRealSelecionado?.id === jogador.id;
            return `<button type="button" class="ti-real-item${
              selecionado ? " is-selecionado" : ""
            }" data-real-id="${escapar(jogador.id)}" aria-pressed="${selecionado}"><span class="ti-real-item__nome">${escapar(jogador.nome)}</span><span class="ti-real-item__meta">${escapar(nomeClubeReal(dados.clubeId) || "Clube a definir")}</span><span class="ti-real-item__meta">${escapar(dados.posicao)} · Estreia ${dados.anoInicio}</span></button>`;
          })
          .join("")
      : `<p class="ti-real-vazio">Nenhum jogador encontrado para essa busca.</p>`;
    renderizarDetalheReal();
  }

  function abrirReal() {
    if (!painelReal || !conteudo) return;
    if (painel) painel.hidden = true;
    painelAberto = false;
    conteudo.hidden = true;
    painelReal.hidden = false;
    realAberto = true;
    mostrarStatus(statusReal, "");
    renderizarListaReal();
    requestAnimationFrame(() => buscaReal?.focus());
  }

  function fecharReal() {
    if (!painelReal || !conteudo) return;
    painelReal.hidden = true;
    realAberto = false;
    conteudo.hidden = false;
    mostrarStatus(statusPrincipal, "");
    renderizarPrincipal();
    requestAnimationFrame(() => botaoReal?.focus());
  }

  function confirmarJogadorReal() {
    if (!api || !jogadorRealSelecionado || !dadosRealSelecionado) return;
    const jogador = jogadorRealSelecionado;
    const dados = dadosRealSelecionado;
    const ativo = resumosAtuais.find((slot) => slot.ativo && slot.ocupado);
    if (ativo && !ativo.encerrada) {
      const nomeAtual = ativo.apelido || ativo.nome || "Sua carreira atual";
      const confirmado = window.confirm(
        `Controlar ${jogador.nome}?\n\n"${nomeAtual}" continua salva em Carreiras salvas.`,
      );
      if (!confirmado) return;
    }
    const resultado = api.prepararNovaCarreira();
    if (!resultado.ok) {
      mostrarStatus(statusReal, mensagemErro(resultado.motivo), true);
      if (resultado.motivo === "sem-vagas") {
        fecharReal();
        abrirPainel();
      }
      return;
    }
    const codigo = dados.posicao || "CA";
    const nomePosicao =
      (typeof POSICOES_CAMPO !== "undefined" && POSICOES_CAMPO[codigo]?.nome) ||
      codigo;
    const semente = {
      id:
        typeof gerarIdRanking === "function"
          ? gerarIdRanking()
          : idRankingLocal(),
      nome: jogador.nome,
      posicao: nomePosicao,
      posicaoDetalhe: codigo,
      posicaoInicial: codigo,
      posicaoAtual: codigo,
      historicoPosicoes: Array.isArray(jogador.historicoPosicoes)
        ? jogador.historicoPosicoes
            .map((item) => ({
              posicao: mapearPosicaoReal(item.posicao),
              anoInicio: item.anoInicio,
              anoFim: item.anoFim,
            }))
            .filter(
              (item) => item.posicao && Number(item.anoInicio) <= dados.anoInicio,
            )
            .map((item, indice, lista) => ({
              ...item,
              anoFim: indice === lista.length - 1 ? null : item.anoFim,
            }))
        : [],
      familiaridadePosicoes: { [codigo]: 100 },
      familiaridadePosicao: 100,
      idadeLimite: dados.idadeLimite,
      nacionalidade: dados.nacionalidade,
      clube: dados.clubeId,
      baseClube: "",
      subiuProfissional: true,
      clubeBaseDestinoPendente: "",
      clubeAlvo: "",
      anoInicial: dados.anoInicio,
      anosContratoRestantes: 0,
      rompimentosContratoUsados: 0,
      confiancaClube: 5,
      objetivosContrato: { competicoes: [], gols: 0, assistencias: 0 },
      anoObjetivosAvaliados: 0,
      rescisaoPeloClube: false,
      potencial: dados.potencial,
      reputacaoGeral: 0,
      aposentadoriaSelecao: false,
      aposentadoriaVoluntaria: false,
      salarioAtual: 0,
      saldo: 0,
      clubeQualificado: "",
      competicoesQualificadas: [],
      realPlayer: {
        id: jogador.id,
        nome: jogador.nome,
        anoNascimento: Math.floor(Number(jogador.anoNascimento)),
        anoInicio: dados.anoInicio,
        idadeLimite: dados.idadeLimite,
        posicao: codigo,
        clube: dados.clubeId,
        nacionalidade: dados.nacionalidade,
      },
    };
    try {
      localStorage.setItem(
        "footmain_carreira_atual",
        JSON.stringify(semente),
      );
    } catch (erro) {
      console.error("[FootMain] Falha ao salvar carreira de jogador real:", erro);
      mostrarStatus(
        statusReal,
        "Sem espaço no armazenamento do navegador. Baixe um backup em Carreiras salvas.",
        true,
      );
      return;
    }
    sessaoGravar(CHAVE_INICIAR_REAL, "1");
    irParaJogo("#inicio", "Preparando carreira de jogador real...");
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
      if (realAberto) fecharReal();
      else if (painelAberto) fecharPainel();
      else if (!ehPaginaInicial) fecharTela();
      return;
    }
    if (ehPaginaInicial || evento.key !== "Tab") return;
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
    const { focar = true, marcarSessao = true } = opcoes;
    if (ehPaginaInicial) {
      if (marcarSessao) sessaoGravar(CHAVE_SESSAO, "1");
      navegarComTransicao(`${PAGINA_JOGO}#inicio`, "Abrindo seu jogo...");
      return;
    }
    if (!tela || tela.hidden) return;
    tela.hidden = true;
    document.documentElement.classList.remove("ti-sem-rolagem");
    document.body.classList.remove("tela-inicial-aberta");
    const fundo = [document.querySelector("header"), document.querySelector("main")];
    fundo.forEach((elemento) => {
      if (elemento) elemento.inert = false;
    });
    document.removeEventListener("keydown", aoTeclar, true);
    painelAberto = false;
    realAberto = false;
    if (painel) painel.hidden = true;
    if (painelReal) painelReal.hidden = true;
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
    if (ehPaginaInicial) {
      renderizarPrincipal();
      return true;
    }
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
    if (painelReal) painelReal.hidden = true;
    realAberto = false;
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
    if (ehPaginaInicial) {
      sessaoGravar(CHAVE_SESSAO, "1");
      navegarComTransicao(`${PAGINA_JOGO}${seletor}`, "Abrindo FootMain...");
      return;
    }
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
    ehPaginaInicial = !!tela?.classList.contains("ti-pagina");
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
    painelReal = document.getElementById("ti-painel-real");
    buscaReal = document.getElementById("ti-real-busca");
    listaReal = document.getElementById("ti-real-lista");
    detalheReal = document.getElementById("ti-real-detalhe");
    statusReal = document.getElementById("ti-real-status");
    botaoReal = document.getElementById("ti-real");
    botaoConfirmarReal = document.getElementById("ti-real-confirmar");
    botaoVoltarReal = document.getElementById("ti-real-voltar");

    document.getElementById("clear-storage")?.addEventListener(
      "click",
      () => {
        sessaoRemover(CHAVE_SESSAO);
        sessaoRemover(CHAVE_NOVA_CARREIRA);
        sessaoRemover(CHAVE_INICIAR_REAL);
      },
      true,
    );

    const parametros = new URLSearchParams(location.search);
    if (parametros.has("menu") || location.hash === "#menu") {
      parametros.delete("menu");
      const busca = parametros.toString();
      history.replaceState(
        null,
        "",
        `${location.pathname}${busca ? `?${busca}` : ""}`,
      );
    }

    if (!tela) {
      const veioDeNovaCarreira = sessaoLer(CHAVE_NOVA_CARREIRA) === "1";
      if (veioDeNovaCarreira) {
        sessaoRemover(CHAVE_NOVA_CARREIRA);
        setTimeout(abrirConfiguracaoNova, 80);
      }
      return;
    }
    if (!api) {
      console.error("[FootMain] Gerenciador de carreiras não carregado.");
      if (!ehPaginaInicial) tela.hidden = true;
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
    botaoReal?.addEventListener("click", abrirReal);
    botaoVoltarReal?.addEventListener("click", fecharReal);
    botaoConfirmarReal?.addEventListener("click", confirmarJogadorReal);
    buscaReal?.addEventListener("input", renderizarListaReal);
    listaReal?.addEventListener("click", (evento) => {
      const item = evento.target.closest("[data-real-id]");
      if (!item) return;
      const jogador =
        jogadoresReaisDisponiveis().find(
          (candidato) => candidato.id === item.dataset.realId,
        ) || null;
      jogadorRealSelecionado = jogador;
      dadosRealSelecionado = jogador ? montarDadosReal(jogador) : null;
      renderizarListaReal();
    });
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

    if (ehPaginaInicial) {
      document.documentElement.classList.remove("ti-sem-rolagem");
      document.body.classList.remove("tela-inicial-aberta");
      const voltarJogo = document.getElementById("ti-voltar-jogo");
      if (voltarJogo) voltarJogo.hidden = sessaoLer(CHAVE_SESSAO) !== "1";
      document.addEventListener("keydown", aoTeclar, true);
      renderizarPrincipal();
      requestAnimationFrame(() => {
        const foco = sugestao ? botaoContinuar : botaoNova;
        foco?.focus();
      });
      return;
    }

    const veioDeNovaCarreira = sessaoLer(CHAVE_NOVA_CARREIRA) === "1";
    if (veioDeNovaCarreira) {
      sessaoRemover(CHAVE_NOVA_CARREIRA);
      setTimeout(abrirConfiguracaoNova, 80);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciar);
  } else {
    iniciar();
  }
})();
