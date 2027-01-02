(() => {
  "use strict";

  const CHAVE_TEMPORADAS = "footmain_temporadas";
  const CHAVE_CARREIRA = "footmain_carreira_atual";
  const POR_PAGINA = 25;

  let estado = { carreira: null, historico: [], criterio: "ordem", pagina: 0 };

  function escapar(valor) {
    return String(valor ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function num(valor) {
    const n = Number(valor);
    return Number.isFinite(n) ? n : 0;
  }

  function fmt(valor) {
    return Math.round(num(valor)).toLocaleString("pt-BR");
  }

  function fmtEuroCompacto(valor) {
    const v = Math.max(0, num(valor));
    if (v >= 1e6) return `${(v / 1e6).toFixed(1).replace(".", ",")}M€`;
    if (v >= 1e3) return `${Math.round(v / 1e3)}k€`;
    return `${v}€`;
  }

  function escudo(clube) {
    return window.FootMainEscudosJogador?.htmlEscudo
      ? window.FootMainEscudosJogador.htmlEscudo(clube)
      : "";
  }

  function encontrarClube(id) {
    if (!id) return null;
    const lista = typeof CLUBES !== "undefined" && Array.isArray(CLUBES) ? CLUBES : [];
    return lista.find((clube) => clube.id === id || clube.nome === id) || { id, nome: id };
  }

  function normalizarTrofeu(trofeu, clubeId) {
    if (typeof trofeu !== "string") return trofeu;
    const clube = encontrarClube(clubeId);
    if (trofeu === "Liga Nacional") return clube?.liga || "Campeonato Nacional";
    if (trofeu === "Copa Nacional") return "Copa Nacional";
    if (trofeu === "Copa Continental") return "Copa Continental";
    return trofeu;
  }

  function mapearTrofeus(temporada, campo) {
    const lista = Array.isArray(temporada?.[campo]) ? temporada[campo] : [];
    return campo === "trofeusColetivos"
      ? lista.map((t) => normalizarTrofeu(t, temporada.clube))
      : lista.slice();
  }

  function contarPremios(temporada) {
    return mapearTrofeus(temporada, "trofeusColetivos").length +
      mapearTrofeus(temporada, "trofeusIndividuais").length;
  }

  function contarHatTricks(temporada) {
    const eventos = Array.isArray(temporada.eventos) ? temporada.eventos : [];
    return eventos.filter((evento) => evento?.tipo === "hat-trick");
  }

  const TIPOS_EVENTO = new Set([
    "hat-trick", "assistencia", "lesao", "lesao-moderada", "lesao-grave",
    "lesao-carreira", "cartao-vermelho", "defesa-ultimo-lance", "penalti-defendido",
    "falta-defendida", "falta-sofrida-goleiro", "penalti-causado",
    "contra-ataque-desarmado", "cartao-amarelo", "interceptacao-decisiva",
    "suspensao-amarelos", "troca-treinador", "conflito-treinador", "idolo-torcida",
    "capitao-time", "aposentadoria-selecao", "pedido-transferencia",
    "rumor-transferencia", "convocacao-surpresa", "pedido-aumento",
    "aposentadoria-voluntaria", "coletiva-imprensa",
  ]);

  function normalizarEventos(eventos) {
    if (!Array.isArray(eventos)) return [];
    return eventos
      .filter((evento) => evento && TIPOS_EVENTO.has(evento.tipo))
      .map((evento) => ({
        tipo: evento.tipo,
        selecao: evento.selecao === true,
        jogo: num(evento.jogo) === 0 ? 0 : Math.max(1, Math.min(1000, Math.floor(num(evento.jogo) || 1))),
        jogosPerdidos: Math.max(1, Math.min(1000, Math.floor(num(evento.jogosPerdidos) || 1))),
        jogosForaProximaTemporada: Math.max(0, Math.min(62, Math.floor(num(evento.jogosForaProximaTemporada) || 0))),
        clube: typeof evento.clube === "string" ? evento.clube : "",
        motivo: typeof evento.motivo === "string" ? evento.motivo.slice(0, 120) : "",
        resposta: typeof evento.resposta === "string" ? evento.resposta.slice(0, 160) : "",
        categoria: typeof evento.categoria === "string" ? evento.categoria.slice(0, 40) : "",
        pontosReputacao: Math.max(-10, Math.min(10, Math.round(num(evento.pontosReputacao)))),
      }));
  }

  const DESCRICOES_EVENTO = {
    "hat-trick": (e) => `⚽ Hat-trick no jogo ${e.jogo}: +3 gols`,
    assistencia: (e) => `🎯 Passe decisivo no jogo ${e.jogo}: +2 assistências`,
    lesao: (e) => `🩹 Lesão no jogo ${e.jogo}: fora por ${e.jogosPerdidos} ${e.jogosPerdidos === 1 ? "jogo" : "jogos"}`,
    "lesao-moderada": (e) => `🤕 Lesão moderada no jogo ${e.jogo}: fora por ${e.jogosPerdidos} jogos`,
    "lesao-grave": (e) => `🏥 Lesão grave no jogo ${e.jogo}: perdeu o resto da temporada${e.jogosForaProximaTemporada ? ` e mais ${e.jogosForaProximaTemporada} jogos da próxima` : ""}`,
    "lesao-carreira": (e) => `💔 Lesão gravíssima no jogo ${e.jogo}: encerrou a carreira`,
    "cartao-vermelho": (e) => `🟥 Cartão vermelho no jogo ${e.jogo}: suspensão de ${e.jogosPerdidos} ${e.jogosPerdidos === 1 ? "jogo" : "jogos"}`,
    "defesa-ultimo-lance": (e) => `🧤 Defesa no último lance no jogo ${e.jogo}`,
    "penalti-defendido": (e) => `🧤 Pênalti defendido no jogo ${e.jogo}`,
    "falta-defendida": (e) => `🧤 Cobrança de falta defendida no jogo ${e.jogo}`,
    "falta-sofrida-goleiro": (e) => `🤕 Goleiro sofreu falta no jogo ${e.jogo}`,
    "penalti-causado": (e) => `⚠️ Cometeu pênalti no jogo ${e.jogo}`,
    "contra-ataque-desarmado": (e) => `🛡️ Desarmou um contra-ataque decisivo e garantiu a vitória no jogo ${e.jogo}`,
    "cartao-amarelo": (e) => `🟨 Cartão amarelo no jogo ${e.jogo}`,
    "interceptacao-decisiva": (e) => `🛡️ Interceptação decisiva no jogo ${e.jogo}`,
    "suspensao-amarelos": (e) => `🟨 Acúmulo de amarelos no jogo ${e.jogo}: suspenso por ${e.jogosPerdidos} ${e.jogosPerdidos === 1 ? "jogo" : "jogos"}`,
    "troca-treinador": () => "🔄 Novo treinador chegou ao clube",
    "conflito-treinador": (e) => `⚔️ Conflito com o treinador: afastado por ${e.jogosPerdidos} jogos`,
    "idolo-torcida": () => "❤️ Você virou ídolo da torcida",
    "capitao-time": () => "©️ Você foi escolhido capitão do time",
    "aposentadoria-selecao": () => "🌍 Você se aposentou da seleção",
    "pedido-transferencia": () => "📣 Você pediu para ser negociado",
    "rumor-transferencia": (e) => `📰 Rumores de transferência${e.clube ? ` envolvendo ${e.clube}` : ""}`,
    "convocacao-surpresa": () => "🌍 Convocação surpresa para a seleção",
    "pedido-aumento": () => "💶 Você pediu um aumento salarial",
    "aposentadoria-voluntaria": () => "🏁 Você anunciou sua aposentadoria voluntária",
    "coletiva-imprensa": (e) =>
      `🎙️ Coletiva${e.categoria ? ` · ${e.categoria}` : ""}${e.jogo ? ` no jogo ${e.jogo}` : ""}${e.motivo ? ` — ${e.motivo}` : ""}: ${e.resposta || "declaração à imprensa"} (${e.pontosReputacao > 0 ? "+" : ""}${e.pontosReputacao || 0} reputação)`,
  };

  function metrica(valor, rotulo) {
    return `<div class="pj-metrica">
      <span class="pj-metrica__valor">${escapar(valor)}</span>
      <span class="pj-metrica__rotulo">${escapar(rotulo)}</span>
    </div>`;
  }

  function chip(texto, tipo = "") {
    return `<span class="pj-chip${tipo ? ` pj-chip--${tipo}` : ""}">${escapar(texto)}</span>`;
  }

  function cartaoTemporada(temporada) {
    const trofeusColetivos = mapearTrofeus(temporada, "trofeusColetivos");
    const trofeusIndividuais = mapearTrofeus(temporada, "trofeusIndividuais");
    const trofeusSelecao = trofeusColetivos.length && Array.isArray(temporada.trofeusSelecao)
      ? temporada.trofeusSelecao.map((t) => normalizarTrofeu(t, temporada.clube))
      : [];
    const premios = contarPremios(temporada);
    const hats = contarHatTricks(temporada);
    const eventos = normalizarEventos(temporada.eventos);
    const clube = encontrarClube(temporada.clube);
    const nome = temporada.nome && temporada.nome !== estado.carreira?.nome ? temporada.nome : "";

    const chipLista = (itens, tipo, prefixo = "") =>
      itens.length
        ? itens.map((t) => chip(prefixo + (typeof t === "string" ? t : t?.nome || "Título"), tipo)).join("")
        : "";

    return `<li>
      <details class="pj-hist-card" data-ano-historico="${escapar(temporada.ano)}">
        <summary class="pj-hist-card__topo">
          <div class="pj-hist-card__identidade">
            ${escudo(clube)}
            <div class="pj-hist-card__titulos">
              <span class="pj-hist-card__ano">${escapar(temporada.ano)}</span>
              <span class="pj-hist-card__sub">${escapar(clube?.nome || "Sem clube")}${nome ? ` · ${escapar(nome)}` : ""}${num(temporada.idade) ? ` · ${fmt(temporada.idade)} anos` : ""}</span>
              <span class="pj-hist-card__linha">${fmt(temporada.jogos)} J · ${fmt(temporada.gols)} G · ${fmt(temporada.assistencias)} A${premios ? ` · 🏆 ${fmt(premios)}` : ""}</span>
            </div>
          </div>
          <span class="pj-hist-card__over" aria-label="Overall ${escapar(temporada.overall)}">${escapar(temporada.overall ?? "—")}</span>
          <span class="pj-hist-card__seta" aria-hidden="true"></span>
        </summary>
        <div class="pj-hist-card__corpo">
          <div class="pj-hist-card__tags">
            ${temporada.posicao ? chip(temporada.posicao, "destaque") : ""}
            ${chip(`Reputação ${fmt(temporada.reputacao)}`)}
            ${temporada.valorMercado ? chip(`Mercado ${fmtEuroCompacto(temporada.valorMercado)}`) : ""}
          </div>
          <div class="pj-metricas">
            ${metrica(fmt(temporada.jogos), "Jogos")}
            ${metrica(fmt(temporada.gols), "Gols")}
            ${metrica(fmt(temporada.assistencias), "Assistências")}
            ${metrica(fmt(hats.length), "Hat-tricks")}
            ${metrica(fmt(temporada.motm), "MOTM")}
            ${metrica(fmt(premios), "Prêmios")}
            ${metrica(fmt(temporada.driblesCompletos), "Dribles")}
            ${metrica(fmt(temporada.desarmes), "Desarmes")}
            ${metrica(fmt(temporada.defesas), "Defesas")}
            ${metrica(fmt(temporada.jogadasCriadas), "Jogadas criadas")}
            ${metrica(`${fmt(temporada.cartaoAmarelo)} / ${fmt(temporada.cartaoVermelho)}`, "🟨 / 🟥")}
            ${metrica(fmtEuroCompacto(temporada.salario), "Salário")}
          </div>
          ${
            chipLista(trofeusColetivos, "trofeu", "🏆 ") || chipLista(trofeusIndividuais, "premio", "🌟 ") || chipLista(trofeusSelecao, "trofeu", "🌍 ")
              ? `<div class="pj-hist-card__grupo"><span class="pj-hist-card__rotulo">🏆 Conquistas</span><div class="pj-hist-card__chips">${chipLista(trofeusColetivos, "trofeu", "🏆 ")}${chipLista(trofeusSelecao, "trofeu", "🌍 ")}${chipLista(trofeusIndividuais, "premio", "🌟 ")}</div></div>`
              : ""
          }
          <div class="pj-hist-card__grupo">
            <span class="pj-hist-card__rotulo">⚡ Eventos</span>
            <div class="pj-hist-card__chips">
              ${eventos.length ? eventos.map((evento) => chip(DESCRICOES_EVENTO[evento.tipo](evento), "evento")).join("") : chip("Nenhum evento", "neutro")}
            </div>
          </div>
        </div>
      </details>
    </li>`;

  }

  function historicoAtivo(carreira, historico) {
    if (!carreira?.id || historico.length === 0) return historico;
    return historico.filter((temporada) => {
      if (temporada.carreiraId) return temporada.carreiraId === carreira.id;
      return temporada.nome === carreira.nome || temporada.nome === "Jogador";
    });
  }

  function ordenar(lista, criterio) {
    if (criterio === "ordem") return lista;
    return lista.slice().sort((a, b) => {
      const valor = (temporada) => {
        if (criterio === "premios") return contarPremios(temporada);
        if (criterio === "over") return num(temporada.overall);
        if (criterio === "hattricks") return contarHatTricks(temporada).length;
        if (criterio === "caps") return num(temporada.jogosSelecao);
        return num(temporada[criterio]);
      };
      return valor(b) - valor(a);
    });
  }

  function atualizarLista() {
    const lista = document.getElementById("pj-lista-temporadas");
    const paginacao = document.getElementById("pj-paginacao-temporadas");
    if (!lista) return;

    const temporadas = ordenar(historicoAtivo(estado.carreira, estado.historico), estado.criterio);
    if (!temporadas.length) {
      lista.innerHTML = '<li class="pj-hist-vazio">Nenhuma temporada salva ainda.</li>';
      if (paginacao) paginacao.innerHTML = "";
      return;
    }

    const usarPaginacao = temporadas.length > 50;
    const totalPaginas = usarPaginacao ? Math.ceil(temporadas.length / POR_PAGINA) : 1;
    estado.pagina = Math.max(0, Math.min(estado.pagina, totalPaginas - 1));
    const inicio = usarPaginacao ? estado.pagina * POR_PAGINA : 0;
    const visiveis = usarPaginacao ? temporadas.slice(inicio, inicio + POR_PAGINA) : temporadas;
    lista.innerHTML = visiveis.map(cartaoTemporada).join("");

    if (paginacao) {
      paginacao.innerHTML = usarPaginacao
        ? `<button type="button" data-pagina-historico="anterior" ${estado.pagina === 0 ? "disabled" : ""} aria-label="Página anterior">Anterior</button>
           <span aria-live="polite">Página ${estado.pagina + 1} de ${totalPaginas} · ${temporadas.length} temporadas</span>
           <button type="button" data-pagina-historico="proxima" ${estado.pagina >= totalPaginas - 1 ? "disabled" : ""} aria-label="Próxima página">Próxima</button>`
        : "";
      paginacao.querySelectorAll("button[data-pagina-historico]").forEach((botao) => {
        botao.addEventListener("click", () => {
          estado.pagina += botao.dataset.paginaHistorico === "proxima" ? 1 : -1;
          atualizarLista();
          lista.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      });
    }
  }

  function html(carreira, historico) {
    const ativo = historicoAtivo(carreira, historico);
    estado = { carreira, historico, criterio: "ordem", pagina: 0 };
    return `<section class="pj-cartao pj-historico" id="historico-jogador">
      <div class="pj-cartao__topo">
        <h2 class="pj-cartao__titulo">Histórico de temporadas</h2>
        <span class="pj-cartao__nota">${ativo.length} ${ativo.length === 1 ? "temporada" : "temporadas"}</span>
      </div>
      <div class="pj-historico__controles">
        <div class="pj-historico__filtro">
          <label for="pj-filtro-historico">Comparar temporadas por:</label>
          <select id="pj-filtro-historico">
            <option value="ordem" selected>Ordem original</option>
            <option value="gols">Gols</option>
            <option value="assistencias">Assistências</option>
            <option value="driblesCompletos">Dribles completos</option>
            <option value="desarmes">Desarmes</option>
            <option value="defesas">Defesas</option>
            <option value="jogadasCriadas">Jogadas criadas</option>
            <option value="hattricks">Hat-tricks</option>
            <option value="motm">MOTM</option>
            <option value="caps">Jogos pela seleção</option>
            <option value="premios">Prêmios</option>
            <option value="over">Over</option>
          </select>
        </div>
        <button id="pj-limpar-historico" class="pj-botao pj-botao--perigo" type="button">Limpar histórico</button>
      </div>
      <ul id="pj-lista-temporadas" class="pj-hist-lista"></ul>
      <div id="pj-paginacao-temporadas" class="pj-hist-paginacao" aria-label="Paginação do histórico de temporadas"></div>
    </section>`;
  }

  function montarEventos() {
    const filtro = document.getElementById("pj-filtro-historico");
    if (filtro) {
      filtro.addEventListener("change", () => {
        estado.criterio = filtro.value;
        estado.pagina = 0;
        atualizarLista();
      });
    }
    const limpar = document.getElementById("pj-limpar-historico");
    if (limpar) {
      limpar.addEventListener("click", () => {
        if (!estado.historico.length) {
          window.alert("Não há histórico para limpar.");
          return;
        }
        if (!window.confirm("Tem certeza que deseja limpar TODO o histórico de temporadas?\n\nEsta ação não pode ser desfeita.")) {
          return;
        }
        localStorage.removeItem(CHAVE_TEMPORADAS);
        localStorage.removeItem(CHAVE_CARREIRA);
        location.reload();
      });
    }
    atualizarLista();
  }

  window.FootMainHistoricoJogador = { html, montarEventos };
})();
