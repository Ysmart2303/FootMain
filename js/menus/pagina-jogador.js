(() => {
  "use strict";

  const CHAVE_CARREIRA = "footmain_carreira_atual";
  const CHAVE_TEMPORADAS = "footmain_temporadas";
  const CHAVE_JJA = "footmain_jogo_a_jogo_carreira_v2";

  const ATRIBUTOS_NOMES = {
    finalizacao: "Finalização",
    passe: "Passe",
    drible: "Drible",
    velocidade: "Velocidade",
    defesa: "Defesa",
    fisico: "Físico",
    reflexos: "Reflexos",
  };

  const STATUS_CLUDE = {
    "camisa-aposentada": "Camisa Aposentada",
    lenda: "Lenda do Clube",
    idolo: "Ídolo da Torcida",
    jogador: "Jogador",
  };

  const BANDEIRAS = {
    espanha: "🇪🇸",
    argentina: "🇦🇷",
    franca: "🇫🇷",
    inglaterra: "🏴󠁧󠁢󠁥󠁮󠁧󠁿",
    portugal: "🇵🇹",
    brasil: "🇧🇷",
    holanda: "🇳🇱",
    belgica: "🇧🇪",
    alemanha: "🇩🇪",
    croacia: "🇭🇷",
    marrocos: "🇲🇦",
    italia: "🇮🇹",
    colombia: "🇨🇴",
    uruguai: "🇺🇾",
    suica: "🇨🇭",
    japao: "🇯🇵",
    senegal: "🇸🇳",
    estadosUnidos: "🇺🇸",
    mexico: "🇲🇽",
    canada: "🇨🇦",
    coreiaSul: "🇰🇷",
    australia: "🇦🇺",
    nigeria: "🇳🇬",
    egito: "🇪🇬",
    argelia: "🇩🇿",
    tunisia: "🇹🇳",
    paraguai: "🇵🇾",
    equator: "🇪🇨",
    peru: "🇵🇪",
    chile: "🇨🇱",
    venezuela: "🇻🇪",
    dinamarca: "🇩🇰",
    suecia: "🇸🇪",
    noruega: "🇳🇴",
    policia: "🇵🇱",
    polonia: "🇵🇱",
    republicaTcheca: "🇨🇿",
    austria: "🇦🇹",
    turquia: "🇹🇷",
    ucrania: "🇺🇦",
    servia: "🇷🇸",
    grecia: "🇬🇷",
    romenia: "🇷🇴",
    eslovenia: "🇸🇮",
    irlanda: "🇮🇪",
    escocia: "🏴󠁧󠁢󠁳󠁣󠁴󠁿",
    gales: "🏴󠁧󠁢󠁷󠁬󠁳󠁿",
  };

  function lerJSON(chave, alternativa) {
    try {
      const bruto = localStorage.getItem(chave);
      if (!bruto) return alternativa;
      const valor = JSON.parse(bruto);
      return valor === null || valor === undefined ? alternativa : valor;
    } catch {
      return alternativa;
    }
  }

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

  function fmtCompacto(valor) {
    const n = num(valor);
    if (!n) return "0";
    const abs = Math.abs(n);
    const sinal = n < 0 ? "-" : "";
    if (abs >= 1e9) return `${sinal}${abrev(abs / 1e9)} bi`;
    if (abs >= 1e6) return `${sinal}${abrev(abs / 1e6)}M`;
    if (abs >= 1e3) return `${sinal}${abrev(abs / 1e3)} mil`;
    return `${sinal}${fmt(abs)}`;
  }

  function abrev(valor) {
    return Number.isInteger(valor)
      ? String(valor)
      : valor.toLocaleString("pt-BR", { maximumFractionDigits: 1 });
  }

  function fmtMoeda(valor) {
    return `R$ ${fmtCompacto(valor)}`;
  }

  function escudo(clube) {
    if (window.FootMainEscudosJogador?.htmlEscudo) {
      return window.FootMainEscudosJogador.htmlEscudo(clube);
    }
    return `<span class="pj-escudo" aria-hidden="true">⚽</span>`;
  }

  function encontrarClube(id) {
    if (!id) return null;
    const lista = typeof CLUBES !== "undefined" && Array.isArray(CLUBES) ? CLUBES : [];
    return (
      lista.find((clube) => clube.id === id || clube.nome === id) || {
        id,
        nome: id,
      }
    );
  }

  function encontrarSelecao(id) {
    if (!id) return null;
    const lista =
      typeof SELECOES !== "undefined" && Array.isArray(SELECOES) ? SELECOES : [];
    return (
      lista.find((selecao) => selecao.id === id || selecao.nome === id) || {
        id,
        nome: id,
      }
    );
  }

  function somarEstatisticas(lista) {
    const chaves = [
      "jogos",
      "gols",
      "assistencias",
      "minutosJogados",
      "partidasCompletas",
      "amarelos",
      "vermelhos",
      "motm",
      "driblesCompletos",
      "desarmes",
      "defesas",
      "jogadasCriadas",
      "jogosClube",
      "golsClube",
      "assistenciasClube",
      "jogosSelecao",
      "golsSelecao",
      "assistenciasSelecao",
    ];
    const total = {};
    chaves.forEach((chave) => (total[chave] = 0));
    lista.forEach((item) => {
      if (!item) return;
      chaves.forEach((chave) => {
        total[chave] += num(item[chave]);
      });
    });
    return total;
  }

  function cartao(titulo, nota, conteudo) {
    return `<section class="pj-cartao">
      <div class="pj-cartao__topo">
        <h2 class="pj-cartao__titulo">${escapar(titulo)}</h2>
        ${nota ? `<span class="pj-cartao__nota">${escapar(nota)}</span>` : ""}
      </div>
      ${conteudo}
    </section>`;
  }

  function metrica(valor, rotulo) {
    return `<div class="pj-metrica">
      <span class="pj-metrica__valor">${escapar(valor)}</span>
      <span class="pj-metrica__rotulo">${escapar(rotulo)}</span>
    </div>`;
  }

  function barra(valor, maximo = 99) {
    const pct = Math.max(0, Math.min(100, (num(valor) / maximo) * 100));
    return `<div class="pj-barra"><span class="pj-barra__preenchimento" style="width:${pct.toFixed(1)}%"></span></div>`;
  }

  function graficoEvolucao(pontos) {
    const valores = pontos.map((ponto) => num(ponto.overall)).filter((v) => v > 0);
    if (valores.length < 2) return "";
    const min = Math.max(0, Math.min(...valores) - 4);
    const max = Math.min(99, Math.max(...valores) + 4);
    const intervalo = Math.max(1, max - min);
    const largura = 520;
    const altura = 130;
    const margemX = 16;
    const margemY = 16;
    const coords = pontos
      .filter((ponto) => num(ponto.overall) > 0)
      .map((ponto, indice, arr) => {
        const x =
          arr.length === 1
            ? largura / 2
            : margemX + (indice / (arr.length - 1)) * (largura - margemX * 2);
        const y =
          altura -
          margemY -
          ((num(ponto.overall) - min) / intervalo) * (altura - margemY * 2);
        return { x, y, ponto };
      });
    const linha = coords
      .map((c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(1)},${c.y.toFixed(1)}`)
      .join(" ");
    const area = `${linha} L${coords[coords.length - 1].x.toFixed(1)},${altura} L${coords[0].x.toFixed(1)},${altura} Z`;
    const circulos = coords
      .map(
        (c) =>
          `<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="3.5" fill="var(--clean-green)"><title>${escapar(c.ponto.ano)}: ${escapar(c.ponto.overall)}</title></circle>`,
      )
      .join("");
    return `<svg class="pj-grafico" viewBox="0 0 ${largura} ${altura}" role="img" aria-label="Evolução do overall ao longo das temporadas">
      <path d="${area}" fill="rgba(74, 222, 128, .12)"></path>
      <path d="${linha}" fill="none" stroke="var(--clean-green)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"></path>
      ${circulos}
    </svg>`;
  }

  function agregarPorClube(historico) {
    const mapa = new Map();
    historico.forEach((temporada) => {
      if (!temporada) return;
      const id = temporada.clube || "";
      const chave = id || "__sem_clube__";
      if (!mapa.has(chave)) {
        const clube = id ? encontrarClube(id) : null;
        mapa.set(chave, {
          id: clube?.id || id,
          nome: clube?.nome || (id ? "Clube" : "Sem clube"),
          anos: [],
          temporadas: 0,
          jogos: 0,
          gols: 0,
          assistencias: 0,
          titulos: 0,
        });
      }
      const reg = mapa.get(chave);
      reg.temporadas += 1;
      if (num(temporada.ano) > 0) reg.anos.push(num(temporada.ano));
      reg.jogos += num(temporada.jogosClube ?? temporada.jogos);
      reg.gols += num(temporada.golsClube ?? temporada.gols);
      reg.assistencias += num(temporada.assistenciasClube ?? temporada.assistencias);
      reg.titulos += Array.isArray(temporada.trofeusClube)
        ? temporada.trofeusClube.length
        : Array.isArray(temporada.trofeusColetivos)
          ? temporada.trofeusColetivos.length
          : 0;
    });
    return [...mapa.values()].sort((a, b) =>
      a.anos.length && b.anos.length
        ? Math.min(...a.anos) - Math.min(...b.anos)
        : 0,
    );
  }

  function linhaClube(registro) {
    const periodo = registro.anos.length
      ? registro.anos[0] === registro.anos[registro.anos.length - 1]
        ? `${registro.anos[0]}`
        : `${registro.anos[0]}–${registro.anos[registro.anos.length - 1]}`
      : "—";
    return `<tr>
      <th scope="row"><span class="pj-clube-nome">${escudo({ id: registro.id, nome: registro.nome })}${escapar(registro.nome)}</span></th>
      <td>${periodo}</td>
      <td class="num">${registro.temporadas}</td>
      <td class="num">${fmt(registro.jogos)}</td>
      <td class="num">${fmt(registro.gols)}</td>
      <td class="num">${fmt(registro.assistencias)}</td>
      <td class="num">${fmt(registro.titulos)}</td>
    </tr>`;
  }

  function listaTrofeus(historico) {
    const itens = [];
    historico.forEach((temporada) => {
      const coletivos = Array.isArray(temporada.trofeusColetivos)
        ? temporada.trofeusColetivos
        : [];
      const individuais = Array.isArray(temporada.trofeusIndividuais)
        ? temporada.trofeusIndividuais
        : [];
      coletivos.forEach((trofeu) => {
        const nome =
          typeof trofeu === "string"
            ? trofeu
            : trofeu?.nome || trofeu?.titulo || "Título coletivo";
        itens.push({ ano: temporada.ano, nome, tipo: "Coletivo" });
      });
      individuais.forEach((trofeu) => {
        const nome =
          typeof trofeu === "string"
            ? trofeu
            : trofeu?.nome || trofeu?.titulo || "Prêmio individual";
        itens.push({ ano: temporada.ano, nome, tipo: "Individual" });
      });
    });
    if (!itens.length) return null;
    const recentes = itens.slice(-16).reverse();
    const coletivos = recentes.filter((item) => item.tipo === "Coletivo").length;
    const individuais = recentes.filter((item) => item.tipo === "Individual").length;
    return `<div class="pj-trofeus" data-trofeus>
      <div class="pj-trofeus__filtros" role="group" aria-label="Filtrar troféus">
        <button type="button" class="pj-filtro-chip is-ativo" data-filtro-trofeu="todos" aria-pressed="true">Todos <span>${recentes.length}</span></button>
        <button type="button" class="pj-filtro-chip" data-filtro-trofeu="Coletivo" aria-pressed="false">Coletivos <span>${coletivos}</span></button>
        <button type="button" class="pj-filtro-chip" data-filtro-trofeu="Individual" aria-pressed="false">Individuais <span>${individuais}</span></button>
      </div>
      <div class="pj-trofeus__lista">${recentes
        .map(
          (item) =>
            `<div class="pj-trofeu" data-tipo="${escapar(item.tipo)}"><span>${item.tipo === "Individual" ? "🌟" : "🏆"} ${escapar(item.nome)} <small>(${escapar(item.tipo)})</small></span><span class="pj-trofeu__ano">${escapar(item.ano)}</span></div>`,
        )
        .join("")}</div>
    </div>`;
  }

  function montarFiltroTrofeus() {
    const painel = document.querySelector("[data-trofeus]");
    if (!painel) return;
    const botoes = [...painel.querySelectorAll("[data-filtro-trofeu]")];
    const itens = [...painel.querySelectorAll(".pj-trofeu")];
    botoes.forEach((botao) => {
      botao.addEventListener("click", () => {
        const alvo = botao.dataset.filtroTrofeu;
        botoes.forEach((b) => {
          const ativo = b === botao;
          b.classList.toggle("is-ativo", ativo);
          b.setAttribute("aria-pressed", String(ativo));
        });
        itens.forEach((item) => {
          item.hidden = alvo !== "todos" && item.dataset.tipo !== alvo;
        });
      });
    });
  }

  function vazio() {
    return `<div class="pj-vazio">
      <div class="pj-vazio__icone" aria-hidden="true">⚽</div>
      <h1>Ainda não há um jogador ativo</h1>
      <p>Crie uma carreira ou continue uma das suas carreiras salvas para acompanhar aqui o overall, as participações e toda a sua história no FootMain.</p>
      <a class="pj-botao" href="inicio.html" data-transicao data-transicao-texto="Carregando tela inicial...">Ir para a tela inicial</a>
    </div>`;
  }

  function renderizar() {
    const container = document.getElementById("pj-conteudo");
    if (!container) return;

    const carreira = lerJSON(CHAVE_CARREIRA, null);
    const historicoBruto = lerJSON(CHAVE_TEMPORADAS, []);
    const historico = Array.isArray(historicoBruto) ? historicoBruto : [];
    const estado = lerJSON(CHAVE_JJA, null);

    const emAndamento =
      estado &&
      estado.salvaOficialmente !== true &&
      (estado.estatisticas || estado.overall);

    const nome = String(
      estado?.nome || carreira?.nome || historico[historico.length - 1]?.nome || "",
    ).trim();

    if (!nome || (!historico.length && !emAndamento && !carreira)) {
      container.innerHTML = vazio();
      return;
    }

    const ultima = historico[historico.length - 1] || null;
    const temporadaAtiva = emAndamento
      ? {
          ano: estado.ano,
          clube: estado.clubeId || ultima?.clube || carreira?.clube,
          overall: estado.overall || ultima?.overall,
          atributos: estado.atributos || ultima?.atributos,
          estatisticas: estado.estatisticas || {},
          trofeusColetivos: estado.trofeusColetivos || [],
          trofeusIndividuais: estado.trofeusIndividuais || [],
        }
      : ultima;

    const overallAtual = num(
      temporadaAtiva?.overall || ultima?.overall || carreira?.overall,
    );
    const potencial = Math.max(overallAtual, num(carreira?.potencial) || 99);
    const idade = num(estado?.idade || carreira?.idade || ultima?.idade);
    const posicao =
      estado?.posicao ||
      carreira?.posicaoClube ||
      carreira?.posicao ||
      ultima?.posicao ||
      "—";
    const clubeId =
      estado?.clubeId || carreira?.clube || ultima?.clube || "";
    const clube = encontrarClube(clubeId);
    const selecaoId = carreira?.nacionalidade || "";
    const selecao = encontrarSelecao(selecaoId);
    const bandeira = BANDEIRAS[selecaoId] || "";

    const statusAnos = historico.filter((t) => t.clube === clubeId).length;
    const statusTitulos = historico
      .filter((t) => t.clube === clubeId)
      .reduce((soma, t) => soma + (t.trofeusColetivos || []).length, 0);
    let statusChave = "jogador";
    if (statusAnos >= 15 && statusTitulos >= 10) statusChave = "camisa-aposentada";
    else if (statusAnos >= 10 || (statusAnos >= 7 && statusTitulos >= 5))
      statusChave = "lenda";
    else if (statusAnos >= 5 || statusTitulos >= 3) statusChave = "idolo";

    const statusElenco = Array.isArray(estado?.elenco)
      ? estado.elenco.find(
          (jogador) =>
            jogador?.ehUsuario ||
            jogador?.usuario ||
            String(jogador?.nome || "").trim() === nome,
        )
      : null;

    const estatAtual = temporadaAtiva?.estatisticas || {};
    const totaisConcluidos = somarEstatisticas(
      historico.map((t) => ({ ...t, ...(t.estatisticas || {}) })),
    );
    const totais = somarEstatisticas([totaisConcluidos, estatAtual]);

    const atributos = temporadaAtiva?.atributos || ultima?.atributos || {};
    const atributosLinhas = Object.entries(ATRIBUTOS_NOMES)
      .filter(([chave]) => num(atributos[chave]) > 0)
      .map(
        ([chave, rotulo]) => `<div class="pj-atributo">
          <div class="pj-atributo__topo"><span>${escapar(rotulo)}</span><span class="pj-atributo__valor">${fmt(atributos[chave])}</span></div>
          ${barra(atributos[chave])}
        </div>`,
      )
      .join("");

    const pontosEvolucao = [
      ...historico.map((t) => ({ ano: t.ano, overall: t.overall })),
      ...(emAndamento && overallAtual
        ? [{ ano: `${estado.ano || "Atual"} (em andamento)`, overall: overallAtual }]
        : []),
    ];
    const primeiroOver = num(historico[0]?.overall);
    const variacaoOver = primeiroOver && overallAtual ? overallAtual - primeiroOver : 0;
    const faixa = idade < 23 ? "Em formação" : idade < 29 ? "Auge" : idade < 33 ? "Maturidade" : "Veterano";
    const pctPotencial =
      potencial > 0 ? Math.round((overallAtual / potencial) * 100) : 0;

    const clubes = agregarPorClube(historico);
    const selecaoStats = historico.reduce(
      (acc, t) => ({
        jogos: acc.jogos + num(t.jogosSelecao),
        gols: acc.gols + num(t.golsSelecao),
        assistencias: acc.assistencias + num(t.assistenciasSelecao),
        titulos:
          acc.titulos +
          (Array.isArray(t.trofeusSelecao) ? t.trofeusSelecao.length : 0),
        tem: acc.tem || num(t.jogosSelecao) > 0,
      }),
      { jogos: 0, gols: 0, assistencias: 0, titulos: 0, tem: false },
    );

    const reputacao = num(carreira?.reputacaoGeral);
    const valorMercado = num(ultima?.valorMercado || estado?.valorMercado);
    const salario = num(carreira?.salarioAtual || ultima?.salario);
    const saldo = num(carreira?.saldo);
    const contrato = num(carreira?.anosContratoRestantes);
    const confianca = num(carreira?.confiancaClube);
    const trofeus = listaTrofeus(historico);

    const tags = [
      clube
        ? `<span class="pj-tag pj-tag--destaque">${escudo(clube)}${escapar(clube.nome)}</span>`
        : "",
      selecao
        ? `<span class="pj-tag">${bandeira ? `${bandeira} ` : ""}${escapar(selecao.nome)}</span>`
        : "",
      statusElenco?.statusElenco === "titular"
        ? `<span class="pj-tag pj-tag--destaque">Titular</span>`
        : statusElenco?.statusElenco
          ? `<span class="pj-tag">${statusElenco.statusElenco === "reserva" ? "Reserva" : escapar(statusElenco.statusElenco)}</span>`
          : "",
      `<span class="pj-tag">${escapar(STATUS_CLUDE[statusChave])}</span>`,
      num(carreira?.camisa) > 0
        ? `<span class="pj-tag">Camisa ${fmt(carreira.camisa)}</span>`
        : "",
    ]
      .filter(Boolean)
      .join("");

    const heroTags = tags
      ? `<div class="pj-tags">${tags}</div>`
      : "";

    const identidade = `<section class="pj-cartao">
      <div class="pj-hero">
        <div class="pj-avatar" aria-hidden="true">${escapar(nome.charAt(0).toUpperCase() || "J")}</div>
        <div class="pj-identidade">
          <span class="pj-sobretitulo">Meu jogador · ${idade > 0 ? `${fmt(idade)} anos` : "Carreira"}</span>
          <h1 class="pj-nome">${escapar(nome)}</h1>
          <div class="pj-meta">
            <span>${escapar(posicao)}</span>
            <span>·</span>
            <span>${emAndamento ? `Temporada ${escapar(estado.ano || "atual")}` : historico.length ? `${fmt(historico[0].ano)}–${fmt(ultima.ano)}` : "Carreira"}</span>
          </div>
        </div>
      </div>
      ${heroTags}
    </section>`;

    const cartaoOver = cartao(
      "Overall",
      `Potencial ${fmt(potencial)} · ${faixa}`,
      `<div class="pj-over">
        <div class="pj-over__numero">${overallAtual > 0 ? fmt(overallAtual) : "—"}</div>
        <div class="pj-over__info">
          <span class="pj-over__rotulo">Over atual</span>
          <span class="pj-over__detalhe">${
            variacaoOver !== 0
              ? `${variacaoOver > 0 ? "+" : ""}${fmt(variacaoOver)} desde a estreia`
              : "Evolução ao longo da carreira"
          }</span>
          <div class="pj-barra"><span class="pj-barra__preenchimento" style="width:${pctPotencial}%"></span></div>
          <span class="pj-over__detalhe">${pctPotencial}% do potencial</span>
        </div>
      </div>
      ${graficoEvolucao(pontosEvolucao)}`,
    );

    const participacoes = cartao(
      emAndamento ? "Participações na temporada" : "Participações na última temporada",
      emAndamento ? "Em andamento" : `Temporada ${escapar(ultima?.ano || "—")}`,
      `<div class="pj-metricas">
        ${metrica(fmt(estatAtual.jogos ?? estatAtual.jogosClube), "Jogos")}
        ${metrica(fmt(estatAtual.gols ?? estatAtual.golsClube), "Gols")}
        ${metrica(fmt(estatAtual.assistencias ?? estatAtual.assistenciasClube), "Assistências")}
        ${metrica(`${Math.round(num(estatAtual.minutosJogados))}`, "Minutos")}
        ${metrica(fmt(estatAtual.motm), "Homem do jogo")}
        ${metrica(fmt(estatAtual.partidasCompletas), "Partidas completas")}
        ${metrica(fmt(estatAtual.amarelos), "Amarelos")}
        ${metrica(fmt(estatAtual.vermelhos), "Vermelhos")}
      </div>`,
    );

    const totaisHtml = cartao(
      "Totais da carreira",
      `${historico.length} ${historico.length === 1 ? "temporada concluída" : "temporadas concluídas"}${emAndamento ? " + temporada atual" : ""}`,
      `<div class="pj-metricas">
        ${metrica(fmt(totais.jogos), "Jogos")}
        ${metrica(fmt(totais.gols), "Gols")}
        ${metrica(fmt(totais.assistencias), "Assistências")}
        ${metrica(fmt(totais.motm), "Homem do jogo")}
        ${metrica(fmt(totais.driblesCompletos), "Dribles")}
        ${metrica(fmt(totais.desarmes), "Desarmes")}
        ${metrica(fmt(totais.defesas), "Defesas")}
        ${metrica(fmt(totais.jogadasCriadas), "Jogadas criadas")}
      </div>`,
    );

    const atributosHtml = cartao(
      "Atributos",
      "Ficha do jogador",
      atributosLinhas
        ? `<div class="pj-atributos">${atributosLinhas}</div>`
        : `<p class="pj-over__detalhe">Atributos aparecem após a primeira temporada.</p>`,
    );

    const financeiro = cartao(
      "Mercado, finanças e contrato",
      "Situação atual",
      `<div class="pj-metricas">
        ${metrica(fmt(reputacao), "Reputação")}
        ${valorMercado > 0 ? metrica(fmtMoeda(valorMercado), "Valor de mercado") : ""}
        ${salario > 0 ? metrica(fmtMoeda(salario), "Salário") : ""}
        ${metrica(fmtMoeda(saldo), "Saldo")}
        ${contrato > 0 ? metrica(`${fmt(contrato)} ${contrato === 1 ? "ano" : "anos"}`, "Contrato") : ""}
      </div>
      <p class="pj-over__detalhe" style="margin-top:12px">Confiança no clube: ${fmt(confianca)} / 10</p>`,
    );

    const tabelaClubes =
      clubes.length || selecaoStats.tem
        ? cartao(
            "Resumo por clube",
            "Estilo FIFA / PES",
            `<div class="pj-tabela-scroll"><table class="pj-tabela">
              <thead><tr>
                <th scope="col">Clube</th><th scope="col">Período</th>
                <th scope="col" class="num">Temp.</th><th scope="col" class="num">Jogos</th>
                <th scope="col" class="num">Gols</th><th scope="col" class="num">Assist.</th>
                <th scope="col" class="num">Títulos</th>
              </tr></thead>
              <tbody>
                ${clubes.map(linhaClube).join("")}
                ${
                  selecaoStats.tem
                    ? `<tr>
                        <th scope="row"><span class="pj-clube-nome"><span class="pj-sigla">🌍</span>Seleção</span></th>
                        <td>—</td>
                        <td class="num">—</td>
                        <td class="num">${fmt(selecaoStats.jogos)}</td>
                        <td class="num">${fmt(selecaoStats.gols)}</td>
                        <td class="num">${fmt(selecaoStats.assistencias)}</td>
                        <td class="num">${fmt(selecaoStats.titulos)}</td>
                      </tr>`
                    : ""
                }
              </tbody>
            </table></div>`,
          )
        : "";

    const conquistas = cartao(
      "Títulos e conquistas",
      trofeus ? "Sala de troféus" : "Ainda sem títulos",
      trofeus || `<p class="pj-over__detalhe">Seus títulos coletivos e prêmios individuais aparecem aqui.</p>`,
    );

    const historicoCompleto = window.FootMainHistoricoJogador
      ? window.FootMainHistoricoJogador.html(carreira, historico)
      : "";

    container.innerHTML = `
      ${identidade}
      <div class="pj-grade pj-grade--hero">${cartaoOver}${atributosHtml}</div>
      <div class="pj-grade">${participacoes}${totaisHtml}</div>
      ${financeiro}
      ${tabelaClubes}
      ${historicoCompleto}
      ${conquistas}
    `;

    window.FootMainHistoricoJogador?.montarEventos();
    montarFiltroTrofeus();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", renderizar);
  } else {
    renderizar();
  }
})();
