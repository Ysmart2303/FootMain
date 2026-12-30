const STORAGE_KEY = "footmain_temporadas";
const STORAGE_KEY_RANKING = "footmain_ranking";
const ANO_BASE_COPA_DO_MUNDO_SELECOES = 2002;
const ANO_BASE_EVENTOS_SELECOES = 2004;
const CICLO_COPA_DO_MUNDO_SELECOES = 4;
const STORAGE_KEY_CARREIRA_ATUAL = "footmain_carreira_atual";
const REGIOES_SELECOES = {
  africa: "África",
  americaNorte: "América do Norte",
  americaSul: "América do Sul",
  asia: "Ásia",
  europa: "Europa",
  oceania: "Oceania",
};

const OVERALL_PADRAO = 50;
let footmainLoadingOverlay = null;
let cacheMetricasCarreira = new WeakMap();
const desempenhoFootMain = new Map();
// A coleta usa apenas performance.now() e acumula contadores em memória.
// Mantê-la ligada por padrão permite detectar regressões sem instrumentação manual.
let medicaoDesempenhoHabilitada = true;
let workerAnaliseCarreiras = null;
let proximoIdCalculoCarreira = 0;
let versaoRenderizacaoRecordes = 0;
let chaveCacheRecordes = null;
let cacheRecordesCalculados = null;
const calculosCarreiraPendentes = new Map();
let cacheHistoricoRaw;
let cacheHistoricoNormalizado = null;
const stackModais = [];

function invalidarCacheRecordes() {
  versaoRenderizacaoRecordes += 1;
  chaveCacheRecordes = null;
  cacheRecordesCalculados = null;
}

window.addEventListener("storage", (evento) => {
  if (
    evento.key === STORAGE_KEY ||
    evento.key === STORAGE_KEY_RANKING ||
    evento.key === null
  ) {
    invalidarCacheRecordes();
  }
});

function encerrarWorkerAnaliseCarreiras(erro) {
  workerAnaliseCarreiras?.terminate();
  workerAnaliseCarreiras = null;
  for (const [id, pendente] of calculosCarreiraPendentes) {
    calculosCarreiraPendentes.delete(id);
    pendente.reject(erro);
  }
}

function calcularRecordesNoWorker(carreiras) {
  return new Promise((resolver, rejeitar) => {
    if (typeof Worker === "undefined") {
      rejeitar(new Error("Este navegador não oferece suporte a Web Workers."));
      return;
    }

    let id;
    try {
      if (!workerAnaliseCarreiras) {
        workerAnaliseCarreiras = new Worker(
          "js/otimizacao/career-analysis-worker.js",
        );
        workerAnaliseCarreiras.addEventListener("message", (evento) => {
          const mensagem = evento.data;
          const pendente = calculosCarreiraPendentes.get(mensagem?.id);
          if (!pendente) return;
          calculosCarreiraPendentes.delete(mensagem.id);
          if (mensagem.erro) {
            pendente.reject(new Error(mensagem.erro));
          } else if (Array.isArray(mensagem.recordes)) {
            pendente.resolve(mensagem.recordes);
          } else {
            pendente.reject(
              new Error("O Worker retornou um resultado de recordes inválido."),
            );
          }
        });
        workerAnaliseCarreiras.addEventListener("error", (evento) => {
          const erro =
            evento.error ||
            new Error(evento.message || "Falha no Worker de análise.");
          console.error("[FootMain] Falha no Worker de análise.", erro);
          encerrarWorkerAnaliseCarreiras(erro);
        });
        workerAnaliseCarreiras.addEventListener("messageerror", () => {
          const erro = new Error(
            "Não foi possível ler a resposta do Worker de análise.",
          );
          console.error("[FootMain] Resposta inválida do Worker.", erro);
          encerrarWorkerAnaliseCarreiras(erro);
        });
      }

      id = ++proximoIdCalculoCarreira;
      calculosCarreiraPendentes.set(id, {
        resolve: resolver,
        reject: rejeitar,
      });
      workerAnaliseCarreiras.postMessage({
        id,
        tipo: "calcular-recordes",
        carreiras,
      });
    } catch (erro) {
      if (id !== undefined) calculosCarreiraPendentes.delete(id);
      rejeitar(erro);
    }
  });
}

function medirEtapaFootMain(etapa, operacao) {
  if (!medicaoDesempenhoHabilitada) return operacao();
  const inicio = performance.now();
  try {
    return operacao();
  } finally {
    const duracao = performance.now() - inicio;
    const registro = desempenhoFootMain.get(etapa) || {
      chamadas: 0,
      totalMs: 0,
      maxMs: 0,
    };
    registro.chamadas += 1;
    registro.totalMs += duracao;
    registro.maxMs = Math.max(registro.maxMs, duracao);
    desempenhoFootMain.set(etapa, registro);
  }
}

window.FootMainPerformance = {
  start: (etapa) => {
    if (!medicaoDesempenhoHabilitada) return () => {};
    const inicio = performance.now();
    return () => {
      const duracao = performance.now() - inicio;
      const registro = desempenhoFootMain.get(etapa) || {
        chamadas: 0,
        totalMs: 0,
        maxMs: 0,
      };
      registro.chamadas += 1;
      registro.totalMs += duracao;
      registro.maxMs = Math.max(registro.maxMs, duracao);
      desempenhoFootMain.set(etapa, registro);
    };
  },
  enable: (habilitado = true) => {
    medicaoDesempenhoHabilitada = habilitado;
  },
  snapshot: () =>
    Object.fromEntries(
      [...desempenhoFootMain].map(([etapa, registro]) => [
        etapa,
        { ...registro },
      ]),
    ),
  report: () => {
    const dados = window.FootMainPerformance.snapshot();
    console.table(
      Object.entries(dados).map(([etapa, registro]) => ({
        etapa,
        chamadas: registro.chamadas,
        totalMs: Number(registro.totalMs.toFixed(2)),
        mediaMs: Number((registro.totalMs / registro.chamadas).toFixed(2)),
        maxMs: Number(registro.maxMs.toFixed(2)),
      })),
    );
    return dados;
  },
  reset: () => desempenhoFootMain.clear(),
};

async function mostrarCarregamentoFootMain(texto = "Processando...") {
  if (!footmainLoadingOverlay) {
    footmainLoadingOverlay = document.createElement("div");
    footmainLoadingOverlay.className = "footmain-loading-overlay";
    footmainLoadingOverlay.hidden = true;
    footmainLoadingOverlay.setAttribute("role", "status");
    footmainLoadingOverlay.setAttribute("aria-live", "polite");
    footmainLoadingOverlay.setAttribute("aria-busy", "true");
    footmainLoadingOverlay.innerHTML = `
      <div class="footmain-loading-spinner" aria-hidden="true"></div>
      <p class="footmain-loading-texto"></p>`;
    document.body.append(footmainLoadingOverlay);
  }
  footmainLoadingOverlay.querySelector(".footmain-loading-texto").textContent =
    texto;
  footmainLoadingOverlay.hidden = false;
  await new Promise((resolver) => requestAnimationFrame(() => resolver()));
}

function atualizarCarregamentoFootMain(texto) {
  const textoEl = footmainLoadingOverlay?.querySelector(
    ".footmain-loading-texto",
  );
  if (textoEl) textoEl.textContent = texto;
}

function cederControleFootMain() {
  return new Promise((resolver) => {
    if (document.visibilityState === "hidden") {
      setTimeout(resolver, 0);
      return;
    }
    requestAnimationFrame(resolver);
  });
}

function ocultarCarregamentoFootMain() {
  if (footmainLoadingOverlay) footmainLoadingOverlay.hidden = true;
}

async function aguardarCarregamentosFootMain() {
  while (
    [...document.querySelectorAll(".footmain-loading-overlay")].some(
      (overlay) => !overlay.hidden,
    )
  ) {
    await new Promise((resolver) => requestAnimationFrame(resolver));
  }
}

window.aguardarCarregamentosFootMain = aguardarCarregamentosFootMain;

const LIGAS_NACIONAIS_BASE = {
  espanha: "La Liga",
  argentina: "Argentine Primera División",
  franca: "Ligue 1",
  inglaterra: "Premier League",
  portugal: "Primeira Liga",
  brasil: "Brasileirão",
  holanda: "Eredivisie",
  belgica: "Belgian Pro League",
  alemanha: "Bundesliga",
  italia: "Serie A",
  colombia: "Colombian Primera A",
  uruguai: "Uruguayan Primera División",
  suica: "Swiss Super League",
  japao: "J1 League",
  mexico: "Liga MX",
  estadosUnidos: "MLS",
  noruega: "Norwegian Eliteserien",
  dinamarca: "Danish Superliga",
  austria: "Austrian Bundesliga",
  equador: "Ecuadorian Serie A",
  chile: "Chilean Primera División",
  canada: "MLS",
  coreiaDoSul: "K League 1",
  arabiaSaudita: "Saudi Pro League",
  egito: "Egyptian Premier League",
  africaDoSul: "South African Premier Division",
  australia: "Australian A-League",
  china: "Chinese Super League",
  marrocos: "Moroccan Botola",
  paraguai: "Paraguayan Primera División",
};

function embaralharClubesBase(clubes) {
  const resultado = [...clubes];
  for (let indice = resultado.length - 1; indice > 0; indice--) {
    const outroIndice = Math.floor(Math.random() * (indice + 1));
    [resultado[indice], resultado[outroIndice]] = [
      resultado[outroIndice],
      resultado[indice],
    ];
  }
  return resultado;
}

function obterClubesProfissionaisDaLigaBase(idPais) {
  const ligaNacional = LIGAS_NACIONAIS_BASE[idPais];
  if (!ligaNacional) return [];
  return CLUBES.filter(
    (clube) => clube.tipo !== "base" && clube.liga === ligaNacional,
  );
}

const CLUBES_BASE = SELECOES.flatMap((selecao) => {
  let clubesProfissionais = obterClubesProfissionaisDaLigaBase(selecao.id);
  if (!clubesProfissionais.length) {
    const paisesDaRegiao = SELECOES.filter(
      (pais) =>
        pais.id !== selecao.id &&
        pais.regiao === selecao.regiao &&
        obterClubesProfissionaisDaLigaBase(pais.id).length > 0,
    );
    if (paisesDaRegiao.length) {
      const paisSorteado =
        paisesDaRegiao[Math.floor(Math.random() * paisesDaRegiao.length)];
      clubesProfissionais = obterClubesProfissionaisDaLigaBase(
        paisSorteado.id,
      );
    }
  }
  clubesProfissionais = embaralharClubesBase(clubesProfissionais);
  const quantidadeBases = Math.max(8, clubesProfissionais.length);
  return Array.from({ length: quantidadeBases }, (_, indice) => {
    const clubePrincipal = clubesProfissionais[indice] || null;
    return {
      id: `base-${selecao.id}-${indice + 1}`,
      nome: clubePrincipal
        ? `${clubePrincipal.nome} Sub-20`
        : `${selecao.nome} - Base ${indice + 1}`,
      liga: "Copinha",
      tipo: "base",
      nacionalidade: selecao.id,
      clubePrincipal: clubePrincipal?.id || "",
      disponivelEscolha: indice < 3,
    };
  });
});

CLUBES.push(...CLUBES_BASE);

// Índices estáticos: evitam buscas lineares em pontos repetidos da simulação.
// São referências aos mesmos objetos existentes, sem alterar dados ou aleatoriedade.
const MAPA_CLUBES = new Map();
const MAPA_SELECOES = new Map();
const BASES_POR_NACIONALIDADE = new Map();
const CLUBES_POR_LIGA = new Map();

[
  ...CLUBES,
  ...(typeof CLUBES_REGIONAIS !== "undefined" ? CLUBES_REGIONAIS : []),
].forEach((clube) => {
  if (clube?.id) MAPA_CLUBES.set(clube.id, clube);
});
SELECOES.forEach((selecao) => {
  if (selecao?.id) MAPA_SELECOES.set(selecao.id, selecao);
});
CLUBES_BASE.forEach((base) => {
  if (!BASES_POR_NACIONALIDADE.has(base.nacionalidade)) {
    BASES_POR_NACIONALIDADE.set(base.nacionalidade, []);
  }
  BASES_POR_NACIONALIDADE.get(base.nacionalidade).push(base);
});
CLUBES.forEach((clube) => {
  if (!clube?.liga) return;
  if (!CLUBES_POR_LIGA.has(clube.liga)) CLUBES_POR_LIGA.set(clube.liga, []);
  CLUBES_POR_LIGA.get(clube.liga).push(clube);
});

const POSICOES_POR_LIGA_CACHE = new Map();

window.FootMainIndexes = {
  clubes: MAPA_CLUBES,
  selecoes: MAPA_SELECOES,
  basesPorNacionalidade: BASES_POR_NACIONALIDADE,
  clubesPorLiga: CLUBES_POR_LIGA,
};

function obterBasesDaNacionalidade(nacionalidade) {
  return (BASES_POR_NACIONALIDADE.get(nacionalidade) || []).filter(
    (clube) => clube.disponivelEscolha,
  );
}

function obterClubesCopinhaDaNacionalidade(nacionalidade) {
  return BASES_POR_NACIONALIDADE.get(nacionalidade) || [];
}

function ehClubeBase(clubeId) {
  return obterClube(clubeId)?.tipo === "base";
}

function temporadaDaBase(temporada) {
  return (
    !!temporada && (temporada.base === true || ehClubeBase(temporada.clube))
  );
}

function jogadorMerecePromocaoDaBase(temporada) {
  if (!temporadaDaBase(temporada)) return false;
  const participacoes =
    (Number(temporada.golsClube ?? temporada.gols) || 0) +
    (Number(temporada.assistenciasClube ?? temporada.assistencias) || 0);
  const venceuCopinha =
    temporada.campeaoCopinha === true ||
    (temporada.trofeusColetivos || []).includes("Copinha");
  const destaqueCopinha =
    Number(temporada.motm) >= 2 ||
    participacoes >= 5 ||
    Number(temporada.overall) >= 75;
  return participacoes >= 10 || (venceuCopinha && destaqueCopinha);
}

function sortearClubeFracoDaLigaDaBase(clubeBaseId) {
  const clubeBase = CLUBES_BASE.find((clube) => clube.id === clubeBaseId);
  const clubeReferencia = obterClube(clubeBase?.clubePrincipal);
  if (!clubeReferencia) return null;
  const potencias = getConfig().clubes?.potencias || {};
  const clubesFracos = CLUBES.filter(
    (clube) => clube.tipo !== "base" && clube.liga === clubeReferencia.liga,
  )
    .sort(
      (a, b) =>
        (Number(potencias[a.id]) || 60) - (Number(potencias[b.id]) || 60),
    )
    .slice(0, 5);
  return clubesFracos[Math.floor(Math.random() * clubesFracos.length)] || null;
}

function obterOfertaBase(clube, temporadaAnterior = null) {
  return {
    ...clube,
    anosContrato: 1,
    valorMercado: 0,
    salarioProposto: 0,
    salarioAnterior: Number(temporadaAnterior?.salario) || 0,
    detalheContrato: "Contrato de base por 1 temporada",
  };
}

/* ========== Competições secundárias e estaduais ========== */

const ESTADUAIS_BRASIL = {
  // Carioca
  flamengo: "Carioca",
  fluminense: "Carioca",
  vasco: "Carioca",
  botafogo: "Carioca",
  "portuguesa-rj": "Carioca",
  bangu: "Carioca",
  madureira: "Carioca",
  "nova-iguacu": "Carioca",

  // Paulistão
  corinthians: "Paulistão",
  palmeiras: "Paulistão",
  "sao-paulo": "Paulistão",
  santos: "Paulistão",
  bragantino: "Paulistão",
  mirassol: "Paulistão",
  "portuguesa-sp": "Paulistão",
  ferroviaria: "Paulistão",
  "inter-limeira": "Paulistão",
  "xv-piracicaba": "Paulistão",
  "aguas-santa": "Paulistão",

  // Gauchão
  gremio: "Gauchão",
  internacional: "Gauchão",
  juventude: "Gauchão",
  ypiranga: "Gauchão",
  caxias: "Gauchão",
  "brasil-pelotas": "Gauchão",
  "sao-luiz": "Gauchão",
  "novo-hamburgo": "Gauchão",

  // Mineiro
  "atletico-mg": "Mineiro",
  cruzeiro: "Mineiro",
  tombense: "Mineiro",
  caldense: "Mineiro",
  "boa-esporte": "Mineiro",
  uberlandia: "Mineiro",
  "democrata-gv": "Mineiro",
  "villa-nova": "Mineiro",

  // Baianão
  bahia: "Baianão",
  vitoria: "Baianão",
  jacuipense: "Baianão",
  juazeirense: "Baianão",
  "vitoria-conquista": "Baianão",
  "atletico-alagoinhas": "Baianão",
  "barcelona-ilheus": "Baianão",
  jacobina: "Baianão",

  // Pernambucano
  sport: "Pernambucano",
  "santa-cruz": "Pernambucano",
  nautico: "Pernambucano",
  retro: "Pernambucano",
  "central-pe": "Pernambucano",
  salgueiro: "Pernambucano",
  petrolina: "Pernambucano",
  afogados: "Pernambucano",

  // Cearense
  fortaleza: "Cearense",
  ceara: "Cearense",
  "ferroviario-ce": "Cearense",
  floresta: "Cearense",
  icasa: "Cearense",
  "guarany-sobral": "Cearense",
  horizonte: "Cearense",
  "maracana-ce": "Cearense",
};

const LIGAS_EUROPA_FORTES = [
  "Premier League",
  "La Liga",
  "Serie A",
  "Bundesliga",
  "Ligue 1",
];
const LIGAS_EUROPA_MEDIAS = [
  "Primeira Liga",
  "Eredivisie",
  "Süper Lig",
  "Belgian Pro League",
  "Scottish Premiership",
  "Swiss Super League",
  "Austrian Bundesliga",
  "Russian Premier League",
  "Ukrainian Premier League",
  "Greek Super League",
];
const LIGAS_SUL_AMERICANAS = [
  "Brasileirão",
  "Argentine Primera División",
  "Colombian Primera A",
  "Chilean Primera División",
  "Uruguayan Primera División",
  "Ecuadorian Serie A",
  "Paraguayan Primera División",
];

function obterPosicaoClubeNaLiga(clubeId) {
  const clube = obterClube(clubeId);
  if (!clube) return 99;
  const cfg = getConfig();
  const clubesLiga = CLUBES.filter((c) => c.liga === clube.liga)
    .map((c) => ({
      id: c.id,
      forca: Number(cfg.clubes?.potencias?.[c.id]) || 60,
    }))
    .sort((a, b) => b.forca - a.forca);
  return Math.max(
    0,
    clubesLiga.findIndex((c) => c.id === clubeId),
  );
}

function determinarCompeticaoContinental(clubeId) {
  const clube = obterClube(clubeId);
  if (!clube) return { principal: null, secundaria: null };
  const posicao = obterPosicaoClubeNaLiga(clubeId);
  const liga = clube.liga;

  if (LIGAS_EUROPA_FORTES.includes(liga)) {
    if (posicao < 4) return { principal: "Champions League", secundaria: null };
    if (posicao < 8) return { principal: null, secundaria: "Europa League" };
    if (posicao < 12)
      return { principal: null, secundaria: "Conference League" };
    return { principal: null, secundaria: null };
  }
  if (LIGAS_EUROPA_MEDIAS.includes(liga)) {
    if (posicao < 2) return { principal: "Champions League", secundaria: null };
    if (posicao < 4) return { principal: null, secundaria: "Europa League" };
    if (posicao < 6)
      return { principal: null, secundaria: "Conference League" };
    return { principal: null, secundaria: null };
  }
  if (liga === "Brasileirão") {
    if (posicao < 6) return { principal: "Libertadores", secundaria: null };
    if (posicao < 12)
      return { principal: null, secundaria: "Copa Sul-Americana" };
    return { principal: null, secundaria: null };
  }
  if (LIGAS_SUL_AMERICANAS.includes(liga)) {
    if (posicao < 4) return { principal: "Libertadores", secundaria: null };
    if (posicao < 8)
      return { principal: null, secundaria: "Copa Sul-Americana" };
    return { principal: null, secundaria: null };
  }
  if (liga === "MLS" || liga === "Liga MX") {
    if (posicao < 4)
      return { principal: "CONCACAF Champions Cup", secundaria: null };
    return { principal: null, secundaria: null };
  }
  if (
    [
      "Saudi Pro League",
      "J1 League",
      "K League 1",
      "Chinese Super League",
    ].includes(liga)
  ) {
    if (posicao < 3)
      return { principal: "AFC Champions League", secundaria: null };
    if (posicao < 6)
      return { principal: null, secundaria: "AFC Champions League 2" };
    return { principal: null, secundaria: null };
  }
  if (
    [
      "Egyptian Premier League",
      "South African Premier Division",
      "Moroccan Botola",
    ].includes(liga)
  ) {
    if (posicao < 2)
      return { principal: "CAF Champions League", secundaria: null };
    if (posicao < 5)
      return { principal: null, secundaria: "CAF Confederation Cup" };
    return { principal: null, secundaria: null };
  }
  if (liga === "Australian A-League") {
    if (posicao < 2)
      return { principal: "AFC Champions League", secundaria: null };
    return { principal: null, secundaria: "AFC Champions League 2" };
  }
  return { principal: null, secundaria: null };
}

function calcularStatusClube(historico, clubeId) {
  if (!clubeId || !Array.isArray(historico))
    return { status: "jogador", anos: 0, titulos: 0 };
  const temporadas = historico.filter((t) => t.clube === clubeId);
  const anos = temporadas.length;
  const titulos = temporadas.reduce(
    (n, t) => n + (t.trofeusColetivos || []).length,
    0,
  );
  let status = "jogador";
  if (anos >= 15 && titulos >= 10) status = "camisa-aposentada";
  else if (anos >= 10 || (anos >= 7 && titulos >= 5)) status = "lenda";
  else if (anos >= 5 || titulos >= 3) status = "idolo";
  return { status, anos, titulos };
}

function obterStatusClubeTexto(status) {
  return (
    {
      "camisa-aposentada": "🏛️ Camisa Aposentada",
      lenda: "👑 Lenda do Clube",
      idolo: "⭐ Ídolo da Torcida",
      jogador: "Jogador",
    }[status] || "Jogador"
  );
}

const PESOS_OVERALL = {
  ata: {
    finalizacao: 0.35,
    drible: 0.22,
    velocidade: 0.18,
    passe: 0.15,
    fisico: 0.1,
  },
  me: {
    passe: 0.35,
    drible: 0.25,
    finalizacao: 0.15,
    velocidade: 0.15,
    fisico: 0.1,
  },
  zag: { defesa: 0.45, fisico: 0.3, passe: 0.15, velocidade: 0.1 },
  go: { reflexos: 0.5, fisico: 0.2, defesa: 0.2, passe: 0.1 },
};

function calcularOverall(posicao, atributos) {
  // Sem atributos? Cai no padrão. Nunca lança.
  if (!atributos || typeof atributos !== "object") {
    return OVERALL_PADRAO;
  }

  const pesos = PESOS_OVERALL[posicao] || PESOS_OVERALL.ata;
  let soma = 0;
  let total = 0;

  for (const chave in pesos) {
    const valor = Number(atributos[chave]);
    if (Number.isFinite(valor)) {
      soma += valor * pesos[chave];
      total += pesos[chave];
    }
  }

  if (total === 0) {
    return OVERALL_PADRAO;
  }

  const overall = Math.round(soma / total);
  return Math.max(1, Math.min(99, overall));
}

function calcularOverallComFamiliaridade(
  posicao,
  atributos,
  familiaridade = 100,
) {
  const valor = Number.isFinite(Number(familiaridade))
    ? Math.max(0, Math.min(100, Number(familiaridade)))
    : 100;
  return Math.max(
    1,
    Math.min(
      99,
      Math.round(calcularOverall(posicao, atributos) * (0.94 + 0.0006 * valor)),
    ),
  );
}

// Pontuação de desempenho por posição, compartilhada pelo motor rápido e pelo
// jogo a jogo. Todas as taxas são por jogo.
function calcularPontuacaoDesempenho(categoria, taxas = {}) {
  const n = (valor) => Number(valor) || 0;
  const gols = n(taxas.gols),
    assistencias = n(taxas.assistencias),
    desarmes = n(taxas.desarmes),
    defesas = n(taxas.defesas),
    semSofrer = n(taxas.jogosSemSofrer),
    passe = n(taxas.passe),
    drible = n(taxas.drible),
    reposicao = n(taxas.reposicao),
    vitorias = n(taxas.vitorias);
  if (categoria === "go") {
    return (
      defesas * 0.45 +
      semSofrer * 0.55 +
      reposicao * 0.25 +
      assistencias * 0.35 +
      vitorias * 0.18
    );
  }
  if (categoria === "zag") {
    return (
      desarmes * 0.35 +
      semSofrer * 0.45 +
      passe * 0.3 +
      (gols + assistencias) * 0.3 +
      vitorias * 0.18
    );
  }
  if (categoria === "me") {
    return (
      passe * 0.75 +
      drible * 0.45 +
      desarmes * 0.3 +
      assistencias * 0.55 +
      gols * 0.25 +
      vitorias * 0.18
    );
  }
  return (
    gols * 0.7 +
    assistencias * 0.55 +
    desarmes * 0.2 +
    drible * 0.65 +
    passe * 0.25 +
    vitorias * 0.18
  );
}

function obterClube(clubeId) {
  return MAPA_CLUBES.get(clubeId) || null;
}

function obterSelecao(selecaoId) {
  return MAPA_SELECOES.get(selecaoId) || null;
}

function obterClubeParaExibicao(clubeId) {
  return obterClube(clubeId);
}

// Escudos remotos: a identificação usa o país da liga e uma busca normalizada
// no índice de arquivos do repositório. Assim, "São Paulo", "Sao Paulo FC"
// e "São Paulo Futebol Clube" podem apontar para o mesmo arquivo.
const MAPA_PAIS_ESCUDOS_POR_LIGA = {
  "Premier League": "england",
  "La Liga": "spain",
  "Serie A": "italy",
  Bundesliga: "germany",
  "Ligue 1": "france",
  Brasileirão: "brazil",
  Paulistão: "brazil",
  Carioca: "brazil",
  Mineiro: "brazil",
  Gauchão: "brazil",
  Baianão: "brazil",
  Cearense: "brazil",
  Pernambucano: "brazil",
  "Primeira Liga": "portugal",
  Eredivisie: "netherlands",
  "Scottish Premiership": "scotland",
  "Belgian Pro League": "belgium",
  "Austrian Bundesliga": "austria",
  "Swiss Super League": "switzerland",
  "Süper Lig": "turkey",
  "Russian Premier League": "russia",
  "Ukrainian Premier League": "ukraine",
  "Argentine Primera División": "argentina",
  "Chilean Primera División": "chile",
  "Colombian Primera A": "colombia",
  "Ecuadorian Serie A": "ecuador",
  "Paraguayan Primera División": "paraguay",
  "Uruguayan Primera División": "uruguay",
  "Liga MX": "mexico",
  MLS: "usa",
  "Saudi Pro League": "saudi-arabia",
  "Chinese Super League": "china",
  "J1 League": "japan",
  "K League 1": "south-korea",
  "Australian A-League": "australia",
  "Greek Super League": "greece",
  "Egyptian Premier League": "egypt",
  "Moroccan Botola": "morocco",
  "South African Premier Division": "south-africa",
};

// Aliases para nomes que costumam variar entre bases de dados e repositórios.
// O identificador interno do FootMain é a chave, portanto renomear a equipe
// na interface não quebra o vínculo do escudo.
const ALIASES_ESCUDOS_CLUBES = {
  "sao-paulo": ["Sao Paulo FC", "Sao Paulo Futebol Clube"],
  santos: ["Santos FC", "Santos Futebol Clube"],
  flamengo: ["CR Flamengo", "Clube de Regatas do Flamengo"],
  palmeiras: ["SE Palmeiras", "Sociedade Esportiva Palmeiras"],
  corinthians: ["SC Corinthians Paulista", "Sport Club Corinthians Paulista"],
  gremio: ["Gremio FBPA", "Gremio Foot-Ball Porto Alegrense"],
  internacional: [
    "SC Internacional",
    "Sport Club Internacional",
    "Internacional RS",
  ],
  "atletico-mg": ["Atletico Mineiro", "Clube Atletico Mineiro", "Atletico-MG"],
  cruzeiro: ["Cruzeiro EC", "Cruzeiro Esporte Clube"],
  botafogo: ["Botafogo FR", "Botafogo de Futebol e Regatas"],
  vasco: ["Vasco da Gama", "CR Vasco da Gama"],
  fluminense: ["Fluminense FC", "Fluminense Football Club"],
  bahia: ["EC Bahia", "Esporte Clube Bahia"],
  fortaleza: ["Fortaleza EC", "Fortaleza Esporte Clube"],
  ceara: ["Ceara SC", "Ceara Sporting Club"],
  sport: ["Sport Recife", "Sport Club do Recife"],
  vitoria: ["EC Vitoria", "Esporte Clube Vitoria"],
  bragantino: ["Red Bull Bragantino", "RB Bragantino"],
  inter: ["Inter Milan", "Internazionale", "FC Internazionale Milano"],
  milan: ["AC Milan"],
  roma: ["AS Roma"],
  lazio: ["SS Lazio"],
  napoli: ["SSC Napoli"],
  juventus: ["Juventus FC"],
  "bayern-munich": ["Bayern Munich", "FC Bayern Munich", "Bayern Munchen"],
  "paris-saint-germain": ["PSG", "Paris SG"],
  "atletico-madrid": ["Atletico Madrid", "Atletico de Madrid"],
  "athletic-bilbao": ["Athletic Bilbao", "Athletic Club Bilbao"],
  tottenham: ["Tottenham Hotspur", "Spurs"],
  newcastle: ["Newcastle United FC"],
  "west-ham": ["West Ham United"],
  wolves: ["Wolverhampton Wanderers", "Wolves"],
  bournemouth: ["AFC Bournemouth"],
  brighton: ["Brighton and Hove Albion", "Brighton & Hove Albion"],
  "nottingham-forest": ["Nottingham Forest FC"],
  "manchester-city": ["Man City"],
  "manchester-united": ["Man United", "Man Utd"],
  barcelona: ["FC Barcelona"],
  "real-madrid": ["Real Madrid CF"],
  ajax: ["AFC Ajax"],
  porto: ["FC Porto", "Futebol Clube do Porto"],
  benfica: ["SL Benfica", "Sport Lisboa e Benfica"],
  "sporting-cp": ["Sporting CP", "Sporting Clube de Portugal"],
};

const CACHE_INDICE_ESCUDOS_POR_PAIS = new Map();
const CACHE_MAPA_ESCUDOS_POR_PAIS = new Map();
const PAISES_ESCUDOS_EM_RESOLUCAO = new Set();
const CACHE_ESCUDOS_GENERICOS = new Map();
const CACHE_CADASTRO_ESCUDOS_POR_ID = new Map();
const CACHE_ESCUDO_TEAMSPORTSDB = new Map();
const CACHE_ARVORE_ESCUDOS = { dados: null, requisicao: null };
const REPO_ESCUDOS_BASE =
  "https://raw.githubusercontent.com/JoseArroyave/football-logos/refs/heads/main/logos";
// Chave de teste pública do TheSportsDB, usada apenas como fonte alternativa
// quando o repositório de escudos não possui o clube. Pode ser trocada por uma
// chave própria sem alterar o restante do código.
const THESPORTSDB_CHAVE = "123";

function normalizarNomeParaEscudo(valor = "") {
  return String(valor)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(
      /\b(football club|soccer club|futebol clube|football|club|fc|sc|ec|ac|cf|sad)\b/g,
      " ",
    )
    .replace(/\s+/g, " ")
    .trim();
}

function obterUrlsDiretasEscudo(clube, pais) {
  if (!clube || !pais) return [];
  const nomes = [
    clube.nome,
    clube.id,
    ...(ALIASES_ESCUDOS_CLUBES[clube.id] || []),
  ].filter(Boolean);
  const arquivos = new Set();
  nomes.forEach((valor) => {
    const nome = String(valor)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/&/g, " and ")
      .replace(/[^a-zA-Z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "");
    if (!nome) return;
    arquivos.add(nome);
    const semSufixo = nome.replace(/_(?:FC|SC|EC|AC|CF|SAD)$/i, "");
    if (semSufixo !== nome) arquivos.add(semSufixo);
    else arquivos.add(`${nome}_FC`);
  });
  return [...arquivos].map(
    (arquivo) =>
      `${REPO_ESCUDOS_BASE}/${encodeURIComponent(pais)}/${encodeURIComponent(arquivo)}.svg`,
  );
}

function resolverFallbackEscudo(imagem) {
  let candidatos = [];
  try {
    candidatos = JSON.parse(imagem.dataset.escudoCandidatos || "[]");
  } catch (erro) {
    console.error("[FootMain] Não foi possível ler candidatos de escudos:", erro);
    candidatos = [];
  }
  const proximo = Number(imagem.dataset.escudoCandidatoIndice ?? 0) + 1;
  if (proximo < candidatos.length) {
    imagem.dataset.escudoCandidatoIndice = String(proximo);
    imagem.src = candidatos[proximo];
    return;
  }
  // Se o repositório e os candidatos diretos falharam, tenta a fonte alternativa.
  const nomeAlternativo = imagem.dataset.escudoNome || "Clube";
  if (imagem.dataset.escudoAlternativa !== "1") {
    imagem.dataset.escudoAlternativa = "1";
    buscarEscudoTeamSportsDB(nomeAlternativo).then((url) => {
      if (url) {
        imagem.onerror = () => resolverFallbackEscudo(imagem);
        imagem.src = url;
      } else {
        imagem.onerror = null;
        imagem.src = criarEscudoGenericoSvg(nomeAlternativo);
      }
    });
    return;
  }
  imagem.onerror = null;
  imagem.src = criarEscudoGenericoSvg(nomeAlternativo);
}

// Fonte alternativa: TheSportsDB (https://www.thesportsdb.com/free_sports_api).
// Retorna a URL do escudo do clube ou null quando não encontra.
function buscarEscudoTeamSportsDB(nome) {
  if (!nome || typeof fetch !== "function") return Promise.resolve(null);
  const chaveCache = String(nome).trim().toLowerCase();
  if (CACHE_ESCUDO_TEAMSPORTSDB.has(chaveCache))
    return CACHE_ESCUDO_TEAMSPORTSDB.get(chaveCache);
  const requisicao = fetch(
    `https://www.thesportsdb.com/api/v1/json/${THESPORTSDB_CHAVE}/searchteams.php?t=${encodeURIComponent(nome)}`,
  )
    .then((resposta) => (resposta.ok ? resposta.json() : null))
    .then((dados) => {
      const times = Array.isArray(dados?.teams) ? dados.teams : [];
      const normalizado = normalizarNomeParaEscudo(nome);
      const time =
        times.find((item) => normalizarNomeParaEscudo(item.strTeam) === normalizado) ||
        times[0];
      return time?.strBadge || time?.strTeamBadge || null;
    })
    .catch((erro) => {
      console.warn(`[FootMain] TheSportsDB indisponível para "${nome}":`, erro);
      return null;
    });
  CACHE_ESCUDO_TEAMSPORTSDB.set(chaveCache, requisicao);
  return requisicao;
}

function criarEscudoGenericoSvg(nome = "Clube") {
  const iniciais =
    String(nome)
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((parte) => parte[0] || "")
      .join("")
      .toUpperCase() || "FC";
  if (CACHE_ESCUDOS_GENERICOS.has(iniciais))
    return CACHE_ESCUDOS_GENERICOS.get(iniciais);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 72"><path d="M5 5h54v35c0 13-13 22-27 28C18 62 5 53 5 40z" fill="#17452f" stroke="#65c98a" stroke-width="3"/><path d="M12 12h40v27c0 9-9 16-20 21-11-5-20-12-20-21z" fill="#10291f"/><text x="32" y="39" text-anchor="middle" font-family="Arial,sans-serif" font-size="19" font-weight="700" fill="#e8fff0">${iniciais.replace(/[&<>"']/g, "")}</text></svg>`;
  const url = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  CACHE_ESCUDOS_GENERICOS.set(iniciais, url);
  return url;
}

function obterCadastroClubeParaEscudo(clube) {
  if (!clube) return {};
  if (clube.tipo === "base" && clube.clubePrincipal) {
    const clubeReal = obterClubeParaExibicao(clube.clubePrincipal);
    if (clubeReal) return { ...clube, ...clubeReal };
  }
  const chaveCache = clube.id ? String(clube.id) : "";
  if (chaveCache && CACHE_CADASTRO_ESCUDOS_POR_ID.has(chaveCache))
    return { ...clube, ...CACHE_CADASTRO_ESCUDOS_POR_ID.get(chaveCache) };
  const cadastroPorId = obterClubeParaExibicao(clube.id);
  if (cadastroPorId) {
    if (chaveCache)
      CACHE_CADASTRO_ESCUDOS_POR_ID.set(chaveCache, cadastroPorId);
    return { ...clube, ...cadastroPorId };
  }
  if (clube.nome) {
    const todosClubes = [
      ...(typeof CLUBES !== "undefined" ? CLUBES : []),
      ...(typeof CLUBES_REGIONAIS !== "undefined" ? CLUBES_REGIONAIS : []),
    ];
    const nomeNormalizado = normalizarNomeParaEscudo(clube.nome);
    const cadastroPorNome = todosClubes.find(
      (item) => normalizarNomeParaEscudo(item.nome) === nomeNormalizado,
    );
    if (cadastroPorNome) {
      if (chaveCache)
        CACHE_CADASTRO_ESCUDOS_POR_ID.set(chaveCache, cadastroPorNome);
      return { ...clube, ...cadastroPorNome };
    }
  }
  return clube;
}

function obterPaisEscudoClube(clube, cadastro = null) {
  cadastro ||= obterCadastroClubeParaEscudo(clube);
  const paisInformado = String(cadastro.pais || "")
    .toLowerCase()
    .trim();
  const aliasesPais = {
    brasil: "brazil",
    brazil: "brazil",
    inglaterra: "england",
    england: "england",
    espanha: "spain",
    spain: "spain",
    italia: "italy",
    italy: "italy",
    alemanha: "germany",
    germany: "germany",
    franca: "france",
    france: "france",
    "estados unidos": "usa",
    "united states": "usa",
    usa: "usa",
    "coreia do sul": "south-korea",
    "south korea": "south-korea",
    "arabia saudita": "saudi-arabia",
    "saudi arabia": "saudi-arabia",
  };
  return (
    aliasesPais[paisInformado] ||
    paisInformado ||
    MAPA_PAIS_ESCUDOS_POR_LIGA[cadastro.liga] ||
    ""
  );
}

// Baixa a árvore completa do repositório de escudos uma única vez. A resposta
// do endpoint "git/trees" é muito mais barata que listar cada pasta de país e,
// além disso, entrega os nomes reais dos arquivos (com acentos preservados),
// o que é essencial para casar "São Paulo", "Grêmio" e "Ceará".
function obterArvoreEscudos() {
  if (CACHE_ARVORE_ESCUDOS.dados) return Promise.resolve(CACHE_ARVORE_ESCUDOS.dados);
  if (!CACHE_ARVORE_ESCUDOS.requisicao) {
    CACHE_ARVORE_ESCUDOS.requisicao = fetch(
      "https://api.github.com/repos/JoseArroyave/football-logos/git/trees/main?recursive=1",
      { headers: { Accept: "application/vnd.github+json" } },
    )
      .then((resposta) => {
        if (!resposta.ok)
          throw new Error(`Árvore de escudos indisponível (${resposta.status})`);
        return resposta.json();
      })
      .then((dados) => {
        const porPais = new Map();
        (dados?.tree || []).forEach((item) => {
          if (item.type !== "blob") return;
          const encontrado = /^logos\/([^/]+)\/(.+)\.svg$/i.exec(item.path);
          if (!encontrado) return;
          const pais = encontrado[1];
          const arquivo = encontrado[2];
          if (!porPais.has(pais)) porPais.set(pais, []);
          porPais.get(pais).push({
            nome: arquivo,
            url: `${REPO_ESCUDOS_BASE}/${encodeURIComponent(pais)}/${encodeURIComponent(arquivo)}.svg`,
          });
        });
        CACHE_ARVORE_ESCUDOS.dados = porPais;
        return porPais;
      })
      .catch((erro) => {
        console.warn("[FootMain] Não foi possível consultar a árvore de escudos:", erro);
        // Permite uma nova tentativa numa próxima renderização se a API falhar.
        CACHE_ARVORE_ESCUDOS.requisicao = null;
        return null;
      });
  }
  return CACHE_ARVORE_ESCUDOS.requisicao;
}

async function obterIndiceEscudosPais(pais) {
  if (!pais) return [];
  if (CACHE_INDICE_ESCUDOS_POR_PAIS.has(pais))
    return CACHE_INDICE_ESCUDOS_POR_PAIS.get(pais);
  const requisicao = obterArvoreEscudos().then((arvore) => {
    if (arvore) return arvore.get(pais) || [];
    // Fallback: se a árvore falhar, tenta listar apenas a pasta do país.
    return fetch(
      `https://api.github.com/repos/JoseArroyave/football-logos/contents/logos/${encodeURIComponent(pais)}?ref=main`,
      { headers: { Accept: "application/vnd.github+json" } },
    )
      .then((resposta) => {
        if (!resposta.ok)
          throw new Error(`Índice de escudos indisponível (${resposta.status})`);
        return resposta.json();
      })
      .then((arquivos) =>
        Array.isArray(arquivos)
          ? arquivos
              .filter((arquivo) => arquivo.type === "file" && /\.svg$/i.test(arquivo.name))
              .map((arquivo) => ({
                nome: arquivo.name.replace(/\.svg$/i, ""),
                url:
                  arquivo.download_url ||
                  `${REPO_ESCUDOS_BASE}/${encodeURIComponent(pais)}/${encodeURIComponent(arquivo.name)}`,
              }))
          : [],
      )
      .catch((erro) => {
        console.warn(`[FootMain] Não foi possível consultar escudos de ${pais}:`, erro);
        // Evita repetir requisições a cada renderização se a API estiver fora do ar.
        return [];
      });
  });
  CACHE_INDICE_ESCUDOS_POR_PAIS.set(pais, requisicao);
  return requisicao;
}

function encontrarArquivoEscudo(clube, arquivos, mapa = null) {
  const cadastro = mapa ? clube : obterCadastroClubeParaEscudo(clube);
  const chaves = [
    cadastro?.nome,
    cadastro?.id,
    ...(ALIASES_ESCUDOS_CLUBES[cadastro?.id] || []),
  ]
    .filter(Boolean)
    .map(normalizarNomeParaEscudo)
    .filter(Boolean);
  mapa ||= new Map();
  if (!mapa.size) {
    arquivos.forEach((arquivo) => {
      const chave = normalizarNomeParaEscudo(arquivo.nome);
      // O primeiro arquivo de cada nome vence; mantém a ordem do repositório.
      if (!mapa.has(chave)) mapa.set(chave, arquivo);
    });
  }
  for (const chave of chaves) {
    const encontrado = mapa.get(chave);
    if (encontrado) return encontrado;
  }
  // Casamento aproximado: cobre nomes como "Santos" -> "Santos_FC" ou
  // "West Ham" -> "West_Ham_United", quando não há correspondência exata.
  if (chaves.length) {
    let melhor = null;
    let melhorPontuacao = 0;
    for (const [chaveArquivo, arquivo] of mapa) {
      if (!chaveArquivo) continue;
      for (const chave of chaves) {
        const pontuacao =
          chaveArquivo === chave
            ? 1
            : chaveArquivo.startsWith(`${chave} `) || chave.startsWith(`${chaveArquivo} `)
              ? 0.85
              : 0;
        if (pontuacao > melhorPontuacao) {
          melhorPontuacao = pontuacao;
          melhor = arquivo;
        }
      }
    }
    if (melhor) return melhor;
  }
  return null;
}

function resolverEscudosPendentes(pais) {
  if (
    !pais ||
    typeof document === "undefined" ||
    PAISES_ESCUDOS_EM_RESOLUCAO.has(pais) ||
    CACHE_MAPA_ESCUDOS_POR_PAIS.has(pais)
  )
    return;
  PAISES_ESCUDOS_EM_RESOLUCAO.add(pais);
  obterIndiceEscudosPais(pais)
    .then((arquivos) => {
      const mapa = new Map(
        arquivos.map((arquivo) => [
          normalizarNomeParaEscudo(arquivo.nome),
          arquivo,
        ]),
      );
      CACHE_MAPA_ESCUDOS_POR_PAIS.set(pais, mapa);
      document
        .querySelectorAll(
          `img[data-escudo-pais="${pais}"][data-escudo-pendente="1"]`,
        )
        .forEach((imagem) => {
          const clube = {
            id: imagem.dataset.escudoId,
            nome: imagem.dataset.escudoNome,
          };
          const encontrado = encontrarArquivoEscudo(clube, arquivos, mapa);
          imagem.dataset.escudoPendente = "0";
          if (encontrado) {
            imagem.dataset.escudoCandidatoIndice = "-1";
            imagem.src = encontrado.url;
            return;
          }
          // O repositório não tem este clube: tenta a fonte alternativa antes
          // de cair no escudo genérico.
          const nomeImagem = imagem.dataset.escudoNome || "Clube";
          buscarEscudoTeamSportsDB(nomeImagem).then((urlAlternativa) => {
            if (urlAlternativa) {
              imagem.src = urlAlternativa;
            } else if (!imagem.dataset.escudoCandidatos) {
              imagem.src = criarEscudoGenericoSvg(nomeImagem);
            }
          });
        });
    })
    .catch((erro) => {
      console.error(
        `[FootMain] Não foi possível consultar os escudos de ${pais}:`,
        erro,
      );
      document
        .querySelectorAll(
          `img[data-escudo-pais="${pais}"][data-escudo-pendente="1"]`,
        )
        .forEach((imagem) => {
          imagem.dataset.escudoPendente = "0";
          if (imagem.dataset.escudoCandidatos) return;
          const nomeImagem = imagem.dataset.escudoNome || "Clube";
          buscarEscudoTeamSportsDB(nomeImagem).then((urlAlternativa) => {
            imagem.src = urlAlternativa || criarEscudoGenericoSvg(nomeImagem);
          });
        });
    })
    .finally(() => PAISES_ESCUDOS_EM_RESOLUCAO.delete(pais));
}

function obterUrlEscudoClube(clube) {
  if (!clube) return criarEscudoGenericoSvg("FC");
  const urlDireta = clube.escudo || clube.logo || clube.logoUrl;
  if (
    typeof urlDireta === "string" &&
    urlDireta.trim() !== "" &&
    /^(https?:\/\/|data:)/i.test(urlDireta.trim())
  ) {
    return urlDireta;
  }
  return criarEscudoGenericoSvg(clube.nome || "Clube");
}

function htmlEscudoClube(clube, tamanho = "pequeno", classeExtra = "") {
  const nome = clube?.nome || "Clube não identificado";
  const cadastroEscudo = obterCadastroClubeParaEscudo(clube);
  const pais = obterPaisEscudoClube(clube, cadastroEscudo);
  const fallback = criarEscudoGenericoSvg(nome);
  const urlsDiretas = obterUrlsDiretasEscudo(cadastroEscudo, pais);
  let url = obterUrlEscudoClube(clube);
  const classes = `escudo-clube escudo-clube--${tamanho}${classeExtra ? ` ${classeExtra}` : ""}`;
  const arquivosPais = pais ? CACHE_MAPA_ESCUDOS_POR_PAIS.get(pais) : null;
  let encontrouArquivo = false;
  if (arquivosPais) {
    const encontrado = encontrarArquivoEscudo(cadastroEscudo, [], arquivosPais);
    if (encontrado) {
      url = encontrado.url;
      encontrouArquivo = true;
    }
  }
  if (
    urlsDiretas.length &&
    !encontrouArquivo &&
    !clube?.escudo &&
    !clube?.logo &&
    !clube?.logoUrl
  )
    url = urlsDiretas[0];
  const atributosBusca =
    pais && !arquivosPais
      ? `data-escudo-pais="${escaparHTML(pais)}" data-escudo-id="${escaparHTML(cadastroEscudo?.id || clube?.id || "")}" data-escudo-pendente="1"`
      : "";
  const atributosFallback = urlsDiretas.length
    ? `data-escudo-candidatos="${escaparHTML(JSON.stringify(urlsDiretas))}" data-escudo-candidato-indice="${url === urlsDiretas[0] ? "0" : "-1"}"`
    : "";
  const atributoNomeEscudo = `data-escudo-nome="${escaparHTML(cadastroEscudo?.nome || nome)}"`;
  if (pais && !arquivosPais) resolverEscudosPendentes(pais);
  return `<span class="${classes}"><img class="escudo-clube__imagem" src="${escaparHTML(url || fallback)}" alt="Escudo ${escaparHTML(nome)}" loading="lazy" decoding="async" ${atributoNomeEscudo} ${atributosBusca} ${atributosFallback} onerror="resolverFallbackEscudo(this)"></span>`;
}

const MAPA_TROFEUS_POR_LIGA = {
  // Ligas estaduais dos clubes regionais
  Pernambucano: { liga: "Pernambucano", copa: "", continental: "" },
  Cearense: { liga: "Cearense", copa: "", continental: "" },
  Baianão: { liga: "Baianão", copa: "", continental: "" },
  Mineiro: { liga: "Mineiro", copa: "", continental: "" },
  Gauchão: { liga: "Gauchão", copa: "", continental: "" },
  Carioca: { liga: "Carioca", copa: "", continental: "" },
  Paulistão: { liga: "Paulistão", copa: "", continental: "" },

  // Europa
  "Premier League": {
    liga: "Premier League",
    copa: "Carabao Cup",
    continental: "Champions League",
  },
  "La Liga": {
    liga: "La Liga",
    copa: "Copa del Rey",
    continental: "Champions League",
  },
  "Serie A": {
    liga: "Serie A",
    copa: "Coppa Italia",
    continental: "Champions League",
  },
  Bundesliga: {
    liga: "Bundesliga",
    copa: "DFB-Pokal",
    continental: "Champions League",
  },
  "Ligue 1": {
    liga: "Ligue 1",
    copa: "Coupe de France",
    continental: "Champions League",
  },
  "Primeira Liga": {
    liga: "Primeira Liga",
    copa: "Taça de Portugal",
    continental: "Champions League",
  },
  Eredivisie: {
    liga: "Eredivisie",
    copa: "KNVB Beker",
    continental: "Champions League",
  },
  "Süper Lig": {
    liga: "Süper Lig",
    copa: "Türkiye Kupası",
    continental: "Champions League",
  },
  "Belgian Pro League": {
    liga: "Belgian Pro League",
    copa: "Belgian Cup",
    continental: "Champions League",
  },
  "Scottish Premiership": {
    liga: "Scottish Premiership",
    copa: "Scottish Cup",
    continental: "Champions League",
  },
  "Swiss Super League": {
    liga: "Swiss Super League",
    copa: "Schweizer Cup",
    continental: "Champions League",
  },
  "Austrian Bundesliga": {
    liga: "Austrian Bundesliga",
    copa: "ÖFB-Cup",
    continental: "Champions League",
  },
  "Russian Premier League": {
    liga: "Russian Premier League",
    copa: "Russian Cup",
    continental: "Champions League",
  },
  "Ukrainian Premier League": {
    liga: "Ukrainian Premier League",
    copa: "Ukrainian Cup",
    continental: "Champions League",
  },
  "Greek Super League": {
    liga: "Greek Super League",
    copa: "Greek Cup",
    continental: "Champions League",
  },

  // América do Sul
  Brasileirão: {
    liga: "Série A Br",
    copa: "Copa do Brasil",
    continental: "Libertadores",
  },
  "Argentine Primera División": {
    liga: "Liga Profesional",
    copa: "Copa Argentina",
    continental: "Libertadores",
  },
  "Colombian Primera A": {
    liga: "Liga BetPlay",
    copa: "Copa Colombia",
    continental: "Libertadores",
  },
  "Chilean Primera División": {
    liga: "Primera División",
    copa: "Copa Chile",
    continental: "Libertadores",
  },
  "Uruguayan Primera División": {
    liga: "Primera División",
    copa: "Copa Uruguay",
    continental: "Libertadores",
  },
  "Ecuadorian Serie A": {
    liga: "LigaPro",
    copa: "Copa Ecuador",
    continental: "Libertadores",
  },
  "Paraguayan Primera División": {
    liga: "Primera División",
    copa: "Copa Paraguay",
    continental: "Libertadores",
  },

  // América do Norte / Central
  MLS: {
    liga: "MLS Cup",
    copa: "US Open Cup",
    continental: "CONCACAF Champions Cup",
  },
  "Liga MX": {
    liga: "Liga MX",
    copa: "Copa MX",
    continental: "CONCACAF Champions Cup",
  },

  // Ásia
  "Saudi Pro League": {
    liga: "Saudi Pro League",
    copa: "King's Cup",
    continental: "AFC Champions League",
  },
  "J1 League": {
    liga: "J1 League",
    copa: "Emperor's Cup",
    continental: "AFC Champions League",
  },
  "K League 1": {
    liga: "K League 1",
    copa: "Korean FA Cup",
    continental: "AFC Champions League",
  },
  "Chinese Super League": {
    liga: "Chinese Super League",
    copa: "Chinese FA Cup",
    continental: "AFC Champions League",
  },

  // África
  "Egyptian Premier League": {
    liga: "Egyptian Premier League",
    copa: "Egypt Cup",
    continental: "CAF Champions League",
  },
  "South African Premier Division": {
    liga: "Betway Premiership",
    copa: "Nedbank Cup",
    continental: "CAF Champions League",
  },
  "Moroccan Botola": {
    liga: "Botola Pro",
    copa: "Coupe du Trône",
    continental: "CAF Champions League",
  },

  // Oceania
  "Australian A-League": {
    liga: "A-League",
    copa: "Australia Cup",
    continental: "AFC Champions League",
  },
};

function obterNomesTrofeusClube(clubeId) {
  const clube = obterClube(clubeId);
  if (clube?.tipo === "base") {
    return { liga: "Copinha", copa: "", continental: "" };
  }
  return (
    MAPA_TROFEUS_POR_LIGA[clube?.liga] || {
      liga: "Liga Nacional",
      copa: "Copa Nacional",
      continental: "Copa Continental",
    }
  );
}

function ehTituloContinental(trofeu) {
  return (
    trofeu === "Copa Continental" ||
    trofeu === "Champions League" ||
    trofeu === "Libertadores" ||
    trofeu === "CONCACAF Champions Cup" ||
    trofeu === "AFC Champions League" ||
    trofeu === "CAF Champions League"
  );
}

function ehTituloCompeticaoContinental(trofeu) {
  return (
    ehTituloContinental(trofeu) ||
    trofeu === "Europa League" ||
    trofeu === "Conference League" ||
    trofeu === "Copa Sul-Americana" ||
    trofeu === "AFC Champions League 2" ||
    trofeu === "CAF Confederation Cup"
  );
}

function normalizarNomeTrofeu(trofeu, clubeId) {
  if (typeof trofeu !== "string") return trofeu;

  const nomes = obterNomesTrofeusClube(clubeId);

  if (trofeu === "Liga Nacional") return nomes.liga;
  if (trofeu === "Copa Nacional") return nomes.copa;
  if (trofeu === "Copa Continental") return nomes.continental;

  return trofeu;
}

function mapearTrofeusTemporada(temporada, campo = "trofeusColetivos") {
  const lista = Array.isArray(temporada?.[campo]) ? temporada[campo] : [];

  if (campo !== "trofeusColetivos") {
    return lista.slice();
  }

  return lista.map((trofeu) => normalizarNomeTrofeu(trofeu, temporada?.clube));
}

function obterTrofeusColetivosDaCarreira(carreira) {
  const temporadas = obterTemporadasDaCarreira(carreira);

  if (temporadas.length > 0) {
    return temporadas.flatMap((temporada) =>
      mapearTrofeusTemporada(temporada, "trofeusColetivos"),
    );
  }

  return (
    Array.isArray(carreira.trofeusColetivos) ? carreira.trofeusColetivos : []
  ).map((trofeu) => normalizarNomeTrofeu(trofeu, carreira.clube));
}

function jogadorTeveBomDesempenho(temporada) {
  if (!temporada) return false;
  const overall = Number(temporada.overall) || 0;
  const jogos = Number(temporada.jogosClube ?? temporada.jogos) || 0;
  const gols = Number(temporada.golsClube ?? temporada.gols) || 0;
  const assistencias =
    Number(temporada.assistenciasClube ?? temporada.assistencias) || 0;
  const participacoes = gols + assistencias;
  return overall >= 75 || (jogos >= 20 && participacoes / jogos >= 0.65);
}

function calcularNivelMercadoJogador(temporadas = []) {
  const recentes = (Array.isArray(temporadas) ? temporadas : [])
    .slice(-3)
    .reverse();
  if (!recentes.length) return 50;

  let somaPonderada = 0;
  let somaPesos = 0;
  recentes.forEach((temporada, indice) => {
    const peso = [0.55, 0.3, 0.15][indice] || 0;
    const overall = Number(temporada.overall) || 50;
    const jogos = Number(temporada.jogosClube ?? temporada.jogos) || 0;
    const participacoes =
      (Number(temporada.golsClube ?? temporada.gols) || 0) +
      (Number(temporada.assistenciasClube ?? temporada.assistencias) || 0);
    const producao = jogos > 0 ? Math.min(1.2, participacoes / jogos) : 0;
    const coletivos = Array.isArray(temporada.trofeusColetivos)
      ? temporada.trofeusColetivos
      : [];
    const individuais = Array.isArray(temporada.trofeusIndividuais)
      ? temporada.trofeusIndividuais
      : [];
    const pontosTitulos = Math.min(
      8,
      coletivos.reduce(
        (pontos, titulo) =>
          pontos + (ehTituloCompeticaoContinental(titulo) ? 2 : 1),
        0,
      ) + Math.min(4, individuais.length * 2),
    );
    const nivelTemporada = Math.min(
      99,
      overall + Math.min(6, producao * 5) + pontosTitulos,
    );
    somaPonderada += nivelTemporada * peso;
    somaPesos += peso;
  });

  return Math.max(1, Math.min(99, Math.round(somaPonderada / somaPesos)));
}

function calcularChanceAceitacaoClube(clube, historico) {
  const nivelJogador = calcularNivelMercadoJogador(historico);
  const nivelClube = obterNivelMercadoClube(clube);
  return Math.max(
    0.08,
    Math.min(0.92, 0.62 - (nivelClube - nivelJogador) * 0.018),
  );
}

function sortearClubes(
  quantidade,
  clubeExcluir = "",
  clubeAlvo = "",
  historico = [],
  clubesFavoritos = [],
) {
  return sortearClubesParaCarreira(
    quantidade,
    clubeExcluir,
    clubeAlvo,
    historico,
    clubesFavoritos,
  );
}

function jogadorTeveMauDesempenho(temporada) {
  if (!temporada) return false;
  const overall = Number(temporada.overall) || 0;
  const jogos = Number(temporada.jogosClube ?? temporada.jogos) || 0;
  const participacoes =
    (Number(temporada.golsClube ?? temporada.gols) || 0) +
    (Number(temporada.assistenciasClube ?? temporada.assistencias) || 0);
  return overall < 65 || (jogos > 15 && participacoes / jogos < 0.15);
}

function sortearIndicePonderado(pesos) {
  const pesoTotal = pesos.reduce((total, peso) => total + peso, 0);
  let sorteio = Math.random() * pesoTotal;

  for (let indice = 0; indice < pesos.length; indice++) {
    if (sorteio < pesos[indice]) {
      return indice;
    }

    sorteio -= pesos[indice];
  }

  throw new Error("Não foi possível sortear um subconjunto.");
}

function sortearValorPorSubconjunto(subconjuntos) {
  const pesosSubconjuntos = subconjuntos.map(
    (_, indice) => (subconjuntos.length - indice) ** 2,
  );
  const indiceSorteado = sortearIndicePonderado(pesosSubconjuntos);
  const [min, max] = subconjuntos[indiceSorteado];
  const quantidade = max - min + 1;
  const pesoTotal = (quantidade * (quantidade + 1)) / 2;
  let sorteio = Math.random() * pesoTotal;

  for (let valor = min; valor <= max; valor++) {
    const peso = max - valor + 1;
    if (sorteio < peso) {
      return valor;
    }

    sorteio -= peso;
  }

  throw new Error("Não foi possível sortear um valor do subconjunto.");
}

function gerarIdRanking() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return `ranking-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function safeStorageGet(chave) {
  try {
    return localStorage.getItem(chave);
  } catch (erro) {
    console.error(`Não foi possível ler ${chave}:`, erro);
    return null;
  }
}

function safeStorageSet(chave, valor) {
  return medirEtapaFootMain("salvamento_dados", () => {
    try {
      if (localStorage.getItem(chave) === valor) return true;
      localStorage.setItem(chave, valor);
      if (chave === STORAGE_KEY || chave === STORAGE_KEY_RANKING) {
        invalidarCacheRecordes();
      }
      return true;
    } catch (erro) {
      console.error(`Não foi possível salvar ${chave}:`, erro);
      return false;
    }
  });
}

function normalizarNome(valor) {
  return typeof valor === "string" ? valor.trim() : "";
}

function normalizarPosicao(valor) {
  return categoriaPosicao(valor);
}

function normalizarPosicaoDetalhada(valor) {
  return chavePosicaoCampo(valor);
}

const TRANSICOES_POSICOES = {
  PE: ["PD", "ME", "MD", "CA"],
  PD: ["PE", "ME", "MD", "CA"],
  CA: ["PE", "PD"],
  MC: ["ME", "MD"],
  ME: ["MC", "PE"],
  MD: ["MC", "PD"],
  ZCE: ["ZCD", "LE"],
  ZCD: ["ZCE", "LD"],
  LE: ["ZCE", "ME"],
  LD: ["ZCD", "MD"],
  GOL: [],
};

function obterNomePosicao(posicao) {
  const chave = normalizarPosicaoDetalhada(posicao);
  return POSICOES_CAMPO[chave]?.nome || chave;
}

function posicaoCompativel(carreira, origem, destino, temporadas = []) {
  const posicaoAtual = normalizarPosicaoDetalhada(origem);
  const novaPosicao = normalizarPosicaoDetalhada(destino);
  if (!posicaoAtual || !novaPosicao || posicaoAtual === novaPosicao) return true;
  if (posicaoAtual === "GOL" || novaPosicao === "GOL") return false;
  if (TRANSICOES_POSICOES[posicaoAtual]?.includes(novaPosicao)) return true;

  // Um centroavante com boa criação pode recuar para o meio-campo central.
  if (posicaoAtual === "CA" && novaPosicao === "MC") {
    const historico = temporadas.length
      ? temporadas
      : obterTemporadasDaCarreira(carreira || {});
    const atributos = historico[historico.length - 1]?.atributos || {};
    return Number(atributos.passe) >= 65 && Number(atributos.drible) >= 65;
  }
  return false;
}

function normalizarHistoricoPosicoes(historico, temporadas = []) {
  const limpar = (itens) =>
    (Array.isArray(itens) ? itens : [])
      .map((item) => {
        if (!item || typeof item !== "object") return null;
        const posicao = normalizarPosicaoDetalhada(item.posicao);
        const anoInicio = Math.floor(Number(item.anoInicio));
        if (!posicao || !anoInicio) return null;
        const anoFim = item.anoFim == null ? null : Math.floor(Number(item.anoFim));
        return {
          posicao,
          anoInicio,
          anoFim: anoFim && anoFim >= anoInicio ? anoFim : null,
        };
      })
      .filter(Boolean)
      .sort((a, b) => a.anoInicio - b.anoInicio);

  const salvo = limpar(historico);
  if (salvo.length) {
    salvo.forEach((item, indice) => {
      item.anoFim = indice === salvo.length - 1 ? null :
        Math.max(item.anoInicio, (salvo[indice + 1].anoInicio || item.anoInicio) - 1);
    });
    return salvo;
  }

  const temporadasValidas = (Array.isArray(temporadas) ? temporadas : [])
    .filter((temporada) => temporada && Number.isFinite(Number(temporada.ano)))
    .map((temporada) => ({
      posicao: normalizarPosicaoDetalhada(
        temporada.posicaoDetalhe || temporada.posicao,
      ),
      ano: Math.floor(Number(temporada.ano)),
    }))
    .filter((temporada) => temporada.posicao)
    .sort((a, b) => a.ano - b.ano);
  const inferido = [];
  temporadasValidas.forEach((temporada) => {
    const atual = inferido[inferido.length - 1];
    if (atual?.posicao === temporada.posicao) {
      atual.anoFim = temporada.ano;
      return;
    }
    if (atual) atual.anoFim = temporada.ano - 1;
    inferido.push({
      posicao: temporada.posicao,
      anoInicio: temporada.ano,
      anoFim: null,
    });
  });
  return inferido;
}

function atualizarPosicaoCarreira(carreira, posicao, ano, temporadas = []) {
  if (!carreira || typeof carreira !== "object") return false;
  const novaPosicao = normalizarPosicaoDetalhada(posicao);
  const posicaoAtual = normalizarPosicaoDetalhada(
    carreira.posicaoAtual || carreira.posicaoDetalhe || carreira.posicao,
  );
  const anoTemporada = Math.floor(Number(ano)) || ANO_INICIAL;
  const historicoPosicoes = normalizarHistoricoPosicoes(
    carreira.historicoPosicoes,
    temporadas,
  );
  if (temporadas.length && !carreira.posicaoInicial) {
    carreira.posicaoInicial =
      historicoPosicoes[0]?.posicao ||
      normalizarPosicaoDetalhada(temporadas[0]?.posicaoDetalhe || temporadas[0]?.posicao) ||
      posicaoAtual || novaPosicao;
  }
  carreira.posicaoInicial = normalizarPosicaoDetalhada(
    carreira.posicaoInicial || posicaoAtual || novaPosicao,
  );

  if (
    temporadas.length &&
    !posicaoCompativel(carreira, posicaoAtual, novaPosicao, temporadas)
  ) {
    return false;
  }

  if (!historicoPosicoes.length) {
    historicoPosicoes.push({
      posicao: novaPosicao,
      anoInicio: anoTemporada,
      anoFim: null,
    });
  } else {
    const ultimo = historicoPosicoes[historicoPosicoes.length - 1];
    if (ultimo.posicao !== novaPosicao) {
      if (!posicaoCompativel(carreira, ultimo.posicao, novaPosicao, temporadas))
        return false;
      ultimo.anoFim = Math.max(ultimo.anoInicio, anoTemporada - 1);
      historicoPosicoes.push({
        posicao: novaPosicao,
        anoInicio: anoTemporada,
        anoFim: null,
      });
    } else {
      ultimo.anoFim = null;
    }
  }

  carreira.posicaoInicial = carreira.posicaoInicial || novaPosicao;
  carreira.posicaoAtual = novaPosicao;
  carreira.posicaoDetalhe = novaPosicao;
  carreira.posicao = obterNomePosicao(novaPosicao);
  carreira.historicoPosicoes = historicoPosicoes;
  carreira.familiaridadePosicoes =
    carreira.familiaridadePosicoes && typeof carreira.familiaridadePosicoes === "object"
      ? carreira.familiaridadePosicoes
      : {};
  Object.keys(carreira.familiaridadePosicoes).forEach((chave) => {
    carreira.familiaridadePosicoes[chave] = Math.max(
      0,
      Math.min(100, Math.round(Number(carreira.familiaridadePosicoes[chave]) || 0)),
    );
  });
  if (!Number.isFinite(Number(carreira.familiaridadePosicoes[novaPosicao]))) {
    carreira.familiaridadePosicoes[novaPosicao] =
      historicoPosicoes.length === 1 && historicoPosicoes[0].anoInicio < anoTemporada
        ? 100
        : historicoPosicoes.length > 1
          ? 45
          : 100;
  }
  carreira.familiaridadePosicao = carreira.familiaridadePosicoes[novaPosicao];
  return true;
}

function concluirTemporadaPosicao(carreira, temporada) {
  if (!carreira || !temporada) return;
  const posicao = normalizarPosicaoDetalhada(
    temporada.posicaoDetalhe || temporada.posicao,
  );
  if (!atualizarPosicaoCarreira(carreira, posicao, temporada.ano, [temporada])) {
    carreira.posicaoInicial =
      normalizarPosicaoDetalhada(carreira.posicaoInicial) || posicao;
    carreira.posicaoAtual = posicao;
    carreira.posicaoDetalhe = posicao;
    carreira.posicao = obterNomePosicao(posicao);
  }
  carreira.familiaridadePosicoes = carreira.familiaridadePosicoes || {};
  const familiaridadeAntes = Number(
    temporada.familiaridadePosicao ?? carreira.familiaridadePosicoes[posicao],
  );
  const jogosAtuados = Math.max(0, Number(temporada.jogos) || 0);
  const ganhoFamiliaridade = Math.round(13 * Math.min(1, jogosAtuados / 20));
  carreira.familiaridadePosicoes[posicao] = Math.min(
    100,
    Math.max(45, Number.isFinite(familiaridadeAntes) ? familiaridadeAntes : 100) +
      ganhoFamiliaridade,
  );
  carreira.familiaridadePosicao = carreira.familiaridadePosicoes[posicao];
  temporada.posicaoInicial = carreira.posicaoInicial;
  temporada.familiaridadePosicao = Math.max(
    0,
    Math.min(100, Math.round(familiaridadeAntes || 100)),
  );
}

function obterFamiliaridadePosicao(carreira, posicao) {
  const chave = normalizarPosicaoDetalhada(posicao);
  const familiaridade = Number(carreira?.familiaridadePosicoes?.[chave]);
  return Math.max(0, Math.min(100, Number.isFinite(familiaridade) ? familiaridade : 100));
}

function renderizarHistoricoPosicoes(carreira, temporadas = []) {
  const painel = document.getElementById("historico-posicoes-carreira");
  if (!painel) return;
  const atual = normalizarPosicaoDetalhada(
    carreira?.posicaoAtual || carreira?.posicaoDetalhe || carreira?.posicao,
  );
  const inicial = normalizarPosicaoDetalhada(carreira?.posicaoInicial || atual);
  const historico = normalizarHistoricoPosicoes(
    carreira?.historicoPosicoes,
    temporadas,
  );
  if (!atual || !historico.length) {
    painel.hidden = true;
    painel.innerHTML = "";
    return;
  }
  const familiaridade = obterFamiliaridadePosicao(carreira, atual);
  painel.hidden = false;
  painel.innerHTML = `<h4>Trajetória na carreira</h4><div class="posicoes-carreira-resumo"><span>Começou em <strong>${obterNomePosicao(inicial)}</strong></span><span>Atua em <strong>${obterNomePosicao(atual)}</strong></span><span>Familiaridade <strong>${familiaridade}%</strong></span></div><ol>${historico.map((item) => `<li><strong>${obterNomePosicao(item.posicao)}</strong><span>${item.anoInicio}${item.anoFim ? `–${item.anoFim}` : " em diante"}</span></li>`).join("")}</ol>`;
}

window.FootMainPosicoes = {
  atualizar: atualizarPosicaoCarreira,
  concluirTemporada: concluirTemporadaPosicao,
  familiaridade: obterFamiliaridadePosicao,
  historico: normalizarHistoricoPosicoes,
  nome: obterNomePosicao,
  compativel: posicaoCompativel,
  renderizar: renderizarHistoricoPosicoes,
};

const COMPETICOES_DA_SELECAO = new Set([
  "Copa do Mundo",
  "Copa América",
  "Eurocopa",
  "Copa Ouro",
  "Copa das Nações Africanas",
  "Copa da Ásia",
  "Copa das Nações da OFC",
  "Olimpíadas",
  "Mundial Sub-20",
  "Mundial Sub-17",
  "Eliminatórias da Copa do Mundo",
]);

function ehCompeticaoDeSelecao(nome) {
  return typeof nome === "string" && COMPETICOES_DA_SELECAO.has(nome);
}

function validarRankingLiga(ranking) {
  if (!ranking || typeof ranking !== "object") return null;
  const normalizarLista = (lista, metrica) =>
    (Array.isArray(lista) ? lista : [])
      .filter((jogador) => jogador && typeof jogador === "object")
      .map((jogador, indice) => ({
        id: typeof jogador.id === "string" ? jogador.id : "",
        nome: normalizarNome(jogador.nome) || "Jogador",
        clubeId: typeof jogador.clubeId === "string" ? jogador.clubeId : "",
        clube: typeof jogador.clube === "string" ? jogador.clube : "Clube",
        posicao: Math.max(1, Math.floor(Number(jogador.posicao) || indice + 1)),
        gols: Math.max(0, Math.floor(Number(jogador.gols) || 0)),
        assistencias: Math.max(
          0,
          Math.floor(Number(jogador.assistencias) || 0),
        ),
      }))
      .filter((jogador) => jogador.id && jogador[metrica] > 0);

  return {
    ano: Math.floor(Number(ranking.ano) || 0),
    liga: typeof ranking.liga === "string" ? ranking.liga : "",
    artilharia: normalizarLista(ranking.artilharia, "gols"),
    assistencias: normalizarLista(ranking.assistencias, "assistencias"),
  };
}

function validarTemporada(temporada) {
  if (!temporada || typeof temporada !== "object") {
    return null;
  }

  const nome = normalizarNome(temporada.nome) || "Jogador";
  const posicaoDetalhe = normalizarPosicaoDetalhada(
    temporada.posicaoDetalhe || temporada.posicao,
  );
  const posicaoNormalizada =
    normalizarPosicao(
      temporada.posicaoKey || temporada.posicaoDetalhe || temporada.posicao,
    ) || "ata";
  const dadosPosicao = posicoes[posicaoNormalizada] || posicoes.ata;
  const nomePosicao = POSICOES_CAMPO[posicaoDetalhe]?.nome || dadosPosicao.nome;
  const idade = Number.isFinite(Number(temporada.idade))
    ? Math.max(0, Math.floor(Number(temporada.idade)))
    : 0;
  const ano = Number.isFinite(Number(temporada.ano))
    ? Math.floor(Number(temporada.ano))
    : ANO_INICIAL;
  const jogos = Number.isFinite(Number(temporada.jogos))
    ? Math.max(0, Math.floor(Number(temporada.jogos)))
    : 0;
  const gols = Number.isFinite(Number(temporada.gols))
    ? Math.max(0, Math.floor(Number(temporada.gols)))
    : 0;
  const assistencias = Number.isFinite(Number(temporada.assistencias))
    ? Math.max(0, Math.floor(Number(temporada.assistencias)))
    : 0;
  const jogosClube = Math.max(
    0,
    Math.floor(Number(temporada.jogosClube ?? jogos) || 0),
  );
  const golsClube = Math.max(
    0,
    Math.floor(Number(temporada.golsClube ?? gols) || 0),
  );
  const assistenciasClube = Math.max(
    0,
    Math.floor(Number(temporada.assistenciasClube ?? assistencias) || 0),
  );
  const jogosSelecao = Math.max(
    0,
    Math.floor(Number(temporada.jogosSelecao) || 0),
  );
  const golsSelecao = Math.max(
    0,
    Math.floor(Number(temporada.golsSelecao) || 0),
  );
  const assistenciasSelecao = Math.max(
    0,
    Math.floor(Number(temporada.assistenciasSelecao) || 0),
  );
  const trofeusColetivos = Array.isArray(temporada.trofeusColetivos)
    ? temporada.trofeusColetivos.filter((t) => typeof t === "string")
    : [];
  const trofeusIndividuais = Array.isArray(temporada.trofeusIndividuais)
    ? temporada.trofeusIndividuais.filter((t) => typeof t === "string")
    : [];
  const trofeusClube = Array.isArray(temporada.trofeusClube)
    ? temporada.trofeusClube.filter((t) => typeof t === "string")
    : trofeusColetivos.filter(
        (t) =>
          t !== "Copa do Mundo" &&
          t !== "Copa América" &&
          t !== "Eurocopa" &&
          t !== "Copa Ouro" &&
          t !== "Copa das Nações Africanas" &&
          t !== "Copa da Ásia" &&
          t !== "Copa das Nações da OFC" &&
          t !== "Olimpíadas" &&
          t !== "Mundial Sub-20" &&
          t !== "Mundial Sub-17",
      );
  const trofeusSelecao = Array.isArray(temporada.trofeusSelecao)
    ? temporada.trofeusSelecao.filter((t) => typeof t === "string")
    : [];
  const base = temporadaDaBase(temporada);

  const competicoesQualificadas = Array.isArray(
    temporada.competicoesQualificadas,
  )
    ? temporada.competicoesQualificadas.filter((t) => ehCompeticaoDeSelecao(t))
    : [];
  const eventos = normalizarEventosTemporada(temporada.eventos);

  const atributos = normalizarAtributos(
    temporada.atributos,
    posicaoNormalizada,
    idade,
  );

  // Overall: cache salvo; se faltar, recalcula com a mesma fórmula do motor.
  const overallSalvo = Number(temporada.overall);
  const overall = Number.isFinite(overallSalvo)
    ? Math.max(1, Math.min(99, Math.round(overallSalvo)))
    : calcularOverallComFamiliaridade(
        posicaoNormalizada,
        atributos,
        temporada.familiaridadePosicao ?? 100,
      );

  const reputacao = Math.max(
    0,
    Math.min(100, Math.floor(Number(temporada.reputacao) || 0)),
  );
  const valorMercado = Math.max(
    0,
    Math.floor(Number(temporada.valorMercado) || 0),
  );
  const salario = Math.max(0, Math.floor(Number(temporada.salario) || 0));
  const anosContrato = Math.max(
    0,
    Math.min(10, Math.floor(Number(temporada.anosContrato) || 0)),
  );

  return {
    nome,
    idade,
    posicao: nomePosicao,
    posicaoKey: posicaoNormalizada,
    posicaoDetalhe,
    posicaoInicial: normalizarPosicaoDetalhada(
      temporada.posicaoInicial || temporada.posicaoDetalhe || temporada.posicao,
    ),
    familiaridadePosicao: Math.max(
      0,
      Math.min(100, Math.round(Number(temporada.familiaridadePosicao ?? 100) || 0)),
    ),
    nacionalidade: SELECOES.some((s) => s.id === temporada.nacionalidade)
      ? temporada.nacionalidade
      : "",
    clube: obterClube(temporada.clube)?.id || "",
    ano,
    jogos: jogosClube + jogosSelecao,
    gols: golsClube + golsSelecao,
    assistencias: assistenciasClube + assistenciasSelecao,
    jogosClube,
    golsClube,
    assistenciasClube,
    jogosSelecao,
    golsSelecao,
    assistenciasSelecao,
    convocado: !!temporada.convocado,
    classificadoCopa: !!temporada.classificadoCopa,
    posicaoEliminatorias: Number.isFinite(
      Number(temporada.posicaoEliminatorias),
    )
      ? Number(temporada.posicaoEliminatorias)
      : null,
    motm: Math.max(0, Math.floor(Number(temporada.motm) || 0)),
    cartaoAmarelo: Math.max(
      0,
      Math.floor(Number(temporada.cartaoAmarelo) || 0),
    ),
    cartaoVermelho: Math.max(
      0,
      Math.floor(Number(temporada.cartaoVermelho) || 0),
    ),
    cleanSheets: Math.max(0, Math.floor(Number(temporada.cleanSheets) || 0)),
    penaltisDefendidos: Math.max(
      0,
      Math.floor(Number(temporada.penaltisDefendidos) || 0),
    ),
    penaltisCometidos: Math.max(
      0,
      Math.floor(Number(temporada.penaltisCometidos) || 0),
    ),
    driblesCompletos: Math.max(
      0,
      Math.floor(Number(temporada.driblesCompletos) || 0),
    ),
    desarmes: Math.max(0, Math.floor(Number(temporada.desarmes) || 0)),
    defesas: Math.max(0, Math.floor(Number(temporada.defesas) || 0)),
    jogadasCriadas: Math.max(
      0,
      Math.floor(Number(temporada.jogadasCriadas) || 0),
    ),
    minutosJogados: Math.max(
      0,
      Math.floor(Number(temporada.minutosJogados) || jogos * 90),
    ),
    jogosSelecaoPorCompeticao:
      temporada.jogosSelecaoPorCompeticao &&
      typeof temporada.jogosSelecaoPorCompeticao === "object"
        ? temporada.jogosSelecaoPorCompeticao
        : {},
    golsSelecaoPorCompeticao:
      temporada.golsSelecaoPorCompeticao &&
      typeof temporada.golsSelecaoPorCompeticao === "object"
        ? temporada.golsSelecaoPorCompeticao
        : {},
    partidasEliminatorias: normalizarPartidasEliminatorias(
      temporada.partidasEliminatorias,
    ),
    atributos,
    overall,
    evolucaoAtributos: normalizarEvolucaoAtributos(temporada.evolucaoAtributos),
    trofeusColetivos,
    trofeusClube,
    trofeusSelecao,
    trofeusIndividuais,
    base,
    campeaoCopinha: !!temporada.campeaoCopinha,
    rankingLiga: validarRankingLiga(temporada.rankingLiga),
    posicaoBolaDeOuro: Math.max(
      0,
      Math.floor(Number(temporada.posicaoBolaDeOuro) || 0),
    ),
    posicaoChuteiraDeOuro: Math.max(
      0,
      Math.floor(Number(temporada.posicaoChuteiraDeOuro) || 0),
    ),
    posicaoArtilharia: Math.max(
      0,
      Math.floor(Number(temporada.posicaoArtilharia) || 0),
    ),
    posicaoAssistencias: Math.max(
      0,
      Math.floor(Number(temporada.posicaoAssistencias) || 0),
    ),
    competicoesQualificadas,
    eventos,
    lesaoGrave: !!temporada.lesaoGrave,
    lesaoCarreira: !!temporada.lesaoCarreira,
    jogosForaProximaTemporada: Math.max(
      0,
      Math.min(
        62,
        Math.floor(Number(temporada.jogosForaProximaTemporada) || 0),
      ),
    ),
    data:
      typeof temporada.data === "string" && temporada.data
        ? temporada.data
        : new Date().toLocaleString("pt-BR"),
    carreiraId:
      typeof temporada.carreiraId === "string" && temporada.carreiraId
        ? temporada.carreiraId
        : "legacy",
    reputacao,
    pontosReputacaoTemporada: limitarPontosReputacao(
      temporada.pontosReputacaoTemporada,
      -8,
      8,
    ),
    pontosReputacaoDesempenho: Math.max(
      0,
      Math.min(3, Math.floor(Number(temporada.pontosReputacaoDesempenho) || 0)),
    ),
    variacaoReputacao: Math.max(
      -8,
      Math.min(8, Math.floor(Number(temporada.variacaoReputacao) || 0)),
    ),
    reputacaoConsolidada: !!temporada.reputacaoConsolidada,
    coletivasTemporada: Math.max(
      0,
      Math.min(6, Math.floor(Number(temporada.coletivasTemporada) || 0)),
    ),
    coletivasGeradas: !!temporada.coletivasGeradas,
    valorMercado,
    salario,
    anosContrato,
    premioFinanceiro: Math.max(
      0,
      Math.floor(Number(temporada.premioFinanceiro) || 0),
    ),
    rendaTemporada: Math.max(
      0,
      Math.floor(Number(temporada.rendaTemporada) || salario),
    ),
  };
}

function normalizarEventosTemporada(eventos) {
  if (!Array.isArray(eventos)) {
    return [];
  }

  const tiposValidos = new Set([
    "hat-trick",
    "assistencia",
    "lesao",
    "lesao-moderada",
    "lesao-grave",
    "lesao-carreira",
    "cartao-vermelho",
    "defesa-ultimo-lance",
    "penalti-defendido",
    "falta-defendida",
    "falta-sofrida-goleiro",
    "penalti-causado",
    "contra-ataque-desarmado",
    "cartao-amarelo",
    "interceptacao-decisiva",
    "suspensao-amarelos",
    "troca-treinador",
    "conflito-treinador",
    "idolo-torcida",
    "capitao-time",
    "aposentadoria-selecao",
    "pedido-transferencia",
    "rumor-transferencia",
    "convocacao-surpresa",
    "pedido-aumento",
    "aposentadoria-voluntaria",
    "coletiva-imprensa",
  ]);

  return eventos
    .filter((evento) => evento && tiposValidos.has(evento.tipo))
    .map((evento) => ({
      tipo: evento.tipo,
      selecao: evento.selecao === true,
      jogo:
        Number(evento.jogo) === 0
          ? 0
          : Math.max(1, Math.min(1000, Math.floor(Number(evento.jogo) || 1))),
      jogosPerdidos: Math.max(
        1,
        Math.min(1000, Math.floor(Number(evento.jogosPerdidos) || 1)),
      ),
      jogosForaProximaTemporada: Math.max(
        0,
        Math.min(62, Math.floor(Number(evento.jogosForaProximaTemporada) || 0)),
      ),
      idade: Math.max(0, Math.min(99, Math.floor(Number(evento.idade) || 0))),
      clube: typeof evento.clube === "string" ? evento.clube : "",
      motivo:
        typeof evento.motivo === "string" ? evento.motivo.slice(0, 120) : "",
      pontosReputacao: Math.max(
        -10,
        Math.min(10, Math.round(Number(evento.pontosReputacao) || 0)),
      ),
      resposta:
        typeof evento.resposta === "string"
          ? evento.resposta.slice(0, 160)
          : "",
      categoria:
        typeof evento.categoria === "string"
          ? evento.categoria.slice(0, 40)
          : "",
      data:
        typeof evento.data === "string" && evento.data
          ? evento.data.slice(0, 40)
          : "",
      placar:
        typeof evento.placar === "string" ? evento.placar.slice(0, 40) : "",
    }));
}

function normalizarPartidasEliminatorias(partidas) {
  if (!Array.isArray(partidas)) {
    return [];
  }

  return partidas
    .filter((partida) => partida && typeof partida === "object")
    .map((partida) => ({
      torneioId:
        typeof partida.torneioId === "string" ||
        typeof partida.torneioId === "number"
          ? partida.torneioId
          : "",
      status: typeof partida.status === "string" ? partida.status : "",
      tipo: typeof partida.tipo === "string" ? partida.tipo : "",
      faseGrupo: !!partida.faseGrupo,
      casa: !!partida.casa,
      adversarioId:
        typeof partida.adversarioId === "string" ? partida.adversarioId : "",
      casaId: typeof partida.casaId === "string" ? partida.casaId : "",
      foraId: typeof partida.foraId === "string" ? partida.foraId : "",
      golsCasa: Math.max(0, Math.floor(Number(partida.golsCasa) || 0)),
      golsFora: Math.max(0, Math.floor(Number(partida.golsFora) || 0)),
    }));
}

function lerHistorico() {
  const historicoRaw = safeStorageGet(STORAGE_KEY);
  if (historicoRaw === cacheHistoricoRaw && cacheHistoricoNormalizado) {
    return cacheHistoricoNormalizado;
  }
  if (!historicoRaw) {
    cacheHistoricoRaw = historicoRaw;
    cacheHistoricoNormalizado = [];
    return [];
  }

  try {
    const historico = JSON.parse(historicoRaw);
    if (!Array.isArray(historico)) {
      cacheHistoricoRaw = historicoRaw;
      cacheHistoricoNormalizado = [];
      return [];
    }

    cacheHistoricoNormalizado = historico
      .map((temporada) => validarTemporada(temporada))
      .filter(Boolean);
    cacheHistoricoRaw = historicoRaw;
    return cacheHistoricoNormalizado;
  } catch (erro) {
    console.error("Erro ao ler o histórico salvo:", erro);
    cacheHistoricoRaw = historicoRaw;
    cacheHistoricoNormalizado = [];
    return [];
  }
}

function salvarHistorico(historico) {
  if (!Array.isArray(historico)) {
    return false;
  }

  const historicoValidado = historico
    .map((temporada) => validarTemporada(temporada))
    .filter(Boolean);

  const historicoRaw = JSON.stringify(historicoValidado);
  const salvo = safeStorageSet(STORAGE_KEY, historicoRaw);
  if (salvo) {
    cacheHistoricoRaw = historicoRaw;
    cacheHistoricoNormalizado = historicoValidado;
    cacheMetricasCarreira = new WeakMap();
  }
  return salvo;
}

const CAMPOS_RESUMO_CARREIRA = [
  "jogos",
  "gols",
  "assistencias",
  "jogosClube",
  "golsClube",
  "assistenciasClube",
  "jogosSelecao",
  "golsSelecao",
  "assistenciasSelecao",
  "caps",
  "motm",
  "cartaoAmarelo",
  "cartaoVermelho",
  "cleanSheets",
  "penaltisDefendidos",
  "penaltisCometidos",
  "minutosJogados",
  "driblesCompletos",
  "desarmes",
  "defesas",
  "jogadasCriadas",
  "premios",
];

function normalizarResumoEstatisticasCarreira(resumo) {
  if (!resumo || typeof resumo !== "object") return null;
  return Object.fromEntries(
    CAMPOS_RESUMO_CARREIRA.map((campo) => [
      campo,
      Math.max(0, Number(resumo[campo]) || 0),
    ]),
  );
}

function normalizarEstatisticasPorClube(estatisticas) {
  if (!estatisticas || typeof estatisticas !== "object") return null;
  return Object.fromEntries(
    Object.entries(estatisticas)
      .filter(
        ([clubeId, dados]) => clubeId && dados && typeof dados === "object",
      )
      .map(([clubeId, dados]) => [
        clubeId,
        {
          jogos: Math.max(0, Number(dados.jogos) || 0),
          gols: Math.max(0, Number(dados.gols) || 0),
          assistencias: Math.max(0, Number(dados.assistencias) || 0),
        },
      ]),
  );
}

function normalizarObjetivosContrato(objetivos) {
  if (!objetivos || typeof objetivos !== "object") {
    return { competicoes: [], gols: 0, assistencias: 0 };
  }
  return {
    competicoes: Array.isArray(objetivos.competicoes)
      ? [...new Set(objetivos.competicoes.filter((item) => typeof item === "string"))]
      : [],
    gols: Math.max(0, Math.floor(Number(objetivos.gols) || 0)),
    assistencias: Math.max(0, Math.floor(Number(objetivos.assistencias) || 0)),
  };
}

function reiniciarContratoCarreira(carreira) {
  carreira.anosContratoRestantes = 0;
  carreira.rompimentosContratoUsados = 0;
  carreira.salarioAtual = 0;
  carreira.confiancaClube = 5;
  carreira.objetivosContrato = { competicoes: [], gols: 0, assistencias: 0 };
  carreira.anoObjetivosAvaliados = 0;
  carreira.rescisaoPeloClube = false;
}

function atualizarConfiancaContrato(carreira, temporada) {
  if (!carreira || !temporada || !carreira.objetivosContrato) return;
  const ano = Number(temporada.ano) || 0;
  if (!ano || Number(carreira.anoObjetivosAvaliados) === ano) return;

  const objetivos = normalizarObjetivosContrato(carreira.objetivosContrato);
  if (!objetivos.competicoes.length && objetivos.gols === 0 && objetivos.assistencias === 0)
    return;
  const trofeus = [
    ...(Array.isArray(temporada.trofeusColetivos) ? temporada.trofeusColetivos : []),
    ...(Array.isArray(temporada.trofeusClube) ? temporada.trofeusClube : []),
  ];
  let variacao = objetivos.competicoes.reduce(
    (total, competicao) => total + (trofeus.includes(competicao) ? 1 : -1),
    0,
  );
  variacao += (Number(temporada.golsClube ?? temporada.gols) || 0) >= objetivos.gols ? 1 : -1;
  variacao += (Number(temporada.assistenciasClube ?? temporada.assistencias) || 0) >= objetivos.assistencias ? 1 : -1;
  carreira.confiancaClube = Math.max(
    0,
    Math.min(10, (Number(carreira.confiancaClube) || 0) + variacao),
  );
  carreira.anoObjetivosAvaliados = ano;
  if (carreira.confiancaClube === 0 && Number(carreira.anosContratoRestantes) > 0) {
    carreira.anosContratoRestantes = 0;
    carreira.rescisaoPeloClube = true;
  }
}

function mapearPosicaoJogadorReal(valor) {
  const codigo = String(valor || "").trim().toUpperCase();
  if (codigo === "ATA") return "CA";
  return POSICOES_CAMPO[codigo] ? codigo : "";
}

function normalizarJogadorReal(valor) {
  if (!valor || typeof valor !== "object") return null;
  const id = String(valor.id || "").trim();
  const nome = String(valor.nome || "").trim().slice(0, 60);
  const anoNascimento = Math.floor(Number(valor.anoNascimento));
  const anoInicio = Math.floor(Number(valor.anoInicio));
  if (
    !id ||
    !nome ||
    !Number.isFinite(anoNascimento) ||
    !Number.isFinite(anoInicio) ||
    anoInicio <= 0
  ) {
    return null;
  }
  return {
    id,
    nome,
    anoNascimento,
    anoInicio,
    idadeLimite: Math.max(
      1,
      Math.min(50, Math.floor(Number(valor.idadeLimite)) || 40),
    ),
    posicao: mapearPosicaoJogadorReal(valor.posicao || valor.posicaoDetalhe) || "CA",
    clube: obterClube(valor.clube)?.id || "",
    nacionalidade: SELECOES.some(
      (selecao) => selecao.id === valor.nacionalidade,
    )
      ? valor.nacionalidade
      : "",
    posicoesRecusadas: Array.isArray(valor.posicoesRecusadas)
      ? valor.posicoesRecusadas
          .filter(
            (item) =>
              typeof item === "string" && /^\d{4}:[A-Z]{2,3}$/.test(item),
          )
          .slice(-12)
      : [],
  };
}

function obterCarreiraAtual() {
  const carreiraRaw = safeStorageGet(STORAGE_KEY_CARREIRA_ATUAL);
  const carreiraPadrao = {
    id: gerarIdRanking(),
    nome: "Jogador",
    posicao: "Centroavante",
    posicaoDetalhe: "CA",
    posicaoInicial: "CA",
    posicaoAtual: "CA",
    posicaoClube: "CA",
    posicaoSelecao: "CA",
    historicoPosicoes: [],
    familiaridadePosicoes: { CA: 100 },
    familiaridadePosicao: 100,
    idadeLimite: IDADE_LIMITE_PADRAO,
    nacionalidade: "",
    baseClube: "",
    subiuProfissional: false,
    clubeBaseDestinoPendente: "",
    clubeAlvo: "",
    anosContratoRestantes: 0,
    rompimentosContratoUsados: 0,
    confiancaClube: 5,
    camisa: 0,
    objetivosContrato: { competicoes: [], gols: 0, assistencias: 0 },
    anoObjetivosAvaliados: 0,
    rescisaoPeloClube: false,
    saldo: 0,
    patrimonio: normalizarPatrimonioCarreira(null),
    empresario: normalizarEmpresarioCarreira(null),
    ofertasExtras: 0,
    reputacaoGeral: 0,
    clubeQualificado: "",
    competicoesQualificadas: [],
    jogadoresEspeciais: true,
    realPlayer: null,
  };
  carreiraPadrao.potencial = calcularPotencialDaCarreira(carreiraPadrao);
  carreiraPadrao.treinoFocado = "";

  if (!carreiraRaw) {
    return carreiraPadrao;
  }

  try {
    const carreira = JSON.parse(carreiraRaw);
    if (!carreira || typeof carreira !== "object") {
      return carreiraPadrao;
    }

    const temporadasCarreira = lerHistorico()
      .filter(
        (temporada) =>
          String(temporada.carreiraId || "") === String(carreira.id || "") ||
          (!temporada.carreiraId && temporada.nome === carreira.nome),
      )
      .sort((a, b) => Number(a.ano) - Number(b.ano));
    const posicaoAtual = normalizarPosicaoDetalhada(
      carreira.posicaoAtual || carreira.posicaoDetalhe || carreira.posicao,
    );
    const historicoPosicoes = normalizarHistoricoPosicoes(
      carreira.historicoPosicoes,
      temporadasCarreira,
    );
    const familiaridadePosicoes =
      carreira.familiaridadePosicoes && typeof carreira.familiaridadePosicoes === "object"
        ? Object.fromEntries(
            Object.entries(carreira.familiaridadePosicoes)
              .filter(([posicao]) => !!POSICOES_CAMPO[normalizarPosicaoDetalhada(posicao)])
              .map(([posicao, valor]) => [
                normalizarPosicaoDetalhada(posicao),
                Math.max(0, Math.min(100, Math.round(Number(valor) || 0))),
              ]),
          )
        : {};
    if (!Object.prototype.hasOwnProperty.call(familiaridadePosicoes, posicaoAtual)) {
      familiaridadePosicoes[posicaoAtual] = 100;
    }

    return {
      id:
        typeof carreira.id === "string" && carreira.id
          ? carreira.id
          : gerarIdRanking(),
      nome: normalizarNome(carreira.nome) || "Jogador",
      posicao: obterNomePosicao(posicaoAtual),
      posicaoDetalhe: normalizarPosicaoDetalhada(
        posicaoAtual,
      ),
      posicaoClube: normalizarPosicaoDetalhada(
        carreira.posicaoClube || posicaoAtual,
      ) || posicaoAtual,
      posicaoSelecao: normalizarPosicaoDetalhada(
        carreira.posicaoSelecao || posicaoAtual,
      ) || posicaoAtual,
      ultimaPosicaoEscolhida: carreira.ultimaPosicaoEscolhida
        ? normalizarPosicaoDetalhada(carreira.ultimaPosicaoEscolhida)
        : "",
      posicaoInicial:
        normalizarPosicaoDetalhada(carreira.posicaoInicial) ||
        historicoPosicoes[0]?.posicao ||
        posicaoAtual,
      posicaoAtual,
      historicoPosicoes,
      familiaridadePosicoes,
      familiaridadePosicao: familiaridadePosicoes[posicaoAtual],
      idadeLimite: Number.isFinite(Number(carreira.idadeLimite))
        ? Math.max(1, Math.min(50, Math.floor(Number(carreira.idadeLimite))))
        : IDADE_LIMITE_PADRAO,
      nacionalidade: SELECOES.some(
        (selecao) => selecao.id === carreira.nacionalidade,
      )
        ? carreira.nacionalidade
        : "",
      clube: obterClube(carreira.clube)?.id || "",
      baseClube: obterBasesDaNacionalidade(carreira.nacionalidade).some(
        (clube) => clube.id === carreira.baseClube,
      )
        ? carreira.baseClube
        : "",
      subiuProfissional:
        typeof carreira.subiuProfissional === "boolean"
          ? carreira.subiuProfissional
          : !!carreira.clube && !ehClubeBase(carreira.clube),
      clubeBaseDestinoPendente:
        obterClube(carreira.clubeBaseDestinoPendente)?.tipo !== "base"
          ? obterClube(carreira.clubeBaseDestinoPendente)?.id || ""
          : "",
      clubeAlvo: !ehClubeBase(carreira.clubeAlvo)
        ? obterClube(carreira.clubeAlvo)?.id || ""
        : "",
      anosContratoRestantes: Number.isFinite(
        Number(carreira.anosContratoRestantes),
      )
        ? Math.max(
            0,
            Math.min(10, Math.floor(Number(carreira.anosContratoRestantes))),
          )
        : 0,
      rompimentosContratoUsados: Number.isFinite(
        Number(carreira.rompimentosContratoUsados),
      )
        ? Math.max(
            0,
            Math.min(
              10,
              Math.floor(Number(carreira.rompimentosContratoUsados)),
            ),
          )
        : 0,
      confiancaClube: Number.isFinite(Number(carreira.confiancaClube))
        ? Math.max(0, Math.min(10, Math.floor(Number(carreira.confiancaClube))))
        : 5,
      camisa: Number.isFinite(Number(carreira.camisa))
        ? Math.max(0, Math.min(99, Math.floor(Number(carreira.camisa))))
        : 0,
      objetivosContrato: normalizarObjetivosContrato(carreira.objetivosContrato),
      anoObjetivosAvaliados: Math.max(0, Math.floor(Number(carreira.anoObjetivosAvaliados) || 0)),
      rescisaoPeloClube: !!carreira.rescisaoPeloClube,
      potencial: calcularPotencialDaCarreira(carreira),
      reputacaoGeral: Number.isFinite(Number(carreira.reputacaoGeral))
        ? Math.max(
            0,
            Math.min(100, Math.floor(Number(carreira.reputacaoGeral))),
          )
        : Math.min(
            35,
            Math.round(
              (lerHistorico()
                .filter((t) => String(t.carreiraId) === String(carreira.id))
                .slice(-1)[0]?.reputacao || 0) * 0.35,
            ),
          ),
      aposentadoriaSelecao: !!carreira.aposentadoriaSelecao,
      aposentadoriaVoluntaria: !!carreira.aposentadoriaVoluntaria,
      salarioAtual: Number.isFinite(Number(carreira.salarioAtual))
        ? Math.max(0, Math.floor(Number(carreira.salarioAtual)))
        : 0,
      saldo: Number.isFinite(Number(carreira.saldo))
        ? Math.max(0, Math.floor(Number(carreira.saldo)))
        : 0,
      patrimonio: normalizarPatrimonioCarreira(carreira.patrimonio),
      empresario: normalizarEmpresarioCarreira(carreira.empresario),
      treinoFocado:
        typeof carreira.treinoFocado === "string" ? carreira.treinoFocado : "",
      ofertasExtras: Math.max(
        0,
        Math.min(5, Math.floor(Number(carreira.ofertasExtras) || 0)),
      ),
      clubeQualificado: obterClube(carreira.clubeQualificado)?.id || "",
      competicoesQualificadas: Array.isArray(carreira.competicoesQualificadas)
        ? carreira.competicoesQualificadas.filter(
            (nome) => typeof nome === "string",
          )
        : [],
      resumoEstatisticas: normalizarResumoEstatisticasCarreira(
        carreira.resumoEstatisticas,
      ),
      estatisticasPorClube: normalizarEstatisticasPorClube(
        carreira.estatisticasPorClube,
      ),
      jogadoresEspeciais: carreira.jogadoresEspeciais !== false,
      realPlayer: normalizarJogadorReal(carreira.realPlayer),
    };
  } catch (erro) {
    console.error("Erro ao ler a carreira atual:", erro);
    return carreiraPadrao;
  }
}

function salvarCarreiraAtual(carreira) {
  const carreiraAtual = carreira || obterCarreiraAtual();
  return safeStorageSet(
    STORAGE_KEY_CARREIRA_ATUAL,
    JSON.stringify({
      id:
        typeof carreiraAtual.id === "string" && carreiraAtual.id
          ? carreiraAtual.id
          : gerarIdRanking(),
      nome: normalizarNome(carreiraAtual.nome) || "Jogador",
      posicao:
        typeof carreiraAtual.posicao === "string"
          ? carreiraAtual.posicao
          : "Centroavante",
      posicaoDetalhe: normalizarPosicaoDetalhada(
        carreiraAtual.posicaoDetalhe || carreiraAtual.posicao,
      ),
      posicaoInicial:
        normalizarPosicaoDetalhada(carreiraAtual.posicaoInicial) ||
        normalizarPosicaoDetalhada(carreiraAtual.posicaoDetalhe || carreiraAtual.posicao),
      posicaoAtual: normalizarPosicaoDetalhada(
        carreiraAtual.posicaoAtual || carreiraAtual.posicaoDetalhe || carreiraAtual.posicao,
      ),
      ultimaPosicaoEscolhida: carreiraAtual.ultimaPosicaoEscolhida
        ? normalizarPosicaoDetalhada(carreiraAtual.ultimaPosicaoEscolhida)
        : "",
      historicoPosicoes: normalizarHistoricoPosicoes(
        carreiraAtual.historicoPosicoes,
        obterTemporadasDaCarreira(carreiraAtual),
      ),
      familiaridadePosicoes:
        carreiraAtual.familiaridadePosicoes && typeof carreiraAtual.familiaridadePosicoes === "object"
          ? carreiraAtual.familiaridadePosicoes
          : {},
      familiaridadePosicao: obterFamiliaridadePosicao(
        carreiraAtual,
        carreiraAtual.posicaoAtual || carreiraAtual.posicaoDetalhe || carreiraAtual.posicao,
      ),
      idadeLimite: Number.isFinite(Number(carreiraAtual.idadeLimite))
        ? Math.max(1, Math.min(50, Math.floor(Number(carreiraAtual.idadeLimite))))
        : IDADE_LIMITE_PADRAO,
      nacionalidade: SELECOES.some(
        (selecao) => selecao.id === carreiraAtual.nacionalidade,
      )
        ? carreiraAtual.nacionalidade
        : "",
      clube: obterClube(carreiraAtual.clube)?.id || "",
      baseClube: obterBasesDaNacionalidade(carreiraAtual.nacionalidade).some(
        (clube) => clube.id === carreiraAtual.baseClube,
      )
        ? carreiraAtual.baseClube
        : "",
      subiuProfissional: !!carreiraAtual.subiuProfissional,
      clubeBaseDestinoPendente:
        obterClube(carreiraAtual.clubeBaseDestinoPendente)?.tipo !== "base"
          ? obterClube(carreiraAtual.clubeBaseDestinoPendente)?.id || ""
          : "",
      clubeAlvo: !ehClubeBase(carreiraAtual.clubeAlvo)
        ? obterClube(carreiraAtual.clubeAlvo)?.id || ""
        : "",
      anosContratoRestantes: Number.isFinite(
        Number(carreiraAtual.anosContratoRestantes),
      )
        ? Math.max(
            0,
            Math.min(
              10,
              Math.floor(Number(carreiraAtual.anosContratoRestantes)),
            ),
          )
        : 0,
      rompimentosContratoUsados: Number.isFinite(
        Number(carreiraAtual.rompimentosContratoUsados),
      )
        ? Math.max(
            0,
            Math.min(
              10,
              Math.floor(Number(carreiraAtual.rompimentosContratoUsados)),
            ),
          )
        : 0,
      confiancaClube: Math.max(0, Math.min(10, Math.floor(Number(carreiraAtual.confiancaClube ?? 5)))),
      camisa: Math.max(0, Math.min(99, Math.floor(Number(carreiraAtual.camisa) || 0))),
      objetivosContrato: normalizarObjetivosContrato(carreiraAtual.objetivosContrato),
      anoObjetivosAvaliados: Math.max(0, Math.floor(Number(carreiraAtual.anoObjetivosAvaliados) || 0)),
      rescisaoPeloClube: !!carreiraAtual.rescisaoPeloClube,
      potencial: calcularPotencialDaCarreira(carreiraAtual),
      reputacaoGeral: Math.max(
        0,
        Math.min(100, Math.floor(Number(carreiraAtual.reputacaoGeral) || 0)),
      ),

      aposentadoriaSelecao: !!carreiraAtual.aposentadoriaSelecao,
      aposentadoriaVoluntaria: !!carreiraAtual.aposentadoriaVoluntaria,
      salarioAtual: Number.isFinite(Number(carreiraAtual.salarioAtual))
        ? Math.max(0, Math.floor(Number(carreiraAtual.salarioAtual)))
        : 0,
      saldo: Number.isFinite(Number(carreiraAtual.saldo))
        ? Math.max(0, Math.floor(Number(carreiraAtual.saldo)))
        : 0,
      patrimonio: normalizarPatrimonioCarreira(carreiraAtual.patrimonio),
      empresario: normalizarEmpresarioCarreira(carreiraAtual.empresario),
      ofertasExtras: Math.max(
        0,
        Math.min(5, Math.floor(Number(carreiraAtual.ofertasExtras) || 0)),
      ),
      clubeQualificado: obterClube(carreiraAtual.clubeQualificado)?.id || "",
      competicoesQualificadas: Array.isArray(
        carreiraAtual.competicoesQualificadas,
      )
        ? carreiraAtual.competicoesQualificadas.filter(
            (nome) => typeof nome === "string",
          )
        : [],
      resumoEstatisticas: normalizarResumoEstatisticasCarreira(
        carreiraAtual.resumoEstatisticas,
      ),
      estatisticasPorClube: normalizarEstatisticasPorClube(
        carreiraAtual.estatisticasPorClube,
      ),
      jogadoresEspeciais: carreiraAtual.jogadoresEspeciais !== false,
      realPlayer: normalizarJogadorReal(carreiraAtual.realPlayer),
    }),
  );
}

function normalizarRanking(ranking) {
  if (!Array.isArray(ranking)) {
    return [];
  }

  return ranking
    .filter((carreira) => carreira && typeof carreira === "object")
    .map((carreira) => ({
      ...carreira,
      id: carreira.id || gerarIdRanking(),
      nome: normalizarNome(carreira.nome) || "Jogador",
      posicao: typeof carreira.posicao === "string" ? carreira.posicao : "-",
      posicaoDetalhe: normalizarPosicaoDetalhada(
        carreira.posicaoDetalhe || carreira.posicao,
      ),
      posicaoInicial:
        normalizarPosicaoDetalhada(carreira.posicaoInicial) ||
        normalizarPosicaoDetalhada(carreira.posicaoDetalhe || carreira.posicao),
      posicaoAtual: normalizarPosicaoDetalhada(
        carreira.posicaoAtual || carreira.posicaoDetalhe || carreira.posicao,
      ),
      historicoPosicoes: normalizarHistoricoPosicoes(
        carreira.historicoPosicoes,
        carreira.temporadas,
      ),
      familiaridadePosicoes:
        carreira.familiaridadePosicoes && typeof carreira.familiaridadePosicoes === "object"
          ? carreira.familiaridadePosicoes
          : {},
      nacionalidade: SELECOES.some(
        (selecao) => selecao.id === carreira.nacionalidade,
      )
        ? carreira.nacionalidade
        : "",
      clube: obterClube(carreira.clube)?.id || "",
      idadeLimite: Number.isFinite(Number(carreira.idadeLimite))
        ? Math.max(1, Math.min(50, Math.floor(Number(carreira.idadeLimite))))
        : IDADE_LIMITE_PADRAO,
      jogos: Number.isFinite(Number(carreira.jogos))
        ? Math.max(0, Math.floor(Number(carreira.jogos)))
        : 0,
      gols: Number.isFinite(Number(carreira.gols))
        ? Math.max(0, Math.floor(Number(carreira.gols)))
        : 0,
      assistencias: Number.isFinite(Number(carreira.assistencias))
        ? Math.max(0, Math.floor(Number(carreira.assistencias)))
        : 0,
      premios: Number.isFinite(Number(carreira.premios))
        ? Math.max(0, Math.floor(Number(carreira.premios)))
        : 0,
      trofeusColetivos: Array.isArray(carreira.trofeusColetivos)
        ? carreira.trofeusColetivos.filter(
            (trofeu) => typeof trofeu === "string",
          )
        : [],
      trofeusIndividuais: Array.isArray(carreira.trofeusIndividuais)
        ? carreira.trofeusIndividuais.filter(
            (trofeu) => typeof trofeu === "string",
          )
        : [],
      temporadas: Array.isArray(carreira.temporadas)
        ? carreira.temporadas.map(validarTemporada).filter(Boolean)
        : [],
      resumoEstatisticas: normalizarResumoEstatisticasCarreira(
        carreira.resumoEstatisticas,
      ),
      estatisticasPorClube: normalizarEstatisticasPorClube(
        carreira.estatisticasPorClube,
      ),
    }));
}

function lerRanking() {
  const ranking = safeStorageGet(STORAGE_KEY_RANKING);
  if (!ranking) {
    return [];
  }

  try {
    return normalizarRanking(JSON.parse(ranking));
  } catch (erro) {
    console.error("Erro ao ler o ranking armazenado:", erro);
    return [];
  }
}

function salvarRanking(ranking) {
  if (!Array.isArray(ranking)) {
    return false;
  }

  const salvo = safeStorageSet(
    STORAGE_KEY_RANKING,
    JSON.stringify(normalizarRanking(ranking)),
  );
  if (salvo) cacheMetricasCarreira = new WeakMap();
  return salvo;
}

async function confirmarAcao(mensagem, titulo = "Confirmar ação") {
  await aguardarCarregamentosFootMain();
  return new Promise((resolve) => {
    const overlay = document.getElementById("modal-confirmacao");
    const tituloEl = document.getElementById("modal-titulo");
    const mensagemEl = document.getElementById("modal-mensagem");
    const btnCancelar = document.getElementById("modal-cancelar");
    const btnConfirmar = document.getElementById("modal-confirmar");

    if (!overlay || !btnCancelar || !btnConfirmar) {
      // Fallback: se o modal não existir, usa o confirm() nativo.
      resolve(confirm(mensagem));
      return;
    }

    tituloEl.textContent = titulo;
    mensagemEl.textContent = mensagem;

    const fechar = (resultado) => {
      overlay.hidden = true;
      document.removeEventListener("keydown", aoTeclar);
      btnCancelar.removeEventListener("click", aoCancelar);
      btnConfirmar.removeEventListener("click", aoConfirmar);
      overlay.removeEventListener("click", aoClicarFora);
      resolve(resultado);
    };

    const aoCancelar = () => fechar(false);
    const aoConfirmar = () => fechar(true);
    const aoClicarFora = (evento) => {
      if (evento.target === overlay) {
        fechar(false);
      }
    };
    const aoTeclar = (evento) => {
      if (evento.key === "Escape") {
        fechar(false);
      } else if (evento.key === "Enter") {
        fechar(true);
      }
    };

    btnCancelar.addEventListener("click", aoCancelar);
    btnConfirmar.addEventListener("click", aoConfirmar);
    overlay.addEventListener("click", aoClicarFora);
    document.addEventListener("keydown", aoTeclar);

    overlay.hidden = false;
    btnConfirmar.focus();
  });
}

async function mostrarAvisoCamisa(titulo, htmlMensagem, icone = "👕") {
  await aguardarCarregamentosFootMain();
  return new Promise((resolve) => {
    const overlay = document.getElementById("modal-camisa");
    const tituloEl = document.getElementById("modal-camisa-titulo");
    const mensagemEl = document.getElementById("modal-camisa-mensagem");
    const iconeEl = document.getElementById("modal-camisa-icone");
    const botao = document.getElementById("modal-camisa-entendi");
    if (!overlay || !botao) {
      resolve();
      return;
    }
    tituloEl.textContent = titulo;
    mensagemEl.innerHTML = htmlMensagem;
    iconeEl.textContent = icone;
    const fechar = () => {
      overlay.hidden = true;
      botao.removeEventListener("click", fechar);
      document.removeEventListener("keydown", aoTeclar);
      overlay.removeEventListener("click", aoClicarFora);
      resolve();
    };
    const aoTeclar = (evento) => {
      if (evento.key === "Escape" || evento.key === "Enter") fechar();
    };
    const aoClicarFora = (evento) => {
      if (evento.target === overlay) fechar();
    };
    botao.addEventListener("click", fechar);
    document.addEventListener("keydown", aoTeclar);
    overlay.addEventListener("click", aoClicarFora);
    overlay.hidden = false;
    botao.focus();
  });
}

async function escolherAcaoContrato(
  clube,
  temporadasRestantes,
  mensagemExtra = "",
) {
  await aguardarCarregamentosFootMain();
  return new Promise((resolve) => {
    const overlay = document.getElementById("modal-confirmacao");
    const caixa = overlay?.querySelector(".modal-caixa");
    const tituloEl = document.getElementById("modal-titulo");
    const mensagemEl = document.getElementById("modal-mensagem");
    const btnManter = document.getElementById("modal-cancelar");
    const btnTransferencias = document.getElementById("modal-confirmar");
    const filtroLigaContainer = document.getElementById(
      "filtro-liga-clube-alvo",
    );
    const opcoesEl = document.getElementById("modal-opcoes-clube");
    const icone = overlay?.querySelector(".modal-icone");

    if (
      !overlay ||
      !caixa ||
      !tituloEl ||
      !mensagemEl ||
      !btnManter ||
      !btnTransferencias
    ) {
      throw new Error("O diálogo de contrato ativo não está disponível.");
    }

    const estadoAnterior = {
      titulo: tituloEl.textContent,
      mensagem: mensagemEl.textContent,
      manter: btnManter.textContent,
      transferencias: btnTransferencias.innerHTML,
      classeManter: btnManter.className,
      classeTransferencias: btnTransferencias.className,
      icone: icone?.textContent,
      classeCaixa: caixa.className,
      filtroOculto: filtroLigaContainer?.hidden,
      opcoesOcultas: opcoesEl?.hidden,
    };
    const fechar = (escolha) => {
      overlay.hidden = true;
      document.removeEventListener("keydown", aoTeclar);
      btnManter.removeEventListener("click", aoManter);
      btnTransferencias.removeEventListener("click", aoTransferencias);
      overlay.removeEventListener("click", aoClicarFora);
      tituloEl.textContent = estadoAnterior.titulo;
      mensagemEl.textContent = estadoAnterior.mensagem;
      btnManter.textContent = estadoAnterior.manter;
      btnTransferencias.innerHTML = estadoAnterior.transferencias;
      btnManter.className = estadoAnterior.classeManter;
      btnTransferencias.className = estadoAnterior.classeTransferencias;
      caixa.className = estadoAnterior.classeCaixa;
      if (icone) icone.textContent = estadoAnterior.icone;
      if (filtroLigaContainer)
        filtroLigaContainer.hidden = estadoAnterior.filtroOculto;
      if (opcoesEl) opcoesEl.hidden = estadoAnterior.opcoesOcultas;
      resolve(escolha);
    };
    const aoManter = () => fechar("manter");
    const aoTransferencias = () => fechar("transferencias");
    const aoClicarFora = (evento) => {
      if (evento.target === overlay) fechar(null);
    };
    const aoTeclar = (evento) => {
      if (evento.key === "Escape") fechar(null);
      else if (evento.key === "Enter") fechar("transferencias");
    };

    tituloEl.textContent = "Contrato ativo";
    mensagemEl.textContent = `Você ainda tem contrato com ${obterClube(clube)?.nome || "seu clube atual"} por ${temporadasRestantes} ${temporadasRestantes === 1 ? "temporada" : "temporadas"}.${mensagemExtra ? ` ${mensagemExtra}` : ""}`;
    btnManter.textContent = "Gerar nova temporada";
    const propostasPrevistas = preverPropostasJanela(obterCarreiraAtual());
    btnTransferencias.innerHTML = `Janela de transferências <span class="modal-btn__propostas">${propostasPrevistas} ${propostasPrevistas === 1 ? "proposta" : "propostas"}</span>`;
    btnManter.className = "modal-btn modal-btn--decisao modal-btn--continuar";
    btnTransferencias.className =
      "modal-btn modal-btn--decisao modal-btn--transferencias";
    caixa.classList.add("modal-caixa--decisao-contrato");
    if (icone) icone.textContent = "⚽";
    if (filtroLigaContainer) filtroLigaContainer.hidden = true;
    if (opcoesEl) opcoesEl.hidden = true;
    btnManter.addEventListener("click", aoManter);
    btnTransferencias.addEventListener("click", aoTransferencias);
    overlay.addEventListener("click", aoClicarFora);
    document.addEventListener("keydown", aoTeclar);
    overlay.hidden = false;
    btnManter.focus();
  });
}

async function removerItemRanking(id) {
  const rankingAtual = lerRanking();
  const carreira = rankingAtual.find((item) => String(item.id) === String(id));
  const nomeCarreira = carreira ? carreira.nome : "esta carreira";

  const confirmado = await confirmarAcao(
    `Tem certeza que deseja apagar "${nomeCarreira}" do ranking?\n\nEsta ação não pode ser desfeita.`,
    "Apagar carreira",
  );

  if (!confirmado) {
    return;
  }

  const rankingFiltrado = rankingAtual.filter(
    (carreira) => String(carreira.id) !== String(id),
  );

  salvarRanking(rankingFiltrado);
  renderRanking();
}

function calcularPontuacao(carreira) {
  const trofeusColetivos = Array.isArray(carreira.trofeusColetivos)
    ? carreira.trofeusColetivos.length
    : 0;
  const trofeusIndividuais = Array.isArray(carreira.trofeusIndividuais)
    ? carreira.trofeusIndividuais.length
    : 0;

  return (
    Number(carreira.gols || 0) * 3 +
    Number(carreira.assistencias || 0) * 2 +
    Number(carreira.premios || 0) * 5 +
    Number(carreira.jogos || 0) +
    Number(carreira.motmTotal || 0) * 4 -
    Number(carreira.cartoesTotais?.vermelhos || 0) * 2 +
    trofeusColetivos * 12 +
    trofeusIndividuais * 15
  );
}

function sortearPremio(chance) {
  return Math.random() < chance;
}

function simularCampeaoCopinhaTemporada(
  nacionalidade,
  clubeJogador,
  overallJogador,
) {
  const times = obterClubesCopinhaDaNacionalidade(nacionalidade);
  if (times.length < 8 || !times.some((time) => time.id === clubeJogador))
    return false;

  const grupos = [[], [], [], []];
  const sorteados = [...times];
  for (let indice = sorteados.length - 1; indice > 0; indice--) {
    const sorteado = Math.floor(Math.random() * (indice + 1));
    [sorteados[indice], sorteados[sorteado]] = [
      sorteados[sorteado],
      sorteados[indice],
    ];
  }
  sorteados.forEach((time, indice) =>
    grupos[indice % grupos.length].push(time.id),
  );

  const potenciasConfiguradas = getConfig().clubes?.potencias || {};
  const forcas = new Map(
    times.map((time) => [
      time.id,
      Math.max(35, Math.min(99, Number(potenciasConfiguradas[time.id]) || 65)),
    ]),
  );
  const obterForca = (id) => {
    const impactoJogador =
      id === clubeJogador
        ? Math.max(-8, Math.min(8, (Number(overallJogador) - 65) * 0.3))
        : 0;
    return Math.max(35, Math.min(99, forcas.get(id) + impactoJogador));
  };
  const sortearGols = (lambda) => {
    const limite = Math.exp(-lambda);
    let produto = 1;
    let gols = 0;
    do {
      gols++;
      produto *= Math.random();
    } while (produto > limite);
    return gols - 1;
  };
  const simularMataMata = (casaId, foraId) => {
    const diferenca = (obterForca(casaId) - obterForca(foraId)) / 25;
    const golsCasa = sortearGols(Math.max(0.25, 1.35 + diferenca * 0.5));
    const golsFora = sortearGols(Math.max(0.25, 1.15 - diferenca * 0.5));
    if (golsCasa > golsFora) return casaId;
    if (golsFora > golsCasa) return foraId;
    const chanceCasa = Math.max(0.2, Math.min(0.8, 0.5 + diferenca / 4));
    return Math.random() < chanceCasa ? casaId : foraId;
  };

  const classificados = grupos.map((grupo) => {
    const tabela = grupo.map((id) => ({ id, pontos: 0, saldo: 0, gols: 0 }));
    const tabelaPorId = new Map(tabela.map((time) => [time.id, time]));
    for (let indiceCasa = 0; indiceCasa < grupo.length; indiceCasa++) {
      for (
        let indiceFora = indiceCasa + 1;
        indiceFora < grupo.length;
        indiceFora++
      ) {
        const casaId = grupo[indiceCasa];
        const foraId = grupo[indiceFora];
        const diferenca = (obterForca(casaId) - obterForca(foraId)) / 25;
        const golsCasa = sortearGols(Math.max(0.25, 1.35 + diferenca * 0.5));
        const golsFora = sortearGols(Math.max(0.25, 1.15 - diferenca * 0.5));
        const registroCasa = tabelaPorId.get(casaId);
        const registroFora = tabelaPorId.get(foraId);
        registroCasa.gols += golsCasa;
        registroFora.gols += golsFora;
        registroCasa.saldo += golsCasa - golsFora;
        registroFora.saldo += golsFora - golsCasa;
        if (golsCasa > golsFora) registroCasa.pontos += 3;
        else if (golsFora > golsCasa) registroFora.pontos += 3;
        else {
          registroCasa.pontos++;
          registroFora.pontos++;
        }
      }
    }
    return tabela
      .sort(
        (a, b) => b.pontos - a.pontos || b.saldo - a.saldo || b.gols - a.gols,
      )
      .slice(0, 2)
      .map((time) => time.id);
  });

  const confrontosQuartas = [
    [classificados[0][0], classificados[1][1]],
    [classificados[1][0], classificados[0][1]],
    [classificados[2][0], classificados[3][1]],
    [classificados[3][0], classificados[2][1]],
  ];
  const vencedoresQuartas = confrontosQuartas.map(([casaId, foraId]) =>
    simularMataMata(casaId, foraId),
  );
  const vencedoresSemifinais = [
    simularMataMata(vencedoresQuartas[0], vencedoresQuartas[1]),
    simularMataMata(vencedoresQuartas[2], vencedoresQuartas[3]),
  ];
  return (
    simularMataMata(vencedoresSemifinais[0], vencedoresSemifinais[1]) ===
    clubeJogador
  );
}

function obterCompeticoesSelecao(
  nacionalidade,
  ano,
  temporadasAnteriores = [],
) {
  const selecao = SELECOES.find((item) => item.id === nacionalidade);
  if (!selecao) return [];

  const anoCopaDoMundo =
    ano >= ANO_BASE_COPA_DO_MUNDO_SELECOES &&
    (ano - ANO_BASE_COPA_DO_MUNDO_SELECOES) % CICLO_COPA_DO_MUNDO_SELECOES ===
      0 &&
    obterClassificacaoCopaPorForca(nacionalidade).classificado;
  const anoInicioContinental = ANO_BASE_EVENTOS_SELECOES;
  const anoTorneioRegional =
    ano >= anoInicioContinental &&
    (ano - anoInicioContinental) % CICLO_COPA_DO_MUNDO_SELECOES === 0;

  const competicoes = [];
  const anoInicioEliminatorias = ANO_BASE_COPA_DO_MUNDO_SELECOES + 1;
  const anoNoCicloEliminatorias =
    ano >= anoInicioEliminatorias
      ? (ano - anoInicioEliminatorias) % CICLO_COPA_DO_MUNDO_SELECOES
      : -1;
  const anoDeEliminatorias =
    anoNoCicloEliminatorias >= 0 && anoNoCicloEliminatorias <= 2;
  if (anoDeEliminatorias) competicoes.push("Eliminatórias da Copa do Mundo");
  if (anoCopaDoMundo) competicoes.push("Copa do Mundo");
  if (anoTorneioRegional) {
    competicoes.push(
      {
        americaSul: "Copa América",
        europa: "Eurocopa",
        americaNorte: "Copa Ouro",
        africa: "Copa das Nações Africanas",
        asia: "Copa da Ásia",
        oceania: "Copa das Nações da OFC",
      }[selecao.regiao],
    );
    competicoes.push("Olimpíadas");
  }
  return competicoes.filter(Boolean);
}

function gerarTrofeusSelecao(nacionalidade, ano, multiplicadorTitulos) {
  const selecao = SELECOES.find((item) => item.id === nacionalidade);
  const anoCopaDoMundo =
    ano >= ANO_BASE_COPA_DO_MUNDO_SELECOES &&
    (ano - ANO_BASE_COPA_DO_MUNDO_SELECOES) % CICLO_COPA_DO_MUNDO_SELECOES ===
      0;
  const anoInicioContinental = ANO_BASE_EVENTOS_SELECOES;
  const anoTorneioRegional =
    ano >= anoInicioContinental &&
    (ano - anoInicioContinental) % CICLO_COPA_DO_MUNDO_SELECOES === 0;
  if (!selecao || (!anoCopaDoMundo && !anoTorneioRegional)) {
    return [];
  }

  const competicoes = [];
  if (anoTorneioRegional) {
    const regioesAmerica = ["americaSul", "americaNorte"];
    const regioesElegiveis = regioesAmerica.includes(selecao.regiao)
      ? regioesAmerica
      : [selecao.regiao];
    competicoes.push({
      nome: {
        americaSul: "Copa América",
        europa: "Eurocopa",
        americaNorte: "Copa Ouro",
        africa: "Copa das Nações Africanas",
        asia: "Copa da Ásia",
        oceania: "Copa das Nações da OFC",
      }[selecao.regiao],
      participantes: SELECOES.filter((item) =>
        regioesElegiveis.includes(item.regiao),
      ),
    });
  }
  if (anoTorneioRegional)
    competicoes.push({ nome: "Olimpíadas", participantes: SELECOES });
  const configPotencias = getConfig().selecao.potencias;
  const obterPotencia = (item) =>
    Math.min(100, Math.max(1, Number(configPotencias[item.id]) || 1));
  const potenciaSelecionada = obterPotencia(selecao);
  const trofeus = [];

  for (const competicao of competicoes) {
    if (!competicao.participantes.some((item) => item.id === nacionalidade)) {
      continue;
    }

    const potenciaTotal = competicao.participantes.reduce(
      (total, item) => total + obterPotencia(item),
      0,
    );
    if (
      sortearPremio(
        (potenciaSelecionada / potenciaTotal) * multiplicadorTitulos,
      )
    ) {
      trofeus.push(competicao.nome);
    }
  }

  return trofeus;
}

function gerarTrofeusTemporada(
  posicao,
  jogos,
  gols,
  assistencias,
  ano,
  idade,
  temporadasAnteriores = [],
  nacionalidade = "",
  clubeId = "",
  eventos = [],
  overall = OVERALL_PADRAO,
  posicaoDetalhe = "",
  convocado = false,
  atributos = null,
  simularCopinha = true,
  rankingLiga = null,
  jogadorId = "",
) {
  const cfg = getConfig();
  const t = cfg.titulos;
  const multColetivos = cfg.geral.multiplicadorTitulos;
  const multIndividuais = cfg.geral.multiplicadorPremios;
  const forcaClube = Math.max(
    1,
    Math.min(100, Number(cfg.clubes?.potencias?.[clubeId]) || 70),
  );
  const fatorClube = 0.4 + forcaClube / 125;
  const nomesTrofeus = obterNomesTrofeusClube(clubeId);
  const clubeJogador = obterClube(clubeId);
  const jogadorEmClubeProfissional =
    !!clubeJogador && clubeJogador.tipo !== "base";

  const trofeusColetivos = [];
  const trofeusIndividuais = [];
  const finalizarCompeticoes = window.FootMainPerformance?.start(
    "competicoes_continentais_e_internacionais",
  );
  const temporadaAtual = Number(ano) || ANO_INICIAL;
  const ciclo = Math.max(1, Number(t.cicloCopaDoMundo) || 4);
  const cicloCopaDoMundo =
    temporadaAtual >= ANO_BASE_COPA_DO_MUNDO_SELECOES &&
    (temporadaAtual - ANO_BASE_COPA_DO_MUNDO_SELECOES) %
      CICLO_COPA_DO_MUNDO_SELECOES ===
      0;
  const anoInicioMundial = Number(t.anoInicioMundialClubes) || 2029;
  const anoCopaDoMundoDeClubes =
    temporadaAtual >= anoInicioMundial &&
    (temporadaAtual - anoInicioMundial) % ciclo === 0;
  const competicao = determinarCompeticaoContinental(clubeId);

  // ====== Competição continental principal (já existente) ======
  if (
    competicao.principal &&
    jogos >= 35 &&
    sortearPremio(t.chanceCopaContinental * multColetivos * fatorClube)
  ) {
    trofeusColetivos.push(competicao.principal);
  }
  if (
    jogos >= 30 &&
    sortearPremio(t.chanceLigaNacional * multColetivos * fatorClube)
  ) {
    trofeusColetivos.push(nomesTrofeus.liga);
  }
  if (
    jogos >= 25 &&
    sortearPremio(t.chanceCopaNacional * multColetivos * fatorClube)
  ) {
    trofeusColetivos.push(nomesTrofeus.copa);
  }

  // ====== Competições secundárias (novas) ======
  if (competicao.secundaria && jogos >= 30) {
    const chance =
      competicao.secundaria === "Europa League"
        ? t.chanceEuropaLeague || 0.2
        : competicao.secundaria === "Copa Sul-Americana"
          ? t.chanceSulAmericana || 0.16
          : t.chanceConferenceLeague || 0.18;
    if (sortearPremio(chance * multColetivos * fatorClube)) {
      trofeusColetivos.push(competicao.secundaria);
    }
  }

  // ====== Estaduais (clubes brasileiros) ======
  const estadual = ESTADUAIS_BRASIL[clubeId];
  if (
    estadual &&
    jogos >= 20 &&
    sortearPremio((t.chanceEstadual || 0.4) * multColetivos * fatorClube)
  ) {
    trofeusColetivos.push(estadual);
  }

  // ====== Copa do Mundo / torneios de seleção (existente) ======
  const vagaCopaConquistada =
    obterClassificacaoCopaPorForca(nacionalidade).classificado;
  if (
    convocado &&
    jogos >= 1 &&
    cicloCopaDoMundo &&
    vagaCopaConquistada &&
    sortearPremio(t.chanceCopaDoMundo * multColetivos)
  ) {
    trofeusColetivos.push("Copa do Mundo");
  }
  if (convocado) {
    trofeusColetivos.push(
      ...gerarTrofeusSelecao(nacionalidade, temporadaAtual, multColetivos),
    );
  }

  // ====== Mundial de Clubes / Intercontinental ======
  const ganhouContinentalNestaTemporada = trofeusColetivos.includes(
    nomesTrofeus.continental,
  );
  const inicioCicloMundial =
    ANO_INICIAL + Math.floor((temporadaAtual - ANO_INICIAL) / ciclo) * ciclo;
  const ganhouContinentalNoCiclo =
    ganhouContinentalNestaTemporada ||
    temporadasAnteriores.some(
      (temporada) =>
        Number(temporada.ano) >= inicioCicloMundial &&
        Number(temporada.ano) <= temporadaAtual &&
        Array.isArray(temporada.trofeusColetivos) &&
        temporada.trofeusColetivos.some(ehTituloContinental),
    );

  if (
    jogos >= 35 &&
    ganhouContinentalNestaTemporada &&
    sortearPremio(t.chanceIntercontinental * multColetivos * fatorClube)
  ) {
    trofeusColetivos.push("Intercontinental");
  }
  if (
    jogos >= 35 &&
    anoCopaDoMundoDeClubes &&
    ganhouContinentalNoCiclo &&
    sortearPremio(t.chanceMundialClubes * multColetivos * fatorClube)
  ) {
    trofeusColetivos.push("Copa do Mundo de Clubes");
  }

  // ====== Supercopas (novas) ======
  const tempAnterior = temporadasAnteriores[temporadasAnteriores.length - 1];
  if (tempAnterior) {
    const ganhouLigaAnt = (tempAnterior.trofeusColetivos || []).includes(
      nomesTrofeus.liga,
    );
    const ganhouCopaAnt = (tempAnterior.trofeusColetivos || []).includes(
      nomesTrofeus.copa,
    );
    const ganhouContAnt = (tempAnterior.trofeusColetivos || []).some(
      ehTituloCompeticaoContinental,
    );
    if (
      ganhouLigaAnt &&
      ganhouCopaAnt &&
      sortearPremio((t.chanceSupercopaNacional || 0.28) * multColetivos)
    ) {
      trofeusColetivos.push("Supercopa Nacional");
    }
    if (
      ganhouContAnt &&
      sortearPremio((t.chanceSupercopaContinental || 0.3) * multColetivos)
    ) {
      trofeusColetivos.push("Supercopa Continental");
    }
  }

  // ====== Competições de base (novas) ======
  const anoMundialDeBase =
    temporadaAtual > ANO_INICIAL &&
    (temporadaAtual - (ANO_INICIAL + 1)) % 2 === 0 &&
    !cicloCopaDoMundo;
  if (
    convocado &&
    Number(idade) <= 20 &&
    anoMundialDeBase &&
    sortearPremio((t.chanceMundialSub20 || 0.14) * multColetivos)
  ) {
    trofeusColetivos.push("Mundial Sub-20");
  }
  if (
    convocado &&
    Number(idade) <= 17 &&
    anoMundialDeBase &&
    sortearPremio((t.chanceMundialSub17 || 0.1) * multColetivos)
  ) {
    trofeusColetivos.push("Mundial Sub-17");
  }

  finalizarCompeticoes?.();
  const finalizarPremiosIndividuais = window.FootMainPerformance?.start(
    "premios_individuais",
  );
  // ====== Prêmios individuais existentes ======
  const eventosDeDesempenho = Array.isArray(eventos) ? eventos : [];
  const defesasDecisivas = eventosDeDesempenho.filter((e) =>
    ["defesa-ultimo-lance", "penalti-defendido", "falta-defendida"].includes(
      e.tipo,
    ),
  ).length;

  const acoesDefensivasDecisivas = eventosDeDesempenho.filter((e) =>
    ["contra-ataque-desarmado", "interceptacao-decisiva"].includes(e.tipo),
  ).length;

  if (
    categoriaPosicao(posicao) === "zag" &&
    ["ZCE", "ZCD", "LE", "LD"].includes(
      normalizarPosicaoDetalhada(posicaoDetalhe),
    ) &&
    jogos >= 25 &&
    (acoesDefensivasDecisivas >= 1 || overall >= 82) &&
    sortearPremio(t.chanceBolaDeOuroZagueiro * multIndividuais)
  ) {
    trofeusIndividuais.push("Defender of the Year");
  }

  if (
    categoriaPosicao(posicao) === "go" &&
    jogos >= 20 &&
    (defesasDecisivas >= 1 || overall >= 80) &&
    sortearPremio(t.chanceBolaDeOuroGoleiro * multIndividuais)
  ) {
    trofeusIndividuais.push("GoalKeeper of the year");
  }

  const jaGanhouGoldenBoy = temporadasAnteriores.some(
    (temporada) =>
      Array.isArray(temporada.trofeusIndividuais) &&
      temporada.trofeusIndividuais.includes("Golden Boy"),
  );
  if (
    !jaGanhouGoldenBoy &&
    Number(idade) <= 20 &&
    Number(idade) >= 0 &&
    (gols >= 10 || assistencias >= 8 || gols + assistencias >= 15) &&
    sortearPremio(t.chanceGoldenBoy * multIndividuais)
  ) {
    trofeusIndividuais.push("Golden Boy");
  }
  if (
    categoriaPosicao(posicao) === "go" &&
    jogos >= 30 &&
    sortearPremio(t.chanceLuvaDeOuro * multIndividuais)
  ) {
    trofeusIndividuais.push("Luva de Ouro");
  }

  // ====== Novos prêmios individuais ======
  const fin = Number(atributos?.finalizacao) || 50;
  const dri = Number(atributos?.drible) || 50;
  const pas = Number(atributos?.passe) || 50;
  const totalGolsAssist = gols + assistencias;

  // Puskás
  if (
    totalGolsAssist >= 5 &&
    fin >= 72 &&
    dri >= 72 &&
    sortearPremio((t.chancePuskas || 0.04) * multIndividuais)
  ) {
    trofeusIndividuais.push("Puskás");
  }
  // Equipe do Ano
  if (
    jogos >= 30 &&
    overall >= 78 &&
    sortearPremio((t.chanceEquipeDoAno || 0.22) * multIndividuais * fatorClube)
  ) {
    trofeusIndividuais.push("Equipe do Ano");
  }
  // MVP do Clube
  if (
    jogos >= 25 &&
    totalGolsAssist >= 12 &&
    sortearPremio((t.chanceMVPClube || 0.24) * multIndividuais)
  ) {
    trofeusIndividuais.push("MVP do Clube");
  }
  // Rei da América
  const selecaoJogador = obterSelecao(nacionalidade);
  if (
    selecaoJogador?.regiao === "americaSul" &&
    clubeJogador &&
    LIGAS_SUL_AMERICANAS.includes(clubeJogador.liga) &&
    totalGolsAssist >= 18 &&
    sortearPremio((t.chanceReiDaAmerica || 0.15) * multIndividuais)
  ) {
    trofeusIndividuais.push("Rei da América");
  }

  // Melhor / Artilheiro / Melhor Jovem de cada competição continental conquistada
  for (const titulo of trofeusColetivos) {
    if (!ehTituloCompeticaoContinental(titulo)) continue;

    if (
      sortearPremio((t.chanceMelhorJogadorCompeticao || 0.15) * multIndividuais)
    ) {
      trofeusIndividuais.push(`Melhor da ${titulo}`);
    }
    if (
      gols >= 5 &&
      sortearPremio((t.chanceArtilheiroCompeticao || 0.24) * multIndividuais)
    ) {
      trofeusIndividuais.push(`Artilheiro da ${titulo}`);
    }
    if (
      Number(idade) <= 21 &&
      sortearPremio((t.chanceMelhorJovemCompeticao || 0.2) * multIndividuais)
    ) {
      trofeusIndividuais.push(`Melhor Jovem da ${titulo}`);
    }
  }

  if (clubeJogador?.tipo === "base") {
    const trofeusSelecao = trofeusColetivos.filter((trofeu) =>
      ehCompeticaoDeSelecao(trofeu),
    );
    trofeusColetivos.splice(0, trofeusColetivos.length, ...trofeusSelecao);
    if (
      simularCopinha &&
      jogos > 0 &&
      simularCampeaoCopinhaTemporada(nacionalidade, clubeId, overall)
    ) {
      trofeusColetivos.push("Copinha");
    }
  }

  finalizarPremiosIndividuais?.();
  return { trofeusColetivos, trofeusIndividuais };
}

function formatarTrofeus(lista) {
  if (!Array.isArray(lista) || lista.length === 0) {
    return "Nenhum";
  }

  const contagem = lista.reduce((acumulador, trofeu) => {
    acumulador[trofeu] = (acumulador[trofeu] || 0) + 1;
    return acumulador;
  }, {});

  return Object.entries(contagem)
    .map(([trofeu, quantidade]) => `${quantidade}x ${trofeu}`)
    .join(", ");
}

function contarPremios(temporada) {
  const trofeusColetivos = Array.isArray(temporada.trofeusColetivos)
    ? temporada.trofeusColetivos.length
    : 0;
  const trofeusIndividuais = Array.isArray(temporada.trofeusIndividuais)
    ? temporada.trofeusIndividuais.length
    : 0;

  return trofeusColetivos + trofeusIndividuais;
}

function escaparHTML(valor) {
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

function obterTemporadasDaCarreira(carreira) {
  if (Array.isArray(carreira.temporadas) && carreira.temporadas.length > 0) {
    return carreira.temporadas.slice().sort((a, b) => a.ano - b.ano);
  }

  // Compatibilidade com carreiras antigas salvas antes da inclusão dos detalhes.
  return lerHistorico()
    .filter((temporada) => temporada.carreiraId === carreira.id)
    .sort((a, b) => a.ano - b.ano);
}

const ICONES_TROFEUS_VISUAIS = {
  "Champions League": "🏆",
  Libertadores: "🏆",
  "Copa do Mundo": "🌍",
  "Bola de Ouro": "🌟",
  "Golden Boy": "👑",
  "Chuteira de Ouro": "⚽",
  "Luva de Ouro": "🧤",
  "Defender of the Year": "🛡️",
  "GoalKeeper of the year": "🧤",
  "Premier League": "🥇",
  "La Liga": "🥇",
  "Serie A": "🥇",
  Bundesliga: "🥇",
  "Ligue 1": "🥇",
  Brasileirão: "🥇",
};

function obterIconeTrofeu(nome) {
  if (ICONES_TROFEUS_VISUAIS[nome]) return ICONES_TROFEUS_VISUAIS[nome];
  if (/mundial|world cup|intercontinental/i.test(nome)) return "🌍";
  if (
    /champions|libertadores|continental|europa league|conference league|sul-americana/i.test(
      nome,
    )
  )
    return "🏆";
  if (/goleiro|luva|goalkeeper/i.test(nome)) return "🧤";
  if (/defender|defensor/i.test(nome)) return "🛡️";
  if (/ouro|golden|bola de ouro|jovem/i.test(nome)) return "🌟";
  return "🏅";
}

function renderSalaTrofeus(temporadas) {
  const lista = temporadas.flatMap((temporada) => {
    const clube = obterClubeParaExibicao(temporada.clube);
    return [
      ...mapearTrofeusTemporada(temporada, "trofeusColetivos"),
      ...mapearTrofeusTemporada(temporada, "trofeusIndividuais"),
    ].map((nome) => ({ nome, clube }));
  });
  const contagem = lista.reduce((acc, item) => {
    if (!acc[item.nome]) acc[item.nome] = { qtd: 0, clubes: [] };
    acc[item.nome].qtd += 1;
    if (
      item.clube &&
      !acc[item.nome].clubes.some((clube) => clube.id === item.clube.id)
    ) {
      acc[item.nome].clubes.push(item.clube);
    }
    return acc;
  }, {});
  if (!Object.keys(contagem).length) {
    return '<p class="visual-vazio">Ainda não há troféus registrados nesta carreira.</p>';
  }

  const trofeus = Object.entries(contagem)
    .sort((a, b) => b[1].qtd - a[1].qtd || a[0].localeCompare(b[0], "pt-BR"))
    .map(([nome, dados]) => ({ nome, qtd: dados.qtd, clubes: dados.clubes }));

  // Troféus "grandes" ganham um brilho dourado extra na estante.
  const ehDestaque = (nome) =>
    /champions|libertadores|mundial|mundo|intercontinental|bola de ouro|europa league|sul-americana|conference|golden boy/i.test(
      nome,
    );

  // Distribui em prateleiras de até 5 troféus.
  const porPrateleira = 5;
  const prateleiras = [];
  for (let i = 0; i < trofeus.length; i += porPrateleira) {
    prateleiras.push(trofeus.slice(i, i + porPrateleira));
  }

  return `<div class="sala-trofeus-estante">
        ${prateleiras
          .map(
            (prateleira) => `
            <div class="estante-prateleira">
                <div class="estante-trofeus">
                    ${prateleira
                      .map(
                        ({ nome, qtd, clubes }) => `
                        <div class="trofeu-item${ehDestaque(nome) ? " trofeu-item--destaque" : ""}" 
                            title="${escaparHTML(nome)}${clubes.length ? ` · ${escaparHTML(clubes.map((clube) => clube.nome).join(", "))}` : ""}">
                            ${qtd > 1 ? `<span class="trofeu-badge">${qtd}x</span>` : ""}
                            <span class="trofeu-icone" aria-hidden="true">${obterIconeTrofeu(nome)}</span>
                            <div class="trofeu-placa">${escaparHTML(nome)}</div>
                            ${
                              clubes.length
                                ? `<div class="trofeu-clubes">${clubes
                                    .slice(0, 4)
                                    .map((clube) =>
                                      htmlEscudoClube(clube, "mini"),
                                    )
                                    .join("")}</div>`
                                : ""
                            }
                        </div>
                    `,
                      )
                      .join("")}
                </div>
                <div class="estante-tabua"></div>
            </div>
        `,
          )
          .join("")}
    </div>`;
}

function gerarGraficoEvolucao(temporadas) {
  const pontos = temporadas
    .filter(
      (t) =>
        Number.isFinite(Number(t.ano)) && Number.isFinite(Number(t.overall)),
    )
    .slice()
    .sort((a, b) => Number(a.ano) - Number(b.ano));
  if (!pontos.length)
    return '<p class="visual-vazio">Não há dados de overall por temporada para desenhar o gráfico.</p>';
  const W = 600,
    H = 220,
    P = 36;
  const minA = Number(pontos[0].ano),
    maxA = Number(pontos[pontos.length - 1].ano);
  const x = (ano) =>
    P + ((Number(ano) - minA) / (maxA - minA || 1)) * (W - 2 * P);
  const y = (ovr) =>
    H -
    P -
    ((Math.max(30, Math.min(99, Number(ovr) || 30)) - 30) / 69) * (H - 2 * P);
  const coords = pontos.map((t) => `${x(t.ano)},${y(t.overall)}`);
  const path = coords.join(" ");
  const area = `M${x(pontos[0].ano)},${H - P} L${coords.join(" L")} L${x(pontos[pontos.length - 1].ano)},${H - P} Z`;
  return `<div class="grafico-evolucao-wrap"><svg viewBox="0 0 ${W} ${H}" class="grafico-evolucao" role="img" aria-label="Evolução do overall por temporada">
        <defs><linearGradient id="grad-evolucao-carreira" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="#22c55e" stop-opacity=".35"/><stop offset="100%" stop-color="#22c55e" stop-opacity="0"/></linearGradient></defs>
        ${[30, 50, 70, 90].map((v) => `<line x1="${P}" y1="${y(v)}" x2="${W - P}" y2="${y(v)}" stroke="currentColor" opacity=".12"/><text x="${P - 7}" y="${y(v) + 4}" text-anchor="end" fill="currentColor" opacity=".7" font-size="10">${v}</text>`).join("")}
        <path d="${area}" fill="url(#grad-evolucao-carreira)"/>
        <polyline points="${path}" fill="none" stroke="#22c55e" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
        ${pontos.map((t) => `<circle cx="${x(t.ano)}" cy="${y(t.overall)}" r="3.5" fill="#22c55e"><title>${escaparHTML(t.ano)} · OVR ${Number(t.overall)} · ${Number(t.gols) || 0} gols</title></circle>`).join("")}
        <line x1="${P}" y1="${H - P}" x2="${W - P}" y2="${H - P}" stroke="currentColor" opacity=".3"/>
        <text x="${P}" y="${H - 10}" fill="currentColor" font-size="11">${minA}</text><text x="${W - P}" y="${H - 10}" text-anchor="end" fill="currentColor" font-size="11">${maxA}</text>
    </svg></div>`;
}

function gerarSparklinesAtributos(temporadas) {
  const pontos = (temporadas || [])
    .filter((t) => t && t.atributos && typeof t.atributos === "object")
    .slice()
    .sort((a, b) => Number(a.ano) - Number(b.ano));
  if (pontos.length < 2) return "";
  const W = 120,
    H = 34,
    P = 3;
  const x = (indice) =>
    P + (indice / Math.max(1, pontos.length - 1)) * (W - 2 * P);
  const y = (valor) =>
    H - P - (Math.max(0, Math.min(100, Number(valor) || 0)) / 100) * (H - 2 * P);
  return `<div class="sparklines-atributos">${Object.entries(ATRIBUTOS_NOMES)
    .map(([chave, nome]) => {
      const valores = pontos.map((t) => Number(t.atributos[chave]) || 0);
      const ultimo = valores[valores.length - 1];
      const maximo = Math.max(...valores);
      const coords = valores
        .map((valor, indice) => `${x(indice).toFixed(1)},${y(valor).toFixed(1)}`)
        .join(" ");
      return `<figure class="sparkline-atributo">
        <figcaption><span>${nome}</span><strong>${ultimo}</strong></figcaption>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${nome} por temporada: ${valores.join(", ")}">
          <line x1="${P}" y1="${y(100)}" x2="${W - P}" y2="${y(100)}" stroke="currentColor" opacity=".15"/>
          <line x1="${P}" y1="${y(50)}" x2="${W - P}" y2="${y(50)}" stroke="currentColor" opacity=".1"/>
          <polyline points="${coords}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
          <circle cx="${x(valores.length - 1).toFixed(1)}" cy="${y(ultimo).toFixed(1)}" r="2.5" fill="currentColor"/>
        </svg>
        <small>máx. ${maximo}</small>
      </figure>`;
    })
    .join("")}</div>`;
}

function renderMapaCalorTemporadas(temporadas) {
  if (!temporadas.length)
    return '<p class="visual-vazio">Sem temporadas para exibir.</p>';
  const max = Math.max(
    1,
    ...temporadas.map(
      (t) => (Number(t.gols) || 0) + (Number(t.assistencias) || 0),
    ),
  );
  return `<div class="heatmap-temporadas" role="list" aria-label="Mapa de calor de gols e assistências">${temporadas
    .map((t) => {
      const gols = Number(t.gols) || 0,
        ast = Number(t.assistencias) || 0,
        total = gols + ast;
      const intensidade = Math.round(12 + (total / max) * 68);
      return `<div class="heatmap-celula" role="listitem" style="--heat:${intensidade}%" title="${escaparHTML(t.ano)}: ${gols} gols, ${ast} assistências">
            <strong>${escaparHTML(t.ano)}</strong><span>${gols} G</span><span>${ast} A</span>
        </div>`;
    })
    .join(
      "",
    )}</div><p class="heatmap-legenda">Cada célula mostra gols (G) e assistências (A); quanto mais intensa, maior a produção ofensiva.</p>`;
}

function renderDetalhesCarreira(carreira, indiceRanking) {
  const totalTemporadas = obterTemporadasDaCarreira(carreira).length;
  return `<details class="detalhes-carreira" data-carreira-index="${indiceRanking}">
        <summary class="detalhes-carreira-summary">
            <span class="detalhes-carreira-icone">📊</span>
            <span>Ver trajetória completa</span>
            ${totalTemporadas ? `<span class="detalhes-carreira-badge">${totalTemporadas} temp.</span>` : ""}
            <span class="detalhes-carreira-seta">▾</span>
        </summary>
        <div class="detalhes-carreira-conteudo"><p class="visual-vazio">Abra para carregar os detalhes da carreira.</p></div>
    </details>`;
}

function renderConteudoDetalhesCarreira(carreira) {
  const temporadas = obterTemporadasDaCarreira(carreira);
  const totalTemporadas = temporadas.length;
  const totalTitulos = (carreira.trofeusColetivos || []).length;
  const mediaGols =
    carreira.jogos > 0
      ? (carreira.gols / carreira.jogos).toFixed(2).replace(".", ",")
      : "0,00";
  const melhorTemporada = temporadas.reduce(
    (melhor, temporada) =>
      !melhor || (Number(temporada.gols) || 0) > (Number(melhor.gols) || 0)
        ? temporada
        : melhor,
    null,
  );
  const titulosMelhorTemporada = melhorTemporada
    ? [
        ...mapearTrofeusTemporada(melhorTemporada, "trofeusColetivos"),
        ...mapearTrofeusTemporada(melhorTemporada, "trofeusIndividuais"),
      ]
    : [];

  const listaTemporadas = totalTemporadas
    ? temporadas
        .map((temporada) => {
          const trofeus = [
            ...mapearTrofeusTemporada(temporada, "trofeusColetivos"),
            ...mapearTrofeusTemporada(temporada, "trofeusIndividuais"),
          ];
          const clube = obterClubeParaExibicao(temporada.clube);
          const trofeusHtml = trofeus.length
            ? trofeus
                .map(
                  (t) =>
                    `<span class="trajetoria-trofeu">${escaparHTML(t)}</span>`,
                )
                .join("")
            : '<span class="trajetoria-trofeu trajetoria-trofeu--vazio">Sem títulos</span>';
          const hatTricks = contarHatTricks([temporada]);

          return `<div class="trajetoria-temporada">
                <div class="trajetoria-temporada-header">
                    <span class="trajetoria-ano">${escaparHTML(temporada.ano)}</span>
                    <span class="trajetoria-idade">${escaparHTML(temporada.idade)} anos</span>
                    <span class="trajetoria-clube">${clube ? htmlEscudoClube(clube, "pequeno") : ""}${escaparHTML(clube?.nome || "Sem clube")}</span>
                </div>
                <div class="trajetoria-stats">
                    <span><strong>${temporada.jogos}</strong> jogos</span>
                    <span><strong>${temporada.gols}</strong> gols</span>
                    <span><strong>${temporada.assistencias}</strong> assist.</span>
                    <span><strong>${hatTricks}</strong> hat-tricks</span>
                    <span><strong>${Number(temporada.motm) || 0}</strong> MOTM</span>
                </div>
                <div class="trajetoria-stats">
                    <span><strong>${Number(temporada.defesas) || 0}</strong> defesas</span>
                    <span><strong>${Number(temporada.desarmes) || 0}</strong> desarmes</span>
                    <span><strong>${Number(temporada.driblesCompletos) || 0}</strong> dribles completos</span>
                    <span><strong>${Number(temporada.jogadasCriadas) || 0}</strong> jogadas criadas</span>
                </div>
                <div class="trajetoria-stats-split">
                    <span class="split-pill split-pill--clube">🏟️ ${temporada.jogosClube ?? temporada.jogos}j · ${temporada.golsClube ?? temporada.gols}g · ${temporada.assistenciasClube ?? temporada.assistencias}a</span>
                    <span class="split-pill split-pill--selecao${(temporada.jogosSelecao || 0) === 0 ? " split-pill--vazio" : ""}">🌍 ${temporada.jogosSelecao || 0}j · ${temporada.golsSelecao || 0}g · ${temporada.assistenciasSelecao || 0}a</span>
                </div>
                <div class="trajetoria-trofeus">${trofeusHtml}</div>
                <div class="trajetoria-eventos">${formatarEventosTemporada(temporada.eventos)}</div>
            </div>`;
        })
        .join("")
    : '<p class="trajetoria-vazio">Os dados por temporada não estão disponíveis para esta carreira antiga.</p>';

  return `<div class="detalhes-carreira-conteudo">
            <div class="trajetoria-resumo">
                <div class="trajetoria-resumo-card">
                    <span class="trajetoria-resumo-label">Temporadas</span>
                    <strong class="trajetoria-resumo-valor">${totalTemporadas || "—"}</strong>
                </div>
                <div class="trajetoria-resumo-card">
                    <span class="trajetoria-resumo-label">Média gols/jogo</span>
                    <strong class="trajetoria-resumo-valor">${mediaGols}</strong>
                </div>
                <div class="trajetoria-resumo-card">
                    <span class="trajetoria-resumo-label">Hat-tricks</span>
                    <strong class="trajetoria-resumo-valor">${contarHatTricks(temporadas)}</strong>
                </div>
                <div class="trajetoria-resumo-card">
                    <span class="trajetoria-resumo-label">Títulos coletivos</span>
                    <strong class="trajetoria-resumo-valor">${totalTitulos}</strong>
                </div>
                <div class="trajetoria-resumo-card trajetoria-resumo-card--destaque">
                    <span class="trajetoria-resumo-label">Melhor temporada</span>
                    <strong class="trajetoria-resumo-valor">${melhorTemporada ? `${Number(melhorTemporada.gols) || 0} gols` : "—"}</strong>
                    ${
                      melhorTemporada
                        ? `<small class="trajetoria-resumo-extra">${escaparHTML(melhorTemporada.ano)} · ${Number(melhorTemporada.assistencias) || 0} assist.${titulosMelhorTemporada.length ? ` · ${titulosMelhorTemporada.length} título${titulosMelhorTemporada.length === 1 ? "" : "s"}` : ""}</small>`
                        : ""
                    }
                </div>
            </div>
            <h4 class="trajetoria-titulo-lista">Evolução do overall</h4>
            ${gerarGraficoEvolucao(temporadas)}
            <h4 class="trajetoria-titulo-lista">Evolução dos atributos</h4>
            ${gerarSparklinesAtributos(temporadas)}
            <h4 class="trajetoria-titulo-lista">Sala de troféus</h4>
            ${renderSalaTrofeus(temporadas)}
            <h4 class="trajetoria-titulo-lista">Mapa de gols e assistências</h4>
            ${renderMapaCalorTemporadas(temporadas)}
            <h4 class="trajetoria-titulo-lista">Temporada por temporada</h4>
            <div class="trajetoria-lista">${listaTemporadas}</div>
        </div>`;
}

const CONQUISTAS = [
  {
    id: "gols-25",
    nome: "Primeiros passos",
    descricao: "Marque 25 gols na carreira.",
    categoria: "Gols",
    icone: "⚽",
    metrica: "gols",
    meta: 25,
  },
  {
    id: "gols-50",
    nome: "Artilheiro",
    descricao: "Marque 50 gols na carreira.",
    categoria: "Gols",
    icone: "⚽",
    metrica: "gols",
    meta: 50,
  },
  {
    id: "gols-100",
    nome: "Centenário",
    descricao: "Marque 100 gols na carreira.",
    categoria: "Gols",
    icone: "🎯",
    metrica: "gols",
    meta: 100,
  },
  {
    id: "gols-250",
    nome: "Matador",
    descricao: "Marque 250 gols na carreira.",
    categoria: "Gols",
    icone: "🥅",
    metrica: "gols",
    meta: 250,
  },
  {
    id: "gols-500",
    nome: "Lenda do gol",
    descricao: "Marque 500 gols na carreira.",
    categoria: "Gols",
    icone: "🔥",
    metrica: "gols",
    meta: 500,
  },
  {
    id: "gols-750",
    nome: "Imparável",
    descricao: "Marque 750 gols na carreira.",
    categoria: "Gols",
    icone: "🌋",
    metrica: "gols",
    meta: 750,
  },
  {
    id: "gols-1000",
    nome: "Novo Pelé",
    descricao: "Marque 1000 gols na carreira.",
    categoria: "Gols",
    icone: "👑",
    metrica: "gols",
    meta: 1000,
  },

  {
    id: "ass-25",
    nome: "Bom garçom",
    descricao: "Distribua 25 assistências.",
    categoria: "Assistências",
    icone: "🅰️",
    metrica: "assistencias",
    meta: 25,
  },
  {
    id: "ass-50",
    nome: "Garçom",
    descricao: "Distribua 50 assistências.",
    categoria: "Assistências",
    icone: "🅰️",
    metrica: "assistencias",
    meta: 50,
  },
  {
    id: "ass-100",
    nome: "Mestre das assistências",
    descricao: "Distribua 100 assistências.",
    categoria: "Assistências",
    icone: "🎯",
    metrica: "assistencias",
    meta: 100,
  },
  {
    id: "ass-250",
    nome: "Criador de jogadas",
    descricao: "Distribua 250 assistências.",
    categoria: "Assistências",
    icone: "✨",
    metrica: "assistencias",
    meta: 250,
  },
  {
    id: "ass-500",
    nome: "Maestro",
    descricao: "Distribua 500 assistências.",
    categoria: "Assistências",
    icone: "🎼",
    metrica: "assistencias",
    meta: 500,
  },

  {
    id: "jogos-50",
    nome: "Presença constante",
    descricao: "Dispute 50 jogos.",
    categoria: "Jogos",
    icone: "👟",
    metrica: "jogos",
    meta: 50,
  },
  {
    id: "jogos-100",
    nome: "Camisa 100",
    descricao: "Dispute 100 jogos.",
    categoria: "Jogos",
    icone: "👕",
    metrica: "jogos",
    meta: 100,
  },
  {
    id: "jogos-250",
    nome: "Titular absoluto",
    descricao: "Dispute 250 jogos.",
    categoria: "Jogos",
    icone: "🏟️",
    metrica: "jogos",
    meta: 250,
  },
  {
    id: "jogos-500",
    nome: "Veterano dos gramados",
    descricao: "Dispute 500 jogos.",
    categoria: "Jogos",
    icone: "🧤",
    metrica: "jogos",
    meta: 500,
  },
  {
    id: "jogos-1000",
    nome: "Ícone do futebol",
    descricao: "Dispute 1.000 jogos.",
    categoria: "Jogos",
    icone: "🌟",
    metrica: "jogos",
    meta: 1000,
  },

  {
    id: "coletivos-1",
    nome: "Primeira taça",
    descricao: "Conquiste seu primeiro título coletivo.",
    categoria: "Títulos coletivos",
    icone: "🏆",
    metrica: "titulosColetivos",
    meta: 1,
  },
  {
    id: "coletivos-5",
    nome: "Vitrine de taças",
    descricao: "Conquiste 5 títulos coletivos.",
    categoria: "Títulos coletivos",
    icone: "🏆",
    metrica: "titulosColetivos",
    meta: 5,
  },
  {
    id: "coletivos-10",
    nome: "Colecionador de taças",
    descricao: "Conquiste 10 títulos coletivos.",
    categoria: "Títulos coletivos",
    icone: "🥇",
    metrica: "titulosColetivos",
    meta: 10,
  },
  {
    id: "coletivos-20",
    nome: "Rei das competições",
    descricao: "Conquiste 20 títulos coletivos.",
    categoria: "Títulos coletivos",
    icone: "👑",
    metrica: "titulosColetivos",
    meta: 20,
  },
  {
    id: "coletivos-30",
    nome: "Dinastia vencedora",
    descricao: "Conquiste 30 títulos coletivos.",
    categoria: "Títulos coletivos",
    icone: "💎",
    metrica: "titulosColetivos",
    meta: 30,
  },

  {
    id: "individuais-1",
    nome: "Talento reconhecido",
    descricao: "Conquiste seu primeiro título individual.",
    categoria: "Títulos individuais",
    icone: "🌟",
    metrica: "titulosIndividuais",
    meta: 1,
  },
  {
    id: "individuais-5",
    nome: "Destaque da temporada",
    descricao: "Conquiste 5 títulos individuais.",
    categoria: "Títulos individuais",
    icone: "🎖️",
    metrica: "titulosIndividuais",
    meta: 5,
  },
  {
    id: "individuais-10",
    nome: "Estrela consagrada",
    descricao: "Conquiste 10 títulos individuais.",
    categoria: "Títulos individuais",
    icone: "🥇",
    metrica: "titulosIndividuais",
    meta: 10,
  },
  {
    id: "individuais-15",
    nome: "Lenda individual",
    descricao: "Conquiste 15 títulos individuais.",
    categoria: "Títulos individuais",
    icone: "🏅",
    metrica: "titulosIndividuais",
    meta: 15,
  },
  {
    id: "individuais-20",
    nome: "Melhor dos melhores",
    descricao: "Conquiste 20 títulos individuais.",
    categoria: "Títulos individuais",
    icone: "👑",
    metrica: "titulosIndividuais",
    meta: 20,
  },

  {
    id: "temp-1",
    nome: "Estreia profissional",
    descricao: "Conclua sua primeira temporada.",
    categoria: "Longevidade",
    icone: "📅",
    metrica: "temporadas",
    meta: 1,
  },
  {
    id: "temp-5",
    nome: "Já é de casa",
    descricao: "Conclua 5 temporadas.",
    categoria: "Longevidade",
    icone: "📅",
    metrica: "temporadas",
    meta: 5,
  },
  {
    id: "temp-10",
    nome: "Veterano",
    descricao: "Conclua 10 temporadas.",
    categoria: "Longevidade",
    icone: "🗓️",
    metrica: "temporadas",
    meta: 10,
  },
  {
    id: "temp-15",
    nome: "Carreira duradoura",
    descricao: "Conclua 15 temporadas.",
    categoria: "Longevidade",
    icone: "⏳",
    metrica: "temporadas",
    meta: 15,
  },
  {
    id: "temp-20",
    nome: "Lenda eterna",
    descricao: "Conclua 20 temporadas.",
    categoria: "Longevidade",
    icone: "♾️",
    metrica: "temporadas",
    meta: 20,
  },

  {
    id: "hattrick-1",
    nome: "Hat-trick de estreia",
    descricao: "Faça 1 hat-trick na carreira.",
    categoria: "Hat-tricks",
    icone: "⚽",
    metrica: "hatTricks",
    meta: 1,
  },
  {
    id: "hattrick-10",
    nome: "Especialista em hat-tricks",
    descricao: "Faça 10 hat-tricks na carreira.",
    categoria: "Hat-tricks",
    icone: "🎩",
    metrica: "hatTricks",
    meta: 10,
  },
  {
    id: "hattrick-25",
    nome: "Trinca lendária",
    descricao: "Faça 25 hat-tricks na carreira.",
    categoria: "Hat-tricks",
    icone: "🔥",
    metrica: "hatTricks",
    meta: 25,
  },
  {
    id: "hattrick-50",
    nome: "Rei dos hat-tricks",
    descricao: "Faça 50 hat-tricks na carreira.",
    categoria: "Hat-tricks",
    icone: "👑",
    metrica: "hatTricks",
    meta: 50,
  },

  {
    id: "over-80",
    nome: "Destaque mundial",
    descricao: "Alcance Over 80 na carreira.",
    categoria: "Over",
    icone: "⭐",
    metrica: "maiorOver",
    meta: 80,
  },
  {
    id: "over-90",
    nome: "Craque mundial",
    descricao: "Alcance Over 90 na carreira.",
    categoria: "Over",
    icone: "🌟",
    metrica: "maiorOver",
    meta: 90,
  },
  {
    id: "over-95",
    nome: "Lenda do futebol",
    descricao: "Alcance Over 95 na carreira.",
    categoria: "Over",
    icone: "💎",
    metrica: "maiorOver",
    meta: 95,
  },
  {
    id: "over-99",
    nome: "Over máximo",
    descricao: "Alcance Over 99 na carreira.",
    categoria: "Over",
    icone: "👑",
    metrica: "maiorOver",
    meta: 99,
  },
  {
    id: "caps-50",
    nome: "Internacional",
    descricao: "Faça 50 jogos pela seleção.",
    categoria: "Seleção",
    icone: "🌍",
    metrica: "caps",
    meta: 50,
  },
  {
    id: "convocacao-5",
    nome: "Presença internacional",
    descricao: "Seja convocado em 5 temporadas seguidas.",
    categoria: "Seleção",
    icone: "🌍",
    metrica: "convocacoesSeguidasMax",
    meta: 5,
  },
  {
    id: "clean-sheets-50",
    nome: "Muralha",
    descricao: "Consiga 50 jogos sem sofrer gols como goleiro.",
    categoria: "Desempenho",
    icone: "🧤",
    metrica: "cleanSheets",
    meta: 50,
  },
  {
    id: "gols-selecao-10",
    nome: "Artilheiro internacional",
    descricao: "Marque 10 gols pela seleção.",
    categoria: "Seleção",
    icone: "⚽",
    metrica: "golsSelecao",
    meta: 10,
  },
  {
    id: "motm-10",
    nome: "Dono da partida",
    descricao: "Consiga 10 prêmios de melhor em campo.",
    categoria: "Desempenho",
    icone: "⭐",
    metrica: "motmTotal",
    meta: 10,
  },
  {
    id: "motm-50",
    nome: "Craque decisivo",
    descricao: "Consiga 50 prêmios de melhor em campo.",
    categoria: "Desempenho",
    icone: "🌟",
    metrica: "motmTotal",
    meta: 50,
  },

  {
    id: "puskas-1",
    nome: "Gol de Placa",
    descricao: "Ganhe o prêmio Puskás.",
    categoria: "Desempenho",
    icone: "🎨",
    metrica: "puskasTotal",
    meta: 1,
  },
  {
    id: "puskas-3",
    nome: "Artista da bola",
    descricao: "Ganhe o Puskás 3 vezes.",
    categoria: "Desempenho",
    icone: "🎨",
    metrica: "puskasTotal",
    meta: 3,
  },
  {
    id: "equipe-ano-1",
    nome: "Time dos sonhos",
    descricao: "Entre na Equipe do Ano.",
    categoria: "Desempenho",
    icone: "⭐",
    metrica: "equipeAnoTotal",
    meta: 1,
  },
  {
    id: "equipe-ano-5",
    nome: "Seleção natural",
    descricao: "Entre na Equipe do Ano 5 vezes.",
    categoria: "Desempenho",
    icone: "🌟",
    metrica: "equipeAnoTotal",
    meta: 5,
  },
  {
    id: "melhor-comp-1",
    nome: "Destaque continental",
    descricao: "Seja eleito melhor jogador de uma competição continental.",
    categoria: "Desempenho",
    icone: "🏅",
    metrica: "melhorCompTotal",
    meta: 1,
  },
  {
    id: "artilheiro-comp-1",
    nome: "Artilheiro continental",
    descricao: "Seja artilheiro de uma competição continental.",
    categoria: "Gols",
    icone: "⚽",
    metrica: "artilheiroCompTotal",
    meta: 1,
  },
  {
    id: "melhor-jovem-1",
    nome: "Joia jovem",
    descricao: "Seja o melhor jovem de uma competição continental.",
    categoria: "Desempenho",
    icone: "💎",
    metrica: "melhorJovemTotal",
    meta: 1,
  },
  {
    id: "mvp-clube-1",
    nome: "Dono do time",
    descricao: "Seja MVP do seu clube.",
    categoria: "Desempenho",
    icone: "🎯",
    metrica: "mvpClubeTotal",
    meta: 1,
  },
  {
    id: "mvp-clube-5",
    nome: "Indispensável",
    descricao: "Seja MVP do seu clube 5 vezes.",
    categoria: "Desempenho",
    icone: "🎯",
    metrica: "mvpClubeTotal",
    meta: 5,
  },
  {
    id: "rei-america-1",
    nome: "Rei da América",
    descricao: "Ganhe o prêmio Rei da América.",
    categoria: "Desempenho",
    icone: "👑",
    metrica: "reiAmericaTotal",
    meta: 1,
  },
  {
    id: "europa-league-1",
    nome: "Campeão da Europa League",
    descricao: "Ganhe a Europa League.",
    categoria: "Títulos coletivos",
    icone: "🏆",
    metrica: "europaLeagueTotal",
    meta: 1,
  },
  {
    id: "sul-americana-1",
    nome: "Campeão da Sul-Americana",
    descricao: "Ganhe a Copa Sul-Americana.",
    categoria: "Títulos coletivos",
    icone: "🏆",
    metrica: "sulAmericanaTotal",
    meta: 1,
  },
  {
    id: "supercopa-1",
    nome: "Campeão de Supercopa",
    descricao: "Conquiste uma Supercopa.",
    categoria: "Títulos coletivos",
    icone: "🏆",
    metrica: "supercopaTotal",
    meta: 1,
  },
  {
    id: "estadual-1",
    nome: "Campeão regional",
    descricao: "Ganhe um campeonato estadual.",
    categoria: "Títulos coletivos",
    icone: "🏆",
    metrica: "estadualTotal",
    meta: 1,
  },

  {
    id: "reputacao-50",
    nome: "Reconhecido",
    descricao: "Alcance 50 de reputação.",
    categoria: "Desempenho",
    icone: "⭐",
    metrica: "maiorReputacao",
    meta: 50,
  },
  {
    id: "reputacao-75",
    nome: "Estrela mundial",
    descricao: "Alcance 75 de reputação.",
    categoria: "Desempenho",
    icone: "🌟",
    metrica: "maiorReputacao",
    meta: 75,
  },
  {
    id: "reputacao-90",
    nome: "Lenda global",
    descricao: "Alcance 90 de reputação.",
    categoria: "Desempenho",
    icone: "👑",
    metrica: "maiorReputacao",
    meta: 90,
  },

  {
    id: "valor-50m",
    nome: "Jogador valioso",
    descricao: "Alcance €50M de valor de mercado.",
    categoria: "Desempenho",
    icone: "💰",
    metrica: "maiorValor",
    meta: 50000000,
    formato: "euro",
  },
  {
    id: "valor-100m",
    nome: "Craque do mercado",
    descricao: "Alcance €100M de valor de mercado.",
    categoria: "Desempenho",
    icone: "💎",
    metrica: "maiorValor",
    meta: 100000000,
    formato: "euro",
  },
  {
    id: "valor-200m",
    nome: "Fora de série",
    descricao: "Alcance €200M de valor de mercado.",
    categoria: "Desempenho",
    icone: "🏆",
    metrica: "maiorValor",
    meta: 200000000,
    formato: "euro",
  },

  {
    id: "salario-10m",
    nome: "Milionário",
    descricao: "Ganhe €10M por temporada.",
    categoria: "Desempenho",
    icone: "💵",
    metrica: "maiorSalario",
    meta: 10000000,
    formato: "euro",
  },
  {
    id: "salario-25m",
    nome: "Salário de elite",
    descricao: "Ganhe €25M por temporada.",
    categoria: "Desempenho",
    icone: "🤑",
    metrica: "maiorSalario",
    meta: 25000000,
    formato: "euro",
  },

  {
    id: "ganhos-100m",
    nome: "Centenário financeiro",
    descricao: "Acumule €100M em salários.",
    categoria: "Desempenho",
    icone: "🏦",
    metrica: "ganhosTotais",
    meta: 100000000,
    formato: "euro",
  },
  {
    id: "ganhos-500m",
    nome: "Magnata do futebol",
    descricao: "Acumule €500M em salários.",
    categoria: "Desempenho",
    icone: "🏛️",
    metrica: "ganhosTotais",
    meta: 500000000,
    formato: "euro",
  },
];

function obterMetricasCarreira(carreira) {
  const temporadasSnapshot = carreira.temporadas;
  const cache = cacheMetricasCarreira.get(carreira);
  if (
    Array.isArray(temporadasSnapshot) &&
    temporadasSnapshot.length > 0 &&
    cache?.temporadas === temporadasSnapshot &&
    cache.quantidade === temporadasSnapshot.length
  ) {
    return cache.metricas;
  }

  const temporadas = obterTemporadasDaCarreira(carreira);
  const resumoEstatisticas = carreira.resumoEstatisticas;
  const titulosColetivos = Array.isArray(carreira.trofeusColetivos)
    ? carreira.trofeusColetivos.length
    : 0;
  const titulosIndividuais = Array.isArray(carreira.trofeusIndividuais)
    ? carreira.trofeusIndividuais.length
    : 0;
  const totalTitulos = titulosColetivos + titulosIndividuais;

  const todosIndividuais = temporadas.flatMap((t) =>
    Array.isArray(t.trofeusIndividuais) ? t.trofeusIndividuais : [],
  );
  const todosColetivos = temporadas.flatMap((t) =>
    Array.isArray(t.trofeusColetivos) ? t.trofeusColetivos : [],
  );
  const ESTADUAIS = [
    "Carioca",
    "Paulistão",
    "Gauchão",
    "Mineiro",
    "Baianão",
    "Pernambucano",
    "Cearense",
  ];
  const reputacaoMax = Math.max(
    0,
    ...temporadas.map((t) => Number(t.reputacao) || 0),
  );
  const valorMax = Math.max(
    0,
    ...temporadas.map((t) => Number(t.valorMercado) || 0),
  );
  const salarioMax = Math.max(
    0,
    ...temporadas.map((t) => Number(t.salario) || 0),
  );
  const ganhosTotais = temporadas.reduce(
    (s, t) => s + (Number(t.rendaTemporada ?? t.salario) || 0),
    0,
  );
  const totalHistorico = (campo) =>
    resumoEstatisticas
      ? Number(resumoEstatisticas[campo]) || 0
      : temporadas.reduce(
          (total, temporada) => total + (Number(temporada[campo]) || 0),
          0,
        ) ||
        Number(carreira[campo]) ||
        0;

  const metricas = {
    gols: Number(carreira.gols) || 0,
    assistencias: Number(carreira.assistencias) || 0,
    jogos: Number(carreira.jogos) || 0,
    titulosColetivos,
    titulosIndividuais,
    temporadas: temporadas.length,
    hatTricks: contarHatTricks(temporadas),
    motmTotal: resumoEstatisticas
      ? resumoEstatisticas.motm
      : temporadas.reduce((n, t) => n + (Number(t.motm) || 0), 0),
    driblesCompletos: totalHistorico("driblesCompletos"),
    desarmes: totalHistorico("desarmes"),
    defesas: totalHistorico("defesas"),
    jogadasCriadas: totalHistorico("jogadasCriadas"),
    cartoesTotais: {
      amarelos: resumoEstatisticas
        ? resumoEstatisticas.cartaoAmarelo
        : temporadas.reduce((n, t) => n + (Number(t.cartaoAmarelo) || 0), 0),
      vermelhos: resumoEstatisticas
        ? resumoEstatisticas.cartaoVermelho
        : temporadas.reduce((n, t) => n + (Number(t.cartaoVermelho) || 0), 0),
    },
    caps: resumoEstatisticas
      ? resumoEstatisticas.caps
      : temporadas.reduce((n, t) => n + (Number(t.jogosSelecao) || 0), 0),
    cleanSheets: resumoEstatisticas
      ? resumoEstatisticas.cleanSheets
      : temporadas.reduce((n, t) => n + (Number(t.cleanSheets) || 0), 0),
    convocacoesSeguidasMax: temporadas.reduce(
      (r, t) => {
        r.atual = t.convocado || Number(t.jogosSelecao) > 0 ? r.atual + 1 : 0;
        r.max = Math.max(r.max, r.atual);
        return r;
      },
      { atual: 0, max: 0 },
    ).max,
    golsSelecao: resumoEstatisticas
      ? resumoEstatisticas.golsSelecao
      : temporadas.reduce((n, t) => n + (Number(t.golsSelecao) || 0), 0),
    maiorOver: Math.max(
      0,
      ...temporadas.map((temporada) => Number(temporada.overall) || 0),
    ),
    premios: Number(carreira.premios) || totalTitulos,
    pontuacao: Number(carreira.pontuacao) || calcularPontuacao(carreira),
    puskasTotal: todosIndividuais.filter((t) => t === "Puskás").length,
    equipeAnoTotal: todosIndividuais.filter((t) => t === "Equipe do Ano")
      .length,
    melhorCompTotal: todosIndividuais.filter((t) => t.startsWith("Melhor da "))
      .length,
    artilheiroCompTotal: todosIndividuais.filter((t) =>
      t.startsWith("Artilheiro da "),
    ).length,
    melhorJovemTotal: todosIndividuais.filter((t) =>
      t.startsWith("Melhor Jovem da "),
    ).length,
    mvpClubeTotal: todosIndividuais.filter((t) => t === "MVP do Clube").length,
    reiAmericaTotal: todosIndividuais.filter((t) => t === "Rei da América")
      .length,
    europaLeagueTotal: todosColetivos.filter((t) => t === "Europa League")
      .length,
    sulAmericanaTotal: todosColetivos.filter((t) => t === "Copa Sul-Americana")
      .length,
    supercopaTotal: todosColetivos.filter((t) =>
      String(t).includes("Supercopa"),
    ).length,
    estadualTotal: todosColetivos.filter((t) => ESTADUAIS.includes(t)).length,
    maiorReputacao: reputacaoMax,
    maiorValor: valorMax,
    maiorSalario: salarioMax,
    ganhosTotais,
  };
  if (Array.isArray(temporadasSnapshot) && temporadasSnapshot.length > 0) {
    cacheMetricasCarreira.set(carreira, {
      temporadas: temporadasSnapshot,
      quantidade: temporadasSnapshot.length,
      metricas,
    });
  }
  return metricas;
}

function atualizarNotificacaoConquista(carreira, forcarExibicao = false) {
  const notificacao = document.getElementById("notificacao-conquista");
  if (!notificacao || (!forcarExibicao && notificacao.hidden)) return;

  if (!carreira) {
    notificacao.hidden = true;
    return;
  }

  const metricas = obterMetricasCarreira(carreira);
  const desbloqueadas = CONQUISTAS.filter(
    (conquista) => metricas[conquista.metrica] >= conquista.meta,
  );
  notificacao.textContent = desbloqueadas.length
    ? `Carreira registrada! ${desbloqueadas.length} de ${CONQUISTAS.length} conquistas desbloqueadas nesta carreira.`
    : "Carreira registrada! Continue jogando para desbloquear conquistas.";
  notificacao.hidden = false;
}

function renderizarRecordes(listaRecordes, recordes) {
  listaRecordes.removeAttribute("aria-busy");
  listaRecordes.innerHTML = recordes
    .map((recorde) => {
      const melhor = recorde.melhor;
      const valor = melhor ? Number(melhor[recorde.campo]) || 0 : 0;
      return `<article class="recorde-card">
            <span class="recorde-icone">🏆</span>
            <div><strong>${escaparHTML(recorde.nome)}</strong>
            <p>${melhor ? `${valor.toLocaleString("pt-BR")} ${recorde.sufixo}` : "Ainda sem dados"}</p>
            <small>${melhor ? `${escaparHTML(recorde.carreira ? melhor.nome : melhor.carreiraNome)}${recorde.carreira ? "" : ` · ${escaparHTML(melhor.ano)}`}` : "Finalize uma carreira para registrar recordes"}</small></div>
        </article>`;
    })
    .join("");
}

function atualizarRecordes(listaRecordes, carreiras) {
  const chaveRanking = safeStorageGet(STORAGE_KEY_RANKING) || "[]";
  if (chaveCacheRecordes === chaveRanking && cacheRecordesCalculados) {
    renderizarRecordes(listaRecordes, cacheRecordesCalculados);
    return;
  }

  const versao = ++versaoRenderizacaoRecordes;
  const dadosCarreiras = carreiras.map((carreira) => ({
    nome: carreira.nome,
    gols: carreira.gols,
    temporadas: obterTemporadasDaCarreira(carreira).map((temporada) => ({
      ano: temporada.ano,
      jogos: temporada.jogos,
      gols: temporada.gols,
      assistencias: temporada.assistencias,
      overall: temporada.overall,
      trofeusColetivos: temporada.trofeusColetivos,
      trofeusIndividuais: temporada.trofeusIndividuais,
      eventos: (Array.isArray(temporada.eventos) ? temporada.eventos : [])
        .filter((evento) => evento.tipo === "hat-trick")
        .map((evento) => ({ tipo: evento.tipo })),
    })),
  }));
  listaRecordes.setAttribute("aria-busy", "true");

  const salvarResultado = (recordes) => {
    if (versao !== versaoRenderizacaoRecordes) return;
    chaveCacheRecordes = chaveRanking;
    cacheRecordesCalculados = recordes;
    const secao = listaRecordes.closest("#conquistas");
    if (!secao || secao.querySelector("details")?.open) {
      renderizarRecordes(listaRecordes, recordes);
    } else {
      listaRecordes.removeAttribute("aria-busy");
    }
  };

  calcularRecordesNoWorker(dadosCarreiras)
    .then(salvarResultado)
    .catch((erroWorker) => {
      console.warn(
        "[FootMain] Worker de recordes indisponível; usando cálculo local.",
        erroWorker,
      );
      try {
        salvarResultado(
          window.FootMainCareerAnalysis.calcularRecordes(dadosCarreiras),
        );
      } catch (erroLocal) {
        console.error(
          "[FootMain] Não foi possível calcular os recordes no Worker nem na interface.",
          erroLocal,
        );
        if (versao === versaoRenderizacaoRecordes) {
          listaRecordes.removeAttribute("aria-busy");
          listaRecordes.textContent =
            "Não foi possível calcular os recordes desta carreira.";
        }
      }
    });
}

function renderConquistas() {
  const seletor = document.getElementById("filtro-carreira-conquistas");
  const lista = document.getElementById("lista-conquistas");
  const listaRecordes = document.getElementById("lista-recordes");
  if (!seletor || !lista || !listaRecordes) return;
  const secao = lista.closest("#conquistas");
  if (secao && !secao.querySelector("details")?.open) return;

  const filtroCategoria = document.getElementById(
    "filtro-categoria-conquistas",
  );
  const categoriaSelecionada = filtroCategoria?.value || "todas";

  const ranking = lerRanking();
  const selecaoAnterior = seletor.value;
  const ordenadas = ranking.slice().reverse();
  seletor.innerHTML = ordenadas.length
    ? ordenadas
        .map(
          (carreira) =>
            `<option value="${escaparHTML(carreira.id)}">${escaparHTML(carreira.nome)} — ${escaparHTML(carreira.posicao)}</option>`,
        )
        .join("")
    : '<option value="">Nenhuma carreira salva</option>';

  if (ordenadas.some((carreira) => String(carreira.id) === selecaoAnterior)) {
    seletor.value = selecaoAnterior;
  }

  const carreira =
    ordenadas.find((item) => String(item.id) === String(seletor.value)) ||
    ordenadas[0];
  if (carreira && !seletor.value) seletor.value = String(carreira.id);
  atualizarNotificacaoConquista(carreira);

  if (!carreira) {
    lista.innerHTML =
      '<p class="conquistas-vazio">Finalize uma carreira para começar a desbloquear conquistas.</p>';
    document.getElementById("conquistas-desbloqueadas").textContent = "0";
    document.getElementById("conquistas-total").textContent = String(
      CONQUISTAS.length,
    );
    document.getElementById("conquistas-percentual").textContent = "0%";
  } else {
    const metricas = obterMetricasCarreira(carreira);

    // O percentual e a contagem SEMPRE consideram todas as conquistas,
    // independente do filtro de categoria ativo.
    const desbloqueadas = CONQUISTAS.filter(
      (conquista) => metricas[conquista.metrica] >= conquista.meta,
    );
    const percentual = Math.round(
      (desbloqueadas.length / CONQUISTAS.length) * 100,
    );
    document.getElementById("conquistas-desbloqueadas").textContent = String(
      desbloqueadas.length,
    );
    document.getElementById("conquistas-total").textContent = String(
      CONQUISTAS.length,
    );
    document.getElementById("conquistas-percentual").textContent =
      `${percentual}%`;

    // Filtro apenas para exibição.
    const conquistasVisiveis =
      categoriaSelecionada === "todas"
        ? CONQUISTAS
        : CONQUISTAS.filter(
            (conquista) => conquista.categoria === categoriaSelecionada,
          );

    if (conquistasVisiveis.length === 0) {
      lista.innerHTML =
        '<p class="conquistas-vazio">Nenhuma conquista nesta categoria.</p>';
    } else {
      lista.innerHTML = conquistasVisiveis
        .map((conquista) => {
          const valor = metricas[conquista.metrica] || 0;
          const desbloqueada = valor >= conquista.meta;
          const progresso = Math.min(
            100,
            Math.round((valor / conquista.meta) * 100),
          );

          // Formatação: moeda compacta para conquistas financeiras,
          // número inteiro formatado para as demais.
          const fmt = (v) =>
            conquista.formato === "euro"
              ? formatarValorCompacto(v)
              : Math.floor(v).toLocaleString("pt-BR");
          const valorExibido = fmt(valor);
          const metaExibida = fmt(conquista.meta);

          return `<article class="conquista-card ${desbloqueada ? "desbloqueada" : "bloqueada"}">
                    <div class="conquista-icone">${desbloqueada ? conquista.icone : "🔒"}</div>
                    <div class="conquista-conteudo">
                        <span class="conquista-categoria">${escaparHTML(conquista.categoria)}</span>
                        <strong>${escaparHTML(conquista.nome)}</strong>
                        <p>${escaparHTML(conquista.descricao)}</p>
                        <div class="conquista-progresso"><span style="width:${progresso}%"></span></div>
                        <small>${valorExibido} / ${metaExibida}${desbloqueada ? " · Desbloqueada" : ""}</small>
                    </div>
                </article>`;
        })
        .join("");
    }
  }

  atualizarRecordes(listaRecordes, ordenadas);
}

function renderRanking() {
  const listaRanking = document.getElementById("lista-ranking");
  const filtroRanking = document.getElementById("filtro-ranking");

  if (!listaRanking) return;
  const secaoRanking = listaRanking.closest("#ranking");
  if (secaoRanking && !secaoRanking.querySelector("details")?.open) {
    renderConquistas();
    return;
  }

  const criterio = filtroRanking?.value || "pontuacao";
  const filtroPosicao = document.getElementById("filtro-posicao-ranking");
  const posicaoSelecionada = filtroPosicao?.value || "todas";
  const filtroSelecao = document.getElementById("filtro-selecao-ranking");
  const selecaoSelecionada = filtroSelecao?.value || "";
  const carreiras = lerRanking();
  const ranking = carreiras
    .filter((carreira) => {
      const correspondeSelecao =
        !selecaoSelecionada || carreira.nacionalidade === selecaoSelecionada;
      if (!correspondeSelecao) return false;
      if (posicaoSelecionada === "todas") return true;
      // Compatibilidade com carreiras antigas: normalizarPosicaoDetalhada usa CA
      // como fallback quando a posição salva é inválida ou desconhecida.
      const detalhe = normalizarPosicaoDetalhada(
        carreira.posicaoDetalhe || carreira.posicao,
      );
      const categoria = categoriaPosicao(detalhe);
      return POSICOES_CAMPO[posicaoSelecionada]
        ? detalhe === posicaoSelecionada
        : categoria === posicaoSelecionada;
    })
    .sort((a, b) => {
      const maiorOver = (carreira) =>
        Math.max(
          0,
          ...(carreira.temporadas || []).map(
            (temporada) => Number(temporada.overall) || 0,
          ),
        );
      const valorOrdenacao = (carreira) => {
        if (criterio === "over") return maiorOver(carreira);
        if (criterio === "hattricks")
          return contarHatTricks(carreira.temporadas || []);
        if (criterio === "motm")
          return obterMetricasCarreira(carreira).motmTotal;
        if (criterio === "caps") return obterMetricasCarreira(carreira).caps;
        if (
          [
            "driblesCompletos",
            "desarmes",
            "defesas",
            "jogadasCriadas",
          ].includes(criterio)
        )
          return obterMetricasCarreira(carreira)[criterio];
        return Number(carreira[criterio]) || 0;
      };
      const valorA = valorOrdenacao(a);
      const valorB = valorOrdenacao(b);
      return valorB - valorA;
    })
    .slice(0, 5);

  if (ranking.length === 0) {
    const mensagem =
      carreiras.length === 0
        ? "Nenhuma carreira finalizada ainda."
        : "Nenhuma carreira corresponde aos filtros selecionados.";
    listaRanking.innerHTML = `<li>${mensagem}</li>`;
    renderConquistas();
    return;
  }

  listaRanking.innerHTML = ranking
    .map((carreira, index) => {
      const trofeusColetivos = obterTrofeusColetivosDaCarreira(carreira);
      const trofeusIndividuais = Array.isArray(carreira.trofeusIndividuais)
        ? carreira.trofeusIndividuais
        : [];
      const premios = contarPremios(carreira);
      const medalha =
        index === 0
          ? "🥇"
          : index === 1
            ? "🥈"
            : index === 2
              ? "🥉"
              : `#${index + 1}`;
      const classeTop =
        index === 0
          ? "top-1"
          : index === 1
            ? "top-2"
            : index === 2
              ? "top-3"
              : "";
      const maiorOver = Math.max(
        0,
        ...(carreira.temporadas || []).map((t) => Number(t.overall) || 0),
      );
      const hatTricks = contarHatTricks(carreira.temporadas || []);
      const selecao = SELECOES.find((s) => s.id === carreira.nacionalidade);
      const clube = obterClubeParaExibicao(carreira.clube);

      const reputacaoMax = Math.max(
        0,
        ...(carreira.temporadas || []).map((t) => Number(t.reputacao) || 0),
      );
      const ganhosTotais = (carreira.temporadas || []).reduce(
        (s, t) => s + (Number(t.rendaTemporada ?? t.salario) || 0),
        0,
      );
      const metricasCarreira = obterMetricasCarreira(carreira);

      const renderTrofeus = (trofeus, tipo) => {
        if (!trofeus.length) {
          return '<span class="titulo-tag titulo-tag--vazio">Nenhum</span>';
        }

        // Agrupa os troféus repetidos e conta a quantidade
        const contagem = trofeus.reduce((acc, t) => {
          acc[t] = (acc[t] || 0) + 1;
          return acc;
        }, {});

        // Gera uma pill para cada tipo de troféu (ex: 3x Copa do Mundo)
        return Object.entries(contagem)
          .map(
            ([nome, qtd]) =>
              `<span class="titulo-tag titulo-tag--${tipo}">${qtd}x ${escaparHTML(nome)}</span>`,
          )
          .join("");
      };
      return `
          <li class="ranking-card ${classeTop}">
              <div class="ranking-header">
                  <span class="rank-medal">${medalha}</span>
                  <div class="ranking-titulo-bloco">
                      <strong class="ranking-nome">${escaparHTML(carreira.nome)}</strong>
                      <div class="ranking-badges">
                          <span class="badge badge--pos">${escaparHTML(carreira.posicao)}</span>
                          <span class="badge badge--selecao">${escaparHTML(selecao?.nome || "Sem seleção")}</span>
                          <span class="badge badge--clube">${clube ? htmlEscudoClube(clube, "mini") : ""}${escaparHTML(clube?.nome || "Sem clube")}</span>
                      </div>
                  </div>
                  <div class="ranking-pontos">
                      <span class="stat-label">Pontos</span>
                      <strong class="stat-value">${carreira.pontuacao}</strong>
                  </div>
              </div>
              <div class="temporada-stats ranking-stats">
                  <div class="stat-card"><span class="stat-label">Jogos</span><strong class="stat-value">${carreira.jogos}</strong></div>
                  <div class="stat-card"><span class="stat-label">Gols</span><strong class="stat-value stat-value--gol">${carreira.gols}</strong></div>
                  <div class="stat-card"><span class="stat-label">Assist.</span><strong class="stat-value stat-value--assist">${carreira.assistencias}</strong></div>
                  <div class="stat-card"><span class="stat-label">Hat-tricks</span><strong class="stat-value">${hatTricks}</strong></div>
                  <div class="stat-card"><span class="stat-label">Prêmios</span><strong class="stat-value stat-value--premio">${premios}</strong></div>
                  <div class="stat-card"><span class="stat-label">Maior OVR</span><strong class="stat-value">${maiorOver}</strong></div>
                  <div class="stat-card"><span class="stat-label">MOTM</span><strong class="stat-value">${obterMetricasCarreira(carreira).motmTotal}</strong></div>
                  <div class="stat-card"><span class="stat-label">Dribles completos</span><strong class="stat-value">${metricasCarreira.driblesCompletos}</strong></div>
                  <div class="stat-card"><span class="stat-label">Desarmes</span><strong class="stat-value">${metricasCarreira.desarmes}</strong></div>
                  <div class="stat-card"><span class="stat-label">Defesas</span><strong class="stat-value">${metricasCarreira.defesas}</strong></div>
                  <div class="stat-card"><span class="stat-label">Jogadas criadas</span><strong class="stat-value">${metricasCarreira.jogadasCriadas}</strong></div>
                  <div class="stat-card"><span class="stat-label">Reputação</span><strong class="stat-value">${reputacaoMax}</strong></div>
                  <div class="stat-card"><span class="stat-label">Ganhos</span><strong class="stat-value">${formatarValorCompacto(ganhosTotais)}</strong></div>
              </div>
              <div class="temporada-titulos">
                  <div class="titulos-grupo">
                      <span class="titulos-grupo-label">🏆 Coletivos (${trofeusColetivos.length})</span>
                      <div class="titulo-tags">${renderTrofeus(trofeusColetivos, "coletivo")}</div>
                  </div>
                  <div class="titulos-grupo">
                      <span class="titulos-grupo-label">🌟 Individuais (${trofeusIndividuais.length})</span>
                      <div class="titulo-tags">${renderTrofeus(trofeusIndividuais, "individual")}</div>
                  </div>
              </div>
              ${renderDetalhesCarreira(carreira, index)}
              <button type="button" class="remover-ranking" data-id="${escaparHTML(carreira.id || "")}" aria-label="Apagar ${escaparHTML(carreira.nome)} do ranking">Apagar</button>
          </li>
      `;
    })
    .join("");

  listaRanking
    .querySelectorAll("details.detalhes-carreira")
    .forEach((detalhes) => {
      detalhes.addEventListener("toggle", () => {
        if (!detalhes.open || detalhes.dataset.renderizado === "true") return;
        const carreira = ranking[Number(detalhes.dataset.carreiraIndex)];
        const conteudo = detalhes.querySelector(".detalhes-carreira-conteudo");
        if (!carreira || !conteudo) {
          console.error(
            "[FootMain] Não foi possível carregar os detalhes da carreira no ranking.",
          );
          return;
        }
        conteudo.outerHTML = renderConteudoDetalhesCarreira(carreira);
        detalhes.dataset.renderizado = "true";
      });
    });

  renderConquistas();
}

function proximoAno(historico = lerHistorico()) {
  if (historico.length === 0) {
    return ANO_INICIAL;
  }

  const maioresAnos = historico.map(
    (temporada) => Number(temporada.ano) || ANO_INICIAL,
  );
  return Math.max(...maioresAnos) + 1;
}

function atualizarResumoJogador(
  nome,
  idade,
  ano,
  nacionalidade = obterCarreiraAtual().nacionalidade,
  clubeId = obterCarreiraAtual().clube,
) {
  const perfilNome = document.getElementById("perfil-nome");
  const perfilIdade = document.getElementById("perfil-idade");
  const perfilAno = document.getElementById("perfil-ano");
  const perfilSelecao = document.getElementById("perfil-selecao");
  const selecao = SELECOES.find((item) => item.id === nacionalidade);
  const perfilCaps = document.getElementById("perfil-caps");
  const perfilClube = document.getElementById("perfil-clube");
  const clube = obterClubeParaExibicao(clubeId);
  const perfilContrato = document.getElementById("perfil-contrato");
  const carreiraAtual = obterCarreiraAtual();
  const limiteRompimentos = getConfig().geral.limiteRompimentosContrato;

  if (perfilNome) perfilNome.textContent = nome || "Jogador";
  if (perfilIdade) perfilIdade.textContent = idade ?? 0;
  if (perfilAno) perfilAno.textContent = ano ?? ANO_INICIAL;
  if (perfilSelecao)
    perfilSelecao.textContent = selecao ? selecao.nome : "Não definida";
  if (perfilCaps) {
    const h = lerHistoricoAtiva();
    const t = somarTotaisHistorico(h);
    perfilCaps.textContent = `${t.caps} jogos · ${t.golsSelecao} gols`;
  }
  if (perfilClube) {
    perfilClube.textContent = clube ? clube.nome : "Ainda não escolhido";
    perfilClube.classList.add("resumo-clube-com-escudo");
    if (clube)
      perfilClube.insertAdjacentHTML(
        "afterbegin",
        htmlEscudoClube(clube, "medio"),
      );
  }
  if (perfilContrato) {
    const contrato =
      carreiraAtual.anosContratoRestantes > 0
        ? `${carreiraAtual.anosContratoRestantes} ${carreiraAtual.anosContratoRestantes === 1 ? "temporada" : "temporadas"} restantes · Confiança ${carreiraAtual.confiancaClube}/10`
        : clube
          ? `Vencido · Confiança ${carreiraAtual.confiancaClube}/10`
          : "Sem contrato";
    perfilContrato.textContent = contrato;
  }

  const perfilRompimentos = document.getElementById("perfil-rompimentos");
  if (perfilRompimentos) {
    perfilRompimentos.textContent = `Rompimentos: ${carreiraAtual.rompimentosContratoUsados}/${limiteRompimentos}`;
  }

  const statusEl = document.getElementById("perfil-status-clube");
  if (statusEl) {
    const historicoAtual = lerHistoricoAtiva();
    const status = calcularStatusClube(historicoAtual, clubeId);
    if (!clubeId || status.status === "jogador") {
      statusEl.hidden = true;
      statusEl.textContent = "";
      statusEl.removeAttribute("data-status");
    } else {
      statusEl.hidden = false;
      statusEl.textContent = obterStatusClubeTexto(status.status);
      statusEl.dataset.status = status.status;
    }
  }

  const historicoAtual = lerHistoricoAtiva();
  const ultimaTemp = historicoAtual[historicoAtual.length - 1];
  const reputacaoAtual = calcularReputacao(carreiraAtual, historicoAtual);
  const valorAtual = ultimaTemp ? Number(ultimaTemp.valorMercado) || 0 : 0;
  const salarioAtualMostrar =
    carreiraAtual.salarioAtual ||
    (ultimaTemp ? Number(ultimaTemp.salario) || 0 : 0);

  const perfilRep = document.getElementById("perfil-reputacao");
  if (perfilRep) perfilRep.textContent = reputacaoAtual;

  const perfilValor = document.getElementById("perfil-valor");
  if (perfilValor) perfilValor.textContent = formatarValorCompacto(valorAtual);

  const perfilSalario = document.getElementById("perfil-salario");
  if (perfilSalario)
    perfilSalario.textContent = formatarValorCompacto(salarioAtualMostrar);
  const perfilSaldo = document.getElementById("perfil-saldo");
  if (perfilSaldo)
    perfilSaldo.textContent = formatarValorCompacto(carreiraAtual.saldo || 0);
}

function lerHistoricoAtiva() {
  const carreiraAtual = obterCarreiraAtual();
  const historico = lerHistorico();

  if (!carreiraAtual.id || historico.length === 0) {
    return historico;
  }

  return historico.filter((temporada) => {
    if (temporada.carreiraId) {
      return temporada.carreiraId === carreiraAtual.id;
    }

    return (
      temporada.nome === carreiraAtual.nome || temporada.nome === "Jogador"
    );
  });
}

function contarPassagensPorAnos(anos) {
  const ordenados = [...new Set(anos)].sort((a, b) => a - b);
  let passagens = 0;
  let anterior = null;
  ordenados.forEach((ano) => {
    if (anterior === null || ano - anterior > 1) passagens += 1;
    anterior = ano;
  });
  return passagens;
}

function agregarEstatisticasPorClube(historico) {
  const clubes = new Map();

  (Array.isArray(historico) ? historico : []).forEach((temporada) => {
    if (!temporada) return;
    const clubeId = temporada.clube || "";
    const chave = clubeId || "__sem_clube__";
    let registro = clubes.get(chave);

    if (!registro) {
      const clube = clubeId ? obterClubeParaExibicao(clubeId) : null;
      registro = {
        clubeId,
        clube,
        nome: clube?.nome || (clubeId ? "Clube" : "Sem clube"),
        anos: [],
        temporadas: 0,
        jogos: 0,
        gols: 0,
        assistencias: 0,
        motm: 0,
        titulos: 0,
        titulosIndividuais: 0,
        hatTricks: 0,
      };
      clubes.set(chave, registro);
    }

    registro.temporadas += 1;
    registro.anos.push(Number(temporada.ano) || 0);
    registro.jogos += Number(temporada.jogosClube ?? temporada.jogos) || 0;
    registro.gols += Number(temporada.golsClube ?? temporada.gols) || 0;
    registro.assistencias +=
      Number(temporada.assistenciasClube ?? temporada.assistencias) || 0;
    registro.motm += Number(temporada.motm) || 0;
    registro.titulos += Array.isArray(temporada.trofeusClube)
      ? temporada.trofeusClube.length
      : mapearTrofeusTemporada(temporada, "trofeusColetivos").filter(
          (trofeu) => !ehCompeticaoDeSelecao(trofeu),
        ).length;
    registro.titulosIndividuais += Array.isArray(temporada.trofeusIndividuais)
      ? temporada.trofeusIndividuais.length
      : 0;
    registro.hatTricks += (temporada.eventos || []).filter(
      (evento) => evento.tipo === "hat-trick",
    ).length;
  });

  return [...clubes.values()]
    .map((registro) => {
      const anos = registro.anos.filter((ano) => ano > 0);
      return {
        ...registro,
        primeiroAno: anos.length ? Math.min(...anos) : 0,
        ultimoAno: anos.length ? Math.max(...anos) : 0,
        passagens: contarPassagensPorAnos(anos),
      };
    })
    .sort((a, b) => {
      if (a.primeiroAno !== b.primeiroAno) return a.primeiroAno - b.primeiroAno;
      return b.jogos - a.jogos;
    });
}

function renderizarResumoPorClube(historico) {
  const painel = document.getElementById("resumo-clubes");
  if (!painel) return;

  const temporadas = Array.isArray(historico) ? historico : [];
  const clubes = agregarEstatisticasPorClube(temporadas);

  if (clubes.length === 0) {
    painel.hidden = true;
    painel.innerHTML = "";
    return;
  }

  const totais = clubes.reduce(
    (acumulador, clube) => {
      acumulador.jogos += clube.jogos;
      acumulador.gols += clube.gols;
      acumulador.assistencias += clube.assistencias;
      acumulador.titulos += clube.titulos;
      acumulador.titulosIndividuais += clube.titulosIndividuais;
      return acumulador;
    },
    { jogos: 0, gols: 0, assistencias: 0, titulos: 0, titulosIndividuais: 0 },
  );

  const selecao = temporadas.reduce(
    (acumulador, temporada) => {
      const jogos = Number(temporada.jogosSelecao) || 0;
      const gols = Number(temporada.golsSelecao) || 0;
      const assistencias = Number(temporada.assistenciasSelecao) || 0;
      const titulos = Array.isArray(temporada.trofeusSelecao)
        ? temporada.trofeusSelecao.length
        : 0;
      if (!jogos && !gols && !assistencias && !titulos) return acumulador;
      acumulador.anos.push(Number(temporada.ano) || 0);
      acumulador.temporadas += 1;
      acumulador.jogos += jogos;
      acumulador.gols += gols;
      acumulador.assistencias += assistencias;
      acumulador.titulos += titulos;
      return acumulador;
    },
    { anos: [], temporadas: 0, jogos: 0, gols: 0, assistencias: 0, titulos: 0 },
  );
  const anosSelecao = selecao.anos.filter((ano) => ano > 0);
  selecao.primeiroAno = anosSelecao.length ? Math.min(...anosSelecao) : 0;
  selecao.ultimoAno = anosSelecao.length ? Math.max(...anosSelecao) : 0;
  selecao.passagens = 1;

  totais.jogos += selecao.jogos;
  totais.gols += selecao.gols;
  totais.assistencias += selecao.assistencias;
  totais.titulos += selecao.titulos;

  const formatarPeriodo = (registro) => {
    if (!registro.primeiroAno) return "—";
    const periodo =
      registro.primeiroAno === registro.ultimoAno
        ? `${registro.primeiroAno}`
        : `${registro.primeiroAno}–${registro.ultimoAno}`;
    return registro.passagens > 1
      ? `${periodo} <small>${registro.passagens} passagens</small>`
      : periodo;
  };

  const montarLinha = (registro) => `
        <tr>
          <th scope="row">
            <span class="resumo-clubes__clube">
              <span class="resumo-clubes__escudo">${registro.clube ? htmlEscudoClube(registro.clube, "mini") : "🌍"}</span>
              <span class="resumo-clubes__nome">${escaparHTML(registro.nome)}</span>
            </span>
          </th>
          <td class="resumo-clubes__periodo">${formatarPeriodo(registro)}</td>
          <td class="num">${registro.temporadas}</td>
          <td class="num">${registro.jogos}</td>
          <td class="num resumo-clubes__gols">${registro.gols}</td>
          <td class="num resumo-clubes__assistencias">${registro.assistencias}</td>
          <td class="num resumo-clubes__titulos">${registro.titulos}</td>
        </tr>`;

  const linhas =
    clubes.map(montarLinha).join("") +
    (selecao.temporadas > 0
      ? montarLinha({ ...selecao, clube: null, nome: "Seleção" })
      : "");

  painel.hidden = false;
  painel.innerHTML = `
    <div class="resumo-clubes__topo">
      <h4>Resumo da carreira</h4>
      <span class="resumo-clubes__nota">${clubes.length} ${clubes.length === 1 ? "clube" : "clubes"} · ${temporadas.length} ${temporadas.length === 1 ? "temporada" : "temporadas"}</span>
    </div>
    <div class="resumo-clubes__scroll">
      <table class="resumo-clubes__tabela">
        <thead>
          <tr>
            <th scope="col">Clube</th>
            <th scope="col">Período</th>
            <th scope="col" class="num">Temp.</th>
            <th scope="col" class="num">Jogos</th>
            <th scope="col" class="num">Gols</th>
            <th scope="col" class="num">Assist.</th>
            <th scope="col" class="num">Títulos</th>
          </tr>
        </thead>
        <tbody>${linhas}</tbody>
        <tfoot>
          <tr>
            <th scope="row">Total</th>
            <td>${totais.titulosIndividuais ? `${totais.titulosIndividuais} prêmios individuais` : ""}</td>
            <td class="num">${temporadas.length}</td>
            <td class="num">${totais.jogos}</td>
            <td class="num resumo-clubes__gols">${totais.gols}</td>
            <td class="num resumo-clubes__assistencias">${totais.assistencias}</td>
            <td class="num resumo-clubes__titulos">${totais.titulos}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  `;
}

let paginaHistoricoAtual = 0;
const TEMPORADAS_POR_PAGINA = 25;

function renderHistorico() {
  const lista = document.getElementById("lista-temporadas");
  if (!lista) return;
  const carreiraParaPosicoes = obterCarreiraAtual();
  renderizarHistoricoPosicoes(
    carreiraParaPosicoes,
    obterTemporadasDaCarreira(carreiraParaPosicoes),
  );
  const secaoHistorico = lista.closest("#historico");
  if (secaoHistorico && !secaoHistorico.querySelector("details")?.open) return;

  const filtroHistorico = document.getElementById("filtro-historico");
  const criterio = filtroHistorico?.value || "ordem";
  const historico = lerHistoricoAtiva();
  renderizarResumoPorClube(historico);

  let paginacao = document.getElementById("paginacao-temporadas");
  if (!paginacao) {
    paginacao = document.createElement("div");
    paginacao.id = "paginacao-temporadas";
    paginacao.className = "paginacao-temporadas";
    paginacao.setAttribute(
      "aria-label",
      "Paginação do histórico de temporadas",
    );
    lista.insertAdjacentElement("afterend", paginacao);
  }

  if (historico.length === 0) {
    lista.innerHTML =
      '<li class="temporada-vazia">Nenhuma temporada salva ainda.</li>';
    paginacao.innerHTML = "";
    paginaHistoricoAtual = 0;
    return;
  }

  const temporadas =
    criterio === "ordem"
      ? historico
      : historico.slice().sort((a, b) => {
          const valorOrdenacao = (temporada) => {
            if (criterio === "premios") return contarPremios(temporada);
            if (criterio === "over") return Number(temporada.overall) || 0;
            if (criterio === "hattricks") return contarHatTricks([temporada]);
            return Number(temporada[criterio]) || 0;
          };
          const valorA = valorOrdenacao(a);
          const valorB = valorOrdenacao(b);
          return valorB - valorA;
        });

  const renderTrofeus = (trofeus, tipo) =>
    trofeus.length
      ? trofeus
          .map(
            (t) =>
              `<span class="titulo-tag titulo-tag--${tipo}">${escaparHTML(t)}</span>`,
          )
          .join("")
      : '<span class="titulo-tag titulo-tag--vazio">Nenhum</span>';

  // Para históricos longos, renderiza apenas a página visível para evitar
  // reconstruir dezenas/centenas de cards e formatar eventos desnecessariamente.
  const usarPaginacao = temporadas.length > 50;
  const totalPaginas = usarPaginacao
    ? Math.ceil(temporadas.length / TEMPORADAS_POR_PAGINA)
    : 1;
  paginaHistoricoAtual = Math.max(
    0,
    Math.min(paginaHistoricoAtual, totalPaginas - 1),
  );
  const inicio = usarPaginacao
    ? paginaHistoricoAtual * TEMPORADAS_POR_PAGINA
    : 0;
  const temporadasVisiveis = usarPaginacao
    ? temporadas.slice(inicio, inicio + TEMPORADAS_POR_PAGINA)
    : temporadas;

  lista.innerHTML = temporadasVisiveis
    .map((temporada) => {
      const trofeusColetivos = mapearTrofeusTemporada(
        temporada,
        "trofeusColetivos",
      );
      const trofeusIndividuais = mapearTrofeusTemporada(
        temporada,
        "trofeusIndividuais",
      );
      const premios = contarPremios(temporada);
      const hatTricks = contarHatTricks([temporada]);
      const hatTricksPorOrigem = contarHatTricksPorOrigem([temporada]);
      const clube = obterClubeParaExibicao(temporada.clube);

      return `
            <li class="temporada-card">
                <header class="temporada-resumo" aria-label="Resumo da temporada">
                    <section class="temporada-resumo__perfil" aria-label="Identificação da temporada">
                        <div class="temporada-resumo__ano">
                            <span>Ano</span>
                            <strong>${temporada.ano}</strong>
                        </div>
                        <div class="temporada-resumo__jogador">
                            <span>${temporada.idade} anos</span>
                            <strong>${escaparHTML(temporada.nome)}</strong>
                        </div>
                    </section>
                    <section class="temporada-resumo__clube" aria-label="Clube da temporada">
                        <span class="temporada-resumo__rotulo">Clube</span>
                        <strong>${clube ? htmlEscudoClube(clube, "mini") : ""}<span>${escaparHTML(clube?.nome || "Sem clube")}</span></strong>
                    </section>
                    <section class="temporada-resumo__dados" aria-label="Dados da temporada">
                        <div class="temporada-resumo__item">
                            <span class="temporada-resumo__rotulo">Posição</span>
                            <strong>${escaparHTML(temporada.posicao)}</strong>
                        </div>
                        <div class="temporada-resumo__item">
                            <span class="temporada-resumo__rotulo">OVR</span>
                            <strong>${temporada.overall}</strong>
                        </div>
                        <div class="temporada-resumo__item">
                            <span class="temporada-resumo__rotulo">Reputação</span>
                            <strong>${Number(temporada.reputacao) || 0}</strong>
                        </div>
                        <div class="temporada-resumo__item">
                            <span class="temporada-resumo__rotulo">Mercado</span>
                            <strong>${formatarValorCompacto(temporada.valorMercado)}</strong>
                        </div>
                    </section>
                </header>
                
                <div class="temporada-stats-blocos">
                  <div class="temporada-stats temporada-stats--principal">
                      <div class="stat-card stat-card--split">
                          <span class="stat-label">Jogos</span>
                          <strong class="stat-value">${temporada.jogos}</strong>
                          <div class="stat-sub">
                              <span class="stat-sub-item stat-sub-item--clube">🏟️ ${temporada.jogosClube ?? temporada.jogos}</span>
                              <span class="stat-sub-item stat-sub-item--selecao${(temporada.jogosSelecao || 0) === 0 ? " stat-sub-item--vazio" : ""}">🌍 ${temporada.jogosSelecao || 0}</span>
                          </div>
                      </div>
                      <div class="stat-card stat-card--split">
                          <span class="stat-label">Gols</span>
                          <strong class="stat-value stat-value--gol">${temporada.gols}</strong>
                          <div class="stat-sub">
                              <span class="stat-sub-item stat-sub-item--clube">🏟️ ${temporada.golsClube ?? temporada.gols}</span>
                              <span class="stat-sub-item stat-sub-item--selecao${(temporada.golsSelecao || 0) === 0 ? " stat-sub-item--vazio" : ""}">🌍 ${temporada.golsSelecao || 0}</span>
                          </div>
                      </div>
                      <div class="stat-card stat-card--split">
                          <span class="stat-label">Assist.</span>
                          <strong class="stat-value stat-value--assist">${temporada.assistencias}</strong>
                          <div class="stat-sub">
                              <span class="stat-sub-item stat-sub-item--clube">🏟️ ${temporada.assistenciasClube ?? temporada.assistencias}</span>
                              <span class="stat-sub-item stat-sub-item--selecao${(temporada.assistenciasSelecao || 0) === 0 ? " stat-sub-item--vazio" : ""}">🌍 ${temporada.assistenciasSelecao || 0}</span>
                          </div>
                      </div>
                  </div>
                  <div class="temporada-stats temporada-stats--secundaria">
                      <div class="stat-card stat-card--split">
                          <span class="stat-label">Hat-tricks</span>
                          <strong class="stat-value">${hatTricks}</strong>
                          <div class="stat-sub">
                              <span class="stat-sub-item stat-sub-item--clube">🏟️ ${hatTricksPorOrigem.clube}</span>
                              <span class="stat-sub-item stat-sub-item--selecao${hatTricksPorOrigem.selecao === 0 ? " stat-sub-item--vazio" : ""}">🌍 ${hatTricksPorOrigem.selecao}</span>
                          </div>
                      </div>
                      <div class="stat-card"><span class="stat-label">MOTM</span><strong class="stat-value">${Number(temporada.motm) || 0}</strong></div>
                      <div class="stat-card"><span class="stat-label">Dribles completos</span><strong class="stat-value">${Number(temporada.driblesCompletos) || 0}</strong></div>
                      <div class="stat-card"><span class="stat-label">Desarmes</span><strong class="stat-value">${Number(temporada.desarmes) || 0}</strong></div>
                      <div class="stat-card"><span class="stat-label">Defesas</span><strong class="stat-value">${Number(temporada.defesas) || 0}</strong></div>
                      <div class="stat-card"><span class="stat-label">Jogadas criadas</span><strong class="stat-value">${Number(temporada.jogadasCriadas) || 0}</strong></div>
                      <div class="stat-card"><span class="stat-label">Cartões 🟨/🟥</span><strong class="stat-value">${Number(temporada.cartaoAmarelo) || 0} / ${Number(temporada.cartaoVermelho) || 0}</strong></div>
                      <div class="stat-card"><span class="stat-label">Prêmios</span><strong class="stat-value stat-value--premio">${premios}</strong></div>
                      <div class="stat-card"><span class="stat-label">Salário</span><strong class="stat-value">${formatarValorCompacto(temporada.salario || 0)}</strong></div>
                  </div>
              </div>
                
                <div class="temporada-titulos">
                    <div class="titulos-grupo">
                        <span class="titulos-grupo-label">🏆 Coletivos</span>
                        <div class="titulo-tags">${renderTrofeus(trofeusColetivos, "coletivo")}</div>
                    </div>
                    <div class="titulos-grupo">
                        <span class="titulos-grupo-label">🌟 Individuais</span>
                        <div class="titulo-tags">${renderTrofeus(trofeusIndividuais, "individual")}</div>
                    </div>
                </div>
                ${
                  Array.isArray(temporada.trofeusSelecao) &&
                  temporada.trofeusSelecao.length
                    ? `<div class="temporada-eventos"><span class="titulos-grupo-label">🌍 Títulos da seleção</span><div class="titulo-tags">${renderTrofeus(temporada.trofeusSelecao, "coletivo")}</div></div>`
                    : ""
                }
                <div class="temporada-eventos temporada-eventos--resumo">
                    <span class="titulos-grupo-label">⚡ Eventos da temporada</span>
                    ${formatarEventosTemporada(temporada.eventos)}
                </div>
                <div class="temporada-footer"><small>${temporada.data}</small></div>
            </li>
        `;
    })
    .join("");

  if (usarPaginacao) {
    paginacao.innerHTML = `
            <button type="button" data-pagina-historico="anterior" ${paginaHistoricoAtual === 0 ? "disabled" : ""} aria-label="Página anterior">Anterior</button>
            <span aria-live="polite">Página ${paginaHistoricoAtual + 1} de ${totalPaginas} · ${temporadas.length} temporadas</span>
            <button type="button" data-pagina-historico="proxima" ${paginaHistoricoAtual >= totalPaginas - 1 ? "disabled" : ""} aria-label="Próxima página">Próxima</button>`;
    paginacao
      .querySelectorAll("button[data-pagina-historico]")
      .forEach((botao) => {
        botao.addEventListener("click", () => {
          paginaHistoricoAtual +=
            botao.dataset.paginaHistorico === "proxima" ? 1 : -1;
          renderHistorico();
          lista.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      });
  } else {
    paginacao.innerHTML = "";
  }
}

function formatarEventosTemporada(eventos) {
  const eventosValidos = normalizarEventosTemporada(eventos);
  if (eventosValidos.length === 0) {
    return '<div class="eventos-tags"><span class="evento-tag sem-eventos">Nenhum evento</span></div>';
  }

  const descricoes = {
    "hat-trick": (evento) => `⚽ Hat-trick no jogo ${evento.jogo}: +3 gols`,
    assistencia: (evento) =>
      `🎯 Passe decisivo no jogo ${evento.jogo}: +2 assistências`,
    lesao: (evento) =>
      `🩹 Lesão no jogo ${evento.jogo}: fora por ${evento.jogosPerdidos} ${evento.jogosPerdidos === 1 ? "jogo" : "jogos"}`,
    "lesao-moderada": (evento) =>
      `🤕 Lesão moderada no jogo ${evento.jogo}: fora por ${evento.jogosPerdidos} jogos`,
    "lesao-grave": (evento) =>
      `🏥 Lesão grave no jogo ${evento.jogo}: perdeu o resto da temporada${evento.jogosForaProximaTemporada ? ` e mais ${evento.jogosForaProximaTemporada} jogos da próxima` : ""}`,
    "lesao-carreira": (evento) =>
      `💔 Lesão gravíssima no jogo ${evento.jogo}: encerrou a carreira`,
    "cartao-vermelho": (evento) =>
      `🟥 Cartão vermelho no jogo ${evento.jogo}: suspensão de ${evento.jogosPerdidos} ${evento.jogosPerdidos === 1 ? "jogo" : "jogos"}`,
    "defesa-ultimo-lance": (evento) =>
      `🧤 Defesa no último lance no jogo ${evento.jogo}`,
    "penalti-defendido": (evento) =>
      `🧤 Pênalti defendido no jogo ${evento.jogo}`,
    "falta-defendida": (evento) =>
      `🧤 Cobrança de falta defendida no jogo ${evento.jogo}`,
    "falta-sofrida-goleiro": (evento) =>
      `🤕 Goleiro sofreu falta no jogo ${evento.jogo}`,
    "penalti-causado": (evento) => `⚠️ Cometeu pênalti no jogo ${evento.jogo}`,
    "contra-ataque-desarmado": (evento) =>
      `🛡️ Desarmou um contra-ataque decisivo e garantiu a vitória no jogo ${evento.jogo}`,
    "cartao-amarelo": (evento) => `🟨 Cartão amarelo no jogo ${evento.jogo}`,
    "interceptacao-decisiva": (evento) =>
      `🛡️ Interceptação decisiva no jogo ${evento.jogo}`,
    "suspensao-amarelos": (evento) =>
      `🟨 Acúmulo de amarelos no jogo ${evento.jogo}: suspenso por ${evento.jogosPerdidos} ${evento.jogosPerdidos === 1 ? "jogo" : "jogos"}`,
    "troca-treinador": () => "🔄 Novo treinador chegou ao clube",
    "conflito-treinador": (evento) =>
      `⚔️ Conflito com o treinador: afastado por ${evento.jogosPerdidos} jogos`,
    "idolo-torcida": () => "❤️ Você virou ídolo da torcida",
    "capitao-time": () => "©️ Você foi escolhido capitão do time",
    "aposentadoria-selecao": () => "🌍 Você se aposentou da seleção",
    "pedido-transferencia": () => "📣 Você pediu para ser negociado",
    "rumor-transferencia": (evento) =>
      `📰 Rumores de transferência${evento.clube ? ` envolvendo ${evento.clube}` : ""}`,
    "convocacao-surpresa": () => "🌍 Convocação surpresa para a seleção",
    "pedido-aumento": () => "💶 Você pediu um aumento salarial",
    "aposentadoria-voluntaria": () =>
      "🏁 Você anunciou sua aposentadoria voluntária",
    "coletiva-imprensa": (evento) =>
      `🎙️ Coletiva${evento.categoria ? ` · ${evento.categoria}` : ""}${evento.jogo ? ` no jogo ${evento.jogo}` : ""}${evento.motivo ? ` — ${evento.motivo}` : ""}: ${evento.resposta || "declaração à imprensa"} (${evento.pontosReputacao > 0 ? "+" : ""}${evento.pontosReputacao || 0} reputação)`,
  };

  return `<div class="eventos-tags">${eventosValidos
    .map(
      (evento) =>
        `<span class="evento-tag ${evento.tipo}">${escaparHTML(descricoes[evento.tipo](evento))}</span>`,
    )
    .join("")}</div>`;
}

function proximaIdade(historico = lerHistoricoAtiva()) {
  if (historico.length === 0) {
    const idadeInicial = Number(document.getElementById("idade").value) || 0;
    return idadeInicial;
  }

  const ultimaIdade = Number(historico[historico.length - 1].idade) || 0;
  return ultimaIdade + 1;
}

function validarNumeroInteiro(valor, fallback, minimo = 0) {
  const numero = Number(valor);

  if (!Number.isFinite(numero)) {
    return fallback;
  }

  const arredondado = Math.floor(numero);
  return Math.max(minimo, arredondado);
}

function obterIdadeLimite() {
  const idadeLimiteInput = document.getElementById("idade-limite");
  const valor = idadeLimiteInput ? idadeLimiteInput.value : "";
  const numero = Number(valor);

  if (!Number.isFinite(numero) || numero <= 0) {
    return IDADE_LIMITE_PADRAO;
  }

  return Math.max(1, Math.min(50, Math.floor(numero)));
}

function somarTotaisHistorico(historico) {
  return historico.reduce(
    (a, t) => {
      a.jogos += Number(t.jogos) || 0;
      a.gols += Number(t.gols) || 0;
      a.assistencias += Number(t.assistencias) || 0;
      a.jogosClube += Number(t.jogosClube ?? t.jogos) || 0;
      a.golsClube += Number(t.golsClube ?? t.gols) || 0;
      a.assistenciasClube += Number(t.assistenciasClube ?? t.assistencias) || 0;
      a.jogosSelecao += Number(t.jogosSelecao) || 0;
      a.golsSelecao += Number(t.golsSelecao) || 0;
      a.assistenciasSelecao += Number(t.assistenciasSelecao) || 0;
      a.caps += Number(t.jogosSelecao) || 0;
      a.motm += Number(t.motm) || 0;
      a.cartaoAmarelo += Number(t.cartaoAmarelo) || 0;
      a.cartaoVermelho += Number(t.cartaoVermelho) || 0;
      a.cleanSheets += Number(t.cleanSheets) || 0;
      a.penaltisDefendidos += Number(t.penaltisDefendidos) || 0;
      a.penaltisCometidos += Number(t.penaltisCometidos) || 0;
      a.minutosJogados += Number(t.minutosJogados) || 0;
      a.driblesCompletos += Number(t.driblesCompletos) || 0;
      a.desarmes += Number(t.desarmes) || 0;
      a.defesas += Number(t.defesas) || 0;
      a.jogadasCriadas += Number(t.jogadasCriadas) || 0;
      a.premios += contarPremios(t);
      return a;
    },
    {
      jogos: 0,
      gols: 0,
      assistencias: 0,
      jogosClube: 0,
      golsClube: 0,
      assistenciasClube: 0,
      jogosSelecao: 0,
      golsSelecao: 0,
      assistenciasSelecao: 0,
      caps: 0,
      motm: 0,
      cartaoAmarelo: 0,
      cartaoVermelho: 0,
      cleanSheets: 0,
      penaltisDefendidos: 0,
      penaltisCometidos: 0,
      driblesCompletos: 0,
      desarmes: 0,
      defesas: 0,
      jogadasCriadas: 0,
      minutosJogados: 0,
      premios: 0,
    },
  );
}

function contarHatTricks(temporadas) {
  return temporadas.reduce(
    (total, temporada) =>
      total +
      (temporada.eventos || []).filter((evento) => evento.tipo === "hat-trick")
        .length,
    0,
  );
}

function contarHatTricksPorOrigem(temporadas) {
  return temporadas.reduce(
    (totais, temporada) => {
      (temporada.eventos || [])
        .filter((evento) => evento.tipo === "hat-trick")
        .forEach((evento) => {
          totais[evento.selecao === true ? "selecao" : "clube"]++;
        });
      return totais;
    },
    { clube: 0, selecao: 0 },
  );
}

function mostrarResumoFinal(
  nome,
  idadeLimite,
  anoAtual,
  historico,
  posicao,
  opcoes = {},
) {
  const carreiraAtual = obterCarreiraAtual();
  const totais =
    carreiraAtual.resumoEstatisticas || somarTotaisHistorico(historico);
  const resumoFinal = document.getElementById("resumo-final");

  const trofeus = historico.reduce(
    (resultado, temporada) => {
      resultado.coletivos.push(
        ...mapearTrofeusTemporada(temporada, "trofeusColetivos"),
      );
      resultado.individuais.push(
        ...mapearTrofeusTemporada(temporada, "trofeusIndividuais"),
      );
      return resultado;
    },
    { coletivos: [], individuais: [] },
  );

  const carreira = {
    id: carreiraAtual.id || gerarIdRanking(),
    nome,
    posicao: posicao || "-",
    posicaoDetalhe:
      carreiraAtual.posicaoDetalhe || normalizarPosicaoDetalhada(posicao),
    nacionalidade: carreiraAtual.nacionalidade,
    clube: carreiraAtual.clube,
    idadeLimite,
    jogos: totais.jogos,
    gols: totais.gols,
    assistencias: totais.assistencias,
    jogosClube: totais.jogosClube,
    golsClube: totais.golsClube,
    assistenciasClube: totais.assistenciasClube,
    jogosSelecao: totais.jogosSelecao,
    golsSelecao: totais.golsSelecao,
    assistenciasSelecao: totais.assistenciasSelecao,
    resumoEstatisticas: totais,
    estatisticasPorClube: carreiraAtual.estatisticasPorClube || {},
    driblesCompletos: totais.driblesCompletos,
    desarmes: totais.desarmes,
    defesas: totais.defesas,
    jogadasCriadas: totais.jogadasCriadas,
    motmTotal: totais.motm,
    cartoesTotais: {
      amarelos: totais.cartaoAmarelo,
      vermelhos: totais.cartaoVermelho,
    },
    premios: totais.premios,
    trofeusColetivos: trofeus.coletivos,
    trofeusIndividuais: trofeus.individuais,
    // Cópia permanente para os detalhes do ranking continuarem disponíveis
    // mesmo quando o histórico temporário da tela for limpo.
    temporadas: historico.map((temporada) => ({ ...temporada })),
    pontuacao: 0,
    data: new Date().toLocaleString("pt-BR"),
  };

  carreira.pontuacao = calcularPontuacao(carreira);

  document.getElementById("nome").value = nome;
  document.getElementById("idade").value = idadeLimite;
  atualizarResumoJogador(
    nome,
    idadeLimite,
    anoAtual,
    carreiraAtual.nacionalidade,
    carreiraAtual.clube,
  );

  document.getElementById("jogos").textContent = totais.jogos;
  document.getElementById("gols").textContent = totais.gols;
  document.getElementById("assi").textContent = totais.assistencias;
  atualizarDivisaoEstatisticasTemporada(totais);
  document.getElementById("prem").textContent = totais.premios;
  atualizarVisibilidadeEstatisticasTemporada();

  document.getElementById("resumo-nome").textContent = nome;
  document.getElementById("resumo-posicao").textContent = posicao || "-";
  const resumoSelecao = document.getElementById("resumo-selecao");
  const selecao = SELECOES.find(
    (item) => item.id === carreiraAtual.nacionalidade,
  );
  if (resumoSelecao)
    resumoSelecao.textContent = selecao ? selecao.nome : "Não definida";
  const resumoClube = document.getElementById("resumo-clube");
  if (resumoClube) {
    const clubeResumo = obterClubeParaExibicao(carreiraAtual.clube);
    resumoClube.textContent = clubeResumo?.nome || "Não definido";
    resumoClube.classList.add("resumo-clube-com-escudo");
    resumoClube.insertAdjacentHTML(
      "afterbegin",
      clubeResumo ? htmlEscudoClube(clubeResumo, "medio") : "",
    );
  }

  const idadeEncerramento =
    historico.length > 0
      ? Number(historico[historico.length - 1].idade) || idadeLimite
      : idadeLimite;
  document.getElementById("resumo-idade-limite").textContent =
    idadeEncerramento;

  document.getElementById("resumo-jogos").textContent = totais.jogos;
  document.getElementById("resumo-gols").textContent = totais.gols;
  document.getElementById("resumo-assistencias").textContent =
    totais.assistencias;
  document.getElementById("resumo-hat-tricks").textContent =
    contarHatTricks(historico);
  document.getElementById("resumo-premios").textContent = totais.premios;
  const setResumo = (id, v) => {
    const el = document.getElementById(id);
    if (el) el.textContent = v;
  };
  setResumo("resumo-caps", totais.caps);
  setResumo("resumo-gols-selecao", totais.golsSelecao);
  setResumo("resumo-assistencias-selecao", totais.assistenciasSelecao);
  setResumo("resumo-jogos-clube", totais.jogosClube);
  setResumo("resumo-motm", totais.motm);
  setResumo(
    "resumo-cartoes",
    `${totais.cartaoAmarelo} amarelos / ${totais.cartaoVermelho} vermelhos`,
  );
  setResumo("resumo-dribles-completos", totais.driblesCompletos);
  setResumo("resumo-desarmes", totais.desarmes);
  setResumo("resumo-defesas", totais.defesas);
  setResumo("resumo-jogadas-criadas", totais.jogadasCriadas);
  document.getElementById("resumo-coletivos").textContent = formatarTrofeus(
    trofeus.coletivos,
  );
  document.getElementById("resumo-individuais").textContent = formatarTrofeus(
    trofeus.individuais,
  );

  const reputacoes = historico
    .map((t) => Number(t.reputacao) || 0)
    .filter(Boolean);
  const valores = historico
    .map((t) => Number(t.valorMercado) || 0)
    .filter(Boolean);
  const salarios = historico.map((t) => Number(t.salario) || 0).filter(Boolean);
  const ganhosTotais = historico.reduce(
    (s, t) => s + (Number(t.rendaTemporada ?? t.salario) || 0),
    0,
  );

  const setTexto = (id, valor) => {
    const el = document.getElementById(id);
    if (el) el.textContent = valor;
  };

  setTexto(
    "resumo-reputacao-max",
    reputacoes.length ? Math.max(...reputacoes) : 0,
  );
  setTexto(
    "resumo-valor-max",
    formatarValorCompacto(valores.length ? Math.max(...valores) : 0),
  );
  setTexto(
    "resumo-salario-max",
    formatarValorCompacto(salarios.length ? Math.max(...salarios) : 0),
  );
  setTexto("resumo-ganhos-totais", formatarValorCompacto(ganhosTotais));

  const rankingAtual = lerRanking();
  const indiceExistente = rankingAtual.findIndex(
    (registro) => String(registro.id) === String(carreira.id),
  );

  if (indiceExistente >= 0) {
    rankingAtual[indiceExistente] = carreira;
  } else {
    rankingAtual.push(carreira);
  }

  salvarRanking(rankingAtual);

  const filtroCarreiraConquistas = document.getElementById(
    "filtro-carreira-conquistas",
  );
  if (filtroCarreiraConquistas) {
    filtroCarreiraConquistas.value = String(carreira.id);
  }

  renderRanking();

  atualizarNotificacaoConquista(carreira, true);

  const resultados = document.getElementById("resultados");
  if (resultados) {
    resultados.hidden = true;
  }
  if (resumoFinal) {
    resumoFinal.hidden = false;
  }

  const clubeDespedida = obterClubeDespedida(historico);
  const statusClube = calcularStatusClube(historico, clubeDespedida);
  const resumoStatusClube = document.getElementById("resumo-status-clube");
  if (resumoStatusClube) {
    resumoStatusClube.textContent = obterStatusClubeTexto(statusClube.status);
  }
  const statusEl = document.getElementById("perfil-status-clube");
  if (statusEl) {
    statusEl.textContent = obterStatusClubeTexto(statusClube.status);
  }
}

function obterNomeAtual() {
  const campoNome = document.getElementById("nome");
  const nomeDigitado = campoNome ? campoNome.value.trim() : "";

  if (nomeDigitado) {
    return nomeDigitado;
  }

  const carreiraAtual = obterCarreiraAtual();
  if (carreiraAtual.nome && carreiraAtual.nome !== "Jogador") {
    return carreiraAtual.nome;
  }

  const historico = lerHistorico();
  if (historico.length > 0) {
    return historico[historico.length - 1].nome || "Jogador";
  }

  return "Jogador";
}

function validarDadosJogador({
  nome,
  idade,
  idadeLimite,
  posicao,
  nacionalidade,
}) {
  const nomeValidado = normalizarNome(nome);
  if (!nomeValidado) {
    return {
      valido: false,
      mensagem: "Informe um nome válido para o jogador.",
    };
  }

  const idadeNumero = Number(idade);
  if (!Number.isFinite(idadeNumero) || idadeNumero < 0 || idadeNumero > 99) {
    return {
      valido: false,
      mensagem: "Informe uma idade inicial válida entre 0 e 99 anos.",
    };
  }

  const idadeLimiteNumero = Number(idadeLimite);
  if (!Number.isFinite(idadeLimiteNumero) || idadeLimiteNumero < idadeNumero || idadeLimiteNumero > 50) {
    return {
      valido: false,
      mensagem: "A idade limite deve ser maior que a idade inicial e não pode passar de 50 anos.",
    };
  }

  if (!posicao || !categoriaPosicao(posicao)) {
    return {
      valido: false,
      mensagem: "Selecione uma posição válida para a carreira.",
    };
  }

  if (!SELECOES.some((selecao) => selecao.id === nacionalidade)) {
    return {
      valido: false,
      mensagem: "Selecione uma nacionalidade válida para a carreira.",
    };
  }

  return {
    valido: true,
    nome: nomeValidado,
    idade: Math.floor(idadeNumero),
    idadeLimite: Math.min(50, Math.floor(idadeLimiteNumero)),
    posicao,
    nacionalidade,
  };
}

function obterHistoricoDaCarreira(nome, dadosPosicao) {
  const historico = lerHistorico();
  const carreiraAtual = obterCarreiraAtual();

  if (!carreiraAtual.id || historico.length === 0) {
    return historico;
  }

  return historico.filter((temporada) => {
    if (temporada.carreiraId) {
      return temporada.carreiraId === carreiraAtual.id;
    }

    if (temporada.nome !== nome) return false;
    const posicoesConhecidas = new Set([
      carreiraAtual.posicaoInicial,
      carreiraAtual.posicaoAtual,
      ...(carreiraAtual.historicoPosicoes || []).map((item) => item.posicao),
    ].filter(Boolean).map(normalizarPosicaoDetalhada));
    return (
      posicoesConhecidas.has(
        normalizarPosicaoDetalhada(temporada.posicaoDetalhe || temporada.posicao),
      ) ||
      (!posicoesConhecidas.size && temporada.posicao === dadosPosicao.nome)
    );
  });
}

const ATRIBUTOS_NOMES = {
  finalizacao: "Finalização",
  passe: "Passe",
  drible: "Drible",
  velocidade: "Velocidade",
  defesa: "Defesa",
  fisico: "Físico",
  reflexos: "Reflexos",
};

const ATRIBUTOS_PRINCIPAIS_POSICAO = {
  go: ["reflexos", "fisico", "defesa", "passe"],
  zag: ["defesa", "fisico", "velocidade", "passe"],
  me: ["passe", "drible", "finalizacao", "velocidade", "defesa", "fisico"],
  ata: ["finalizacao", "drible", "velocidade", "passe", "fisico"],
};

const ATRIBUTOS_DESCRICOES = {
  finalizacao: "Gols, hat-tricks e prêmio Puskás.",
  passe: "Assistências, jogadas criadas e transição de posição.",
  drible: "Dribles completos e gols de quem conduz a bola.",
  velocidade: "Jogos disputados, recuperações e interceptações.",
  defesa: "Desarmes, interceptações e segurança no gol.",
  fisico: "Menos cartões e menos lesões ao longo da carreira.",
  reflexos: "Defesas, pênaltis e clean sheets do goleiro.",
};

function limitarAtributo(valor) {
  return Math.max(1, Math.min(99, Math.round(Number(valor) || 1)));
}

function normalizarAtributos(atributos, posicao, idade = 18) {
  const bases = {
    ata: {
      finalizacao: 64,
      passe: 48,
      drible: 59,
      velocidade: 63,
      defesa: 24,
      fisico: 55,
      reflexos: 12,
    },
    me: {
      finalizacao: 48,
      passe: 65,
      drible: 62,
      velocidade: 56,
      defesa: 45,
      fisico: 53,
      reflexos: 12,
    },
    zag: {
      finalizacao: 22,
      passe: 43,
      drible: 35,
      velocidade: 48,
      defesa: 67,
      fisico: 66,
      reflexos: 12,
    },
    go: {
      finalizacao: 1,
      passe: 38,
      drible: 18,
      velocidade: 38,
      defesa: 20,
      fisico: 57,
      reflexos: 68,
    },
  };
  const base = bases[posicao] || bases.ata;
  const dados = {};
  Object.keys(ATRIBUTOS_NOMES).forEach((chave) => {
    const valor =
      atributos && Number.isFinite(Number(atributos[chave]))
        ? Number(atributos[chave])
        : base[chave] +
          Math.max(0, Math.min(8, 25 - Number(idade || 18))) * 1.4;
    dados[chave] = limitarAtributo(valor);
  });
  return dados;
}

function obterTetoAtributo(chave, posicao, potencial) {
  const valorPotencial = Number(potencial);
  if (!Number.isFinite(valorPotencial) || valorPotencial <= 0) return 99;
  return Math.min(
    99,
    Math.round(valorPotencial * obterModificadorPotencial(chave, posicao)),
  );
}

function variacaoAtributosPorIdade(idade) {
  // Curva mais generosa: 18-20: +2 a +6 | 21-23: +2 a +5 | 24-27: +1 a +3
  // 28-30: +0 a +1 | 31-33: ~estável | 34+: queda
  if (idade <= 20) {
    return Math.random() < 0.9 ? 2 + Math.floor(Math.random() * 5) : 0;
  }
  if (idade <= 23) {
    return Math.random() < 0.85 ? 2 + Math.floor(Math.random() * 4) : 0;
  }
  if (idade <= 27) {
    return Math.random() < 0.75 ? 1 + Math.floor(Math.random() * 3) : 0;
  }
  if (idade <= 30) {
    return Math.random() < 0.6 ? 1 : 0;
  }
  if (idade <= 33) {
    return Math.random() < 0.3 ? 1 : Math.random() < 0.4 ? -1 : 0;
  }
  if (idade <= 36) {
    return Math.random() < 0.7 ? -1 : 0;
  }
  return -(1 + Math.floor(Math.random() * 2));
}

// Ponto único de mudança de atributos: aplica a variação, respeita o teto do
// potencial quando o atributo sobe e mantém reflexos baixo fora do gol.
function aplicarVariacoesAtributos(anterior, posicao, potencial, variacoes) {
  const resultado = {};
  Object.keys(ATRIBUTOS_NOMES).forEach((chave) => {
    const valorAnterior = Number(anterior?.[chave]);
    const base = Number.isFinite(valorAnterior) ? valorAnterior : 1;
    const variacao = Number(variacoes?.[chave]) || 0;
    let novoValor = base + variacao;

    if (variacao > 0) {
      novoValor = Math.min(novoValor, obterTetoAtributo(chave, posicao, potencial));
    }
    if (chave === "reflexos" && posicao !== "go") {
      novoValor = Math.min(20, novoValor);
    }
    resultado[chave] = limitarAtributo(novoValor);
  });
  return resultado;
}

function evoluirAtributos(
  temporadasAnteriores,
  posicao,
  idade,
  potencial = 85,
) {
  const anterior = temporadasAnteriores.length
    ? normalizarAtributos(
        temporadasAnteriores[temporadasAnteriores.length - 1].atributos,
        posicao,
        idade - 1,
      )
    : normalizarAtributos(null, posicao, idade);
  const variacoes = {};
  Object.keys(ATRIBUTOS_NOMES).forEach((chave) => {
    variacoes[chave] = variacaoAtributosPorIdade(idade);
  });
  return aplicarVariacoesAtributos(anterior, posicao, potencial, variacoes);
}

const ORIGENS_EVOLUCAO_ATRIBUTOS = ["idade", "desempenho", "treino"];

function diferencaAtributos(antes, depois) {
  const delta = {};
  Object.keys(ATRIBUTOS_NOMES).forEach((chave) => {
    const valor =
      (Number(depois?.[chave]) || 0) - (Number(antes?.[chave]) || 0);
    if (valor) delta[chave] = valor;
  });
  return delta;
}

function registrarEvolucaoAtributos(temporada, origem, variacoes) {
  if (!temporada || !variacoes || !Object.keys(variacoes).length) return;
  const atual =
    temporada.evolucaoAtributos && typeof temporada.evolucaoAtributos === "object"
      ? temporada.evolucaoAtributos
      : {};
  const anterior =
    atual[origem] && typeof atual[origem] === "object" ? atual[origem] : {};
  const acumulado = { ...anterior };
  Object.entries(variacoes).forEach(([chave, valor]) => {
    acumulado[chave] = (Number(acumulado[chave]) || 0) + (Number(valor) || 0);
  });
  temporada.evolucaoAtributos = { ...atual, [origem]: acumulado };
}

function normalizarEvolucaoAtributos(valor) {
  if (!valor || typeof valor !== "object") return {};
  const resultado = {};
  ORIGENS_EVOLUCAO_ATRIBUTOS.forEach((origem) => {
    const fonte = valor[origem];
    if (!fonte || typeof fonte !== "object") return;
    const variacoes = {};
    Object.keys(ATRIBUTOS_NOMES).forEach((chave) => {
      const numero = Math.round(Number(fonte[chave]) || 0);
      if (numero) variacoes[chave] = Math.max(-99, Math.min(99, numero));
    });
    if (Object.keys(variacoes).length) resultado[origem] = variacoes;
  });
  return resultado;
}

// Consolida o desempenho da temporada em atributos (e o treino focado, se
// contratado), registrando de onde veio cada ganho.
function aplicarBonusDesempenhoTemporada(temporada, carreira = {}) {
  if (!temporada) return null;
  const categoria =
    temporada.posicaoKey ||
    categoriaPosicao(temporada.posicaoDetalhe || temporada.posicao) ||
    "ata";
  const jogos = Math.max(
    1,
    Number(temporada.jogosClube ?? temporada.jogos) || 0,
  );
  const porJogo = (valor) => (Number(valor) || 0) / jogos;
  const pontuacao = calcularPontuacaoDesempenho(categoria, {
    gols: porJogo(temporada.golsClube ?? temporada.gols),
    assistencias: porJogo(
      temporada.assistenciasClube ?? temporada.assistencias,
    ),
    desarmes: porJogo(temporada.desarmes),
    defesas: porJogo(temporada.defesas),
    jogosSemSofrer: porJogo(temporada.cleanSheets),
  });
  const aumento = pontuacao >= 1.2 ? 2 : pontuacao >= 0.45 ? 1 : 0;
  const potencial =
    Number(carreira.potencial) || Number(temporada.potencial) || 0;
  const principais = ATRIBUTOS_PRINCIPAIS_POSICAO[categoria] || [];

  const base = normalizarAtributos(
    temporada.atributos,
    categoria,
    temporada.idade,
  );
  const variacoesDesempenho = {};
  principais.forEach((chave) => {
    variacoesDesempenho[chave] = aumento;
  });
  const comDesempenho = aplicarVariacoesAtributos(
    base,
    categoria,
    potencial,
    variacoesDesempenho,
  );
  registrarEvolucaoAtributos(
    temporada,
    "desempenho",
    diferencaAtributos(base, comDesempenho),
  );

  const chaveTreino = ATRIBUTOS_NOMES[carreira.treinoFocado]
    ? carreira.treinoFocado
    : "";
  const temTreino =
    !!chaveTreino && servicoPatrimonioAtivo(carreira, "treinoFocado");
  const comTreino = temTreino
    ? aplicarVariacoesAtributos(comDesempenho, categoria, potencial, {
        [chaveTreino]: 1,
      })
    : comDesempenho;
  registrarEvolucaoAtributos(
    temporada,
    "treino",
    diferencaAtributos(comDesempenho, comTreino),
  );

  temporada.atributos = comTreino;
  temporada.overall = calcularOverallComFamiliaridade(
    categoria,
    comTreino,
    temporada.familiaridadePosicao ?? carreira.familiaridadePosicao ?? 100,
  );
  return { pontuacao, aumento, treino: temTreino ? chaveTreino : "" };
}

const SERVICOS_PATRIMONIO = [
  {
    id: "preparadorFisico",
    nome: "Preparador físico",
    sigla: "PF",
    descricao:
      "Treino extra: +2 nos atributos principais ao fim da temporada.",
    percentualCusto: 0.4,
  },
  {
    id: "fisioterapia",
    nome: "Fisioterapia",
    sigla: "FS",
    descricao:
      "Lesões duram metade das partidas e a recuperação atual é acelerada.",
    percentualCusto: 0.3,
  },
  {
    id: "midia",
    nome: "Assessoria de mídia",
    sigla: "MD",
    descricao: "+2 pontos de reputação ao fim da temporada.",
    percentualCusto: 0.25,
  },
  {
    id: "treinoFocado",
    nome: "Treinador de fundamentos",
    sigla: "TF",
    descricao:
      "Treino focado: +1 no atributo escolhido ao fim da temporada.",
    percentualCusto: 0.35,
  },
];

function custoServicoPatrimonio(servico, carreira) {
  const percentual = Math.max(0, Number(servico?.percentualCusto) || 0.3);
  const base = Math.max(200000, Number(carreira?.salarioAtual) || 0);
  return Math.max(20000, Math.round((base * percentual) / 10000) * 10000);
}

function normalizarPatrimonioCarreira(patrimonio) {
  const dados = patrimonio && typeof patrimonio === "object" ? patrimonio : {};
  return Object.fromEntries(
    SERVICOS_PATRIMONIO.map((servico) => [servico.id, !!dados[servico.id]]),
  );
}

function servicoPatrimonioAtivo(carreira, servicoId) {
  return !!carreira?.patrimonio?.[servicoId];
}

const EMPRESARIOS = [
  {
    id: "tiago-rocha",
    nome: "Tiago Rocha",
    nivel: 1,
    estilo: "ambicioso",
    clubeAlvo: "real-betis",
    clubesPreferenciais: [
      "real-betis",
      "sevilla",
      "valencia",
      "villarreal",
      "athletic-bilbao",
    ],
    bonusSalarial: 0.06,
    percentualCusto: 0.18,
    descricao:
      "Abre portas em clubes de prestígio intermediário e procura um novo destino a cada temporada, com contratos curtos.",
  },
  {
    id: "helena-costa",
    nome: "Helena Costa",
    nivel: 1,
    estilo: "estavel",
    clubeAlvo: "real-betis",
    clubesPreferenciais: [
      "real-betis",
      "sevilla",
      "valencia",
      "real-sociedad",
      "osasuna",
    ],
    bonusSalarial: 0.08,
    percentualCusto: 0.2,
    descricao:
      "Prioriza estabilidade e contratos longos, com negociações cautelosas para construir carreira no mesmo clube.",
  },
  {
    id: "diego-ferraz",
    nome: "Diego Ferraz",
    nivel: 2,
    estilo: "ambicioso",
    clubeAlvo: "atletico-madrid",
    clubesPreferenciais: [
      "atletico-madrid",
      "juventus",
      "borussia-dortmund",
      "inter",
      "napoli",
    ],
    bonusSalarial: 0.1,
    percentualCusto: 0.26,
    descricao:
      "Tem contato com grandes clubes europeus e busca movimentos frequentes para acelerar o salto de carreira.",
  },
  {
    id: "marta-albuquerque",
    nome: "Marta Albuquerque",
    nivel: 2,
    estilo: "estavel",
    clubeAlvo: "atletico-madrid",
    clubesPreferenciais: [
      "atletico-madrid",
      "inter",
      "juventus",
      "benfica",
      "liverpool",
    ],
    bonusSalarial: 0.12,
    percentualCusto: 0.28,
    descricao:
      "Negocia contratos longos em clubes de elite, trocando de time só quando o projeto realmente compensa.",
  },
  {
    id: "vitor-nogueira",
    nome: "Vitor Nogueira",
    nivel: 3,
    estilo: "ambicioso",
    clubeAlvo: "real-madrid",
    clubesPreferenciais: [
      "real-madrid",
      "manchester-city",
      "barcelona",
      "bayern-munich",
      "paris-saint-germain",
    ],
    bonusSalarial: 0.15,
    percentualCusto: 0.35,
    descricao:
      "Agente de elite: consegue propostas dos maiores clubes do mundo e renova o vento de transferência todo ano.",
  },
  {
    id: "claudia-valente",
    nome: "Cláudia Valente",
    nivel: 3,
    estilo: "estavel",
    clubeAlvo: "real-madrid",
    clubesPreferenciais: [
      "real-madrid",
      "manchester-city",
      "bayern-munich",
      "barcelona",
      "liverpool",
    ],
    bonusSalarial: 0.17,
    percentualCusto: 0.38,
    descricao:
      "Representa gigantes com contratos prolongados, priorizando valorização salarial e continuidade esportiva.",
  },
];

const COMPETICOES_DESTAQUE = new Set([
  "Champions League",
  "Libertadores",
  "Copa do Mundo",
  "Copa do Mundo de Clubes",
  "Intercontinental",
  "Eurocopa",
  "Copa América",
  "Olimpíadas",
  "Europa League",
  "Copa Sul-Americana",
  "Premier League",
  "La Liga",
  "Serie A",
  "Bundesliga",
  "Ligue 1",
  "Brasileirão",
  "Série A Br",
  "Série A Argentina",
  "Primeira Liga",
  "Eredivisie",
  "Liga MX",
  "MLS Cup",
  "Saudi Pro League",
]);

function obterEmpresario(id) {
  return EMPRESARIOS.find((agente) => agente.id === id) || null;
}

function normalizarEmpresarioCarreira(dados) {
  const registro = dados && typeof dados === "object" ? dados : {};
  const agente = obterEmpresario(registro.id);
  if (!agente) {
    return { id: "", temporadasRestantes: 0, vencido: false, clubeSugerido: "" };
  }
  const restantes = Math.max(
    0,
    Math.min(5, Math.floor(Number(registro.temporadasRestantes) || 0)),
  );
  return {
    id: agente.id,
    temporadasRestantes: restantes,
    vencido: !!registro.vencido || restantes === 0,
    clubeSugerido: obterClube(registro.clubeSugerido)?.id || agente.clubeAlvo,
  };
}

function obterEmpresarioContratado(carreira) {
  const contrato = normalizarEmpresarioCarreira(carreira?.empresario);
  if (!contrato.id) return null;
  return { ...obterEmpresario(contrato.id), contrato };
}

function custoAnualEmpresario(agente, carreira) {
  const percentual = Math.max(0, Number(agente?.percentualCusto) || 0.2);
  const base = Math.max(300000, Number(carreira?.salarioAtual) || 0);
  return Math.max(50000, Math.round((base * percentual) / 10000) * 10000);
}

function rotuloEstiloEmpresario(estilo) {
  return estilo === "ambicioso" ? "Ambicioso" : "Estável";
}

function sortearClubeSugeridoEmpresario(agente, clubeAtual = "") {
  if (!agente) return "";
  if (agente.estilo !== "ambicioso") return agente.clubeAlvo;
  const candidatos = (agente.clubesPreferenciais || []).filter(
    (id) => id !== clubeAtual,
  );
  const lista = candidatos.length
    ? candidatos
    : agente.clubesPreferenciais || [agente.clubeAlvo];
  return lista[Math.floor(Math.random() * lista.length)] || agente.clubeAlvo;
}

function avaliarDestaqueTemporada(temporada) {
  if (!temporada || temporada.base) {
    return { temDestaque: false, motivos: [] };
  }
  const motivos = [];
  const posicoes = [
    ["posicaoBolaDeOuro", "na Bola de Ouro"],
    ["posicaoChuteiraDeOuro", "na Chuteira de Ouro"],
    ["posicaoArtilharia", "na artilharia"],
    ["posicaoAssistencias", "nas assistências"],
  ];
  posicoes.forEach(([chave, nome]) => {
    const posicao = Number(temporada[chave]) || 0;
    if (posicao > 0 && posicao <= 3) {
      motivos.push(`${posicao}º lugar ${nome}`);
    }
  });

  const individuais = Array.isArray(temporada.trofeusIndividuais)
    ? temporada.trofeusIndividuais
    : [];
  const destaqueIndividual = individuais.find(
    (titulo) =>
      /^(Melhor da |Artilheiro da |Melhor Jovem da )/.test(titulo) ||
      [
        "Bola de Ouro",
        "Chuteira de Ouro",
        "Golden Boy",
        "MVP do Clube",
        "Rei da América",
        "Puskás",
        "Defender of the Year",
        "GoalKeeper of the year",
        "Luva de Ouro",
      ].includes(titulo),
  );
  if (destaqueIndividual) {
    motivos.push(`Destaque individual: ${destaqueIndividual}`);
  }

  const coletivos = Array.isArray(temporada.trofeusColetivos)
    ? temporada.trofeusColetivos
    : [];
  const tituloImportante = coletivos.find(
    (titulo) =>
      COMPETICOES_DESTAQUE.has(titulo) || ehTituloCompeticaoContinental(titulo),
  );
  if (tituloImportante) {
    motivos.push(`Título em competição importante: ${tituloImportante}`);
  }

  const overall = Number(temporada.overall) || 0;
  const jogos = Number(temporada.jogosClube ?? temporada.jogos) || 0;
  const participacoes =
    (Number(temporada.golsClube ?? temporada.gols) || 0) +
    (Number(temporada.assistenciasClube ?? temporada.assistencias) || 0);
  const producao = jogos > 0 ? participacoes / jogos : 0;
  if (
    (overall >= 85 && jogos >= 15 && producao >= 0.5) ||
    (overall >= 88 && jogos >= 20)
  ) {
    motivos.push("Temporada de alto nível");
  }

  return { temDestaque: motivos.length > 0, motivos: motivos.slice(0, 3) };
}

function calcularQuantidadeOfertasPropostas(destaque, agente) {
  if (!destaque?.temDestaque) return 0;
  let quantidade = Math.min(3, destaque.motivos.length);
  if (agente) {
    quantidade =
      agente.estilo === "ambicioso"
        ? Math.min(3, quantidade + 1)
        : Math.max(1, quantidade - 1);
  }
  return Math.min(3, Math.max(0, quantidade));
}

function preverPropostasJanela(carreiraAtual) {
  const historico = obterHistoricoDaCarreira(carreiraAtual?.nome, {
    nome: carreiraAtual?.posicao,
  });
  const ultima = historico[historico.length - 1] || null;
  const contrato = obterEmpresarioContratado(carreiraAtual || {});
  const agente = contrato && !contrato.contrato.vencido ? contrato : null;
  return calcularQuantidadeOfertasPropostas(
    avaliarDestaqueTemporada(ultima),
    agente,
  );
}

function gerarRadarAtributos(atributos, anteriores = null) {
  const chaves = Object.keys(ATRIBUTOS_NOMES);
  const abreviacoes = {
    finalizacao: "FIN",
    passe: "PAS",
    drible: "DRI",
    velocidade: "VEL",
    defesa: "DEF",
    fisico: "FIS",
    reflexos: "REF",
  };
  const largura = 260,
    altura = 220,
    cx = largura / 2,
    cy = 104,
    raio = 72;
  const angulo = (indice) =>
    -Math.PI / 2 + (indice * 2 * Math.PI) / chaves.length;
  const ponto = (indice, valor) => {
    const distancia =
      (raio * Math.max(0, Math.min(100, Number(valor) || 0))) / 100;
    return [
      cx + Math.cos(angulo(indice)) * distancia,
      cy + Math.sin(angulo(indice)) * distancia,
    ];
  };
  const poligono = (valores) =>
    valores
      .map((valor, indice) =>
        ponto(indice, valor)
          .map((numero) => numero.toFixed(1))
          .join(","),
      )
      .join(" ");
  const aneis = [25, 50, 75, 100]
    .map(
      (nivel) =>
        `<polygon points="${poligono(chaves.map(() => nivel))}" fill="none" stroke="currentColor" opacity=".14"/>`,
    )
    .join("");
  const eixos = chaves
    .map((_, indice) => {
      const [x, y] = ponto(indice, 100);
      return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="currentColor" opacity=".12"/>`;
    })
    .join("");
  const rotulos = chaves
    .map((chave, indice) => {
      const [x, y] = ponto(indice, 118);
      return `<text x="${x.toFixed(1)}" y="${(y + 3).toFixed(1)}" text-anchor="middle" fill="currentColor" opacity=".75" font-size="9">${abreviacoes[chave] || chave}</text>`;
    })
    .join("");
  const atual = poligono(chaves.map((chave) => atributos[chave]));
  const anteriorPoligono = anteriores
    ? poligono(chaves.map((chave) => anteriores[chave]))
    : "";
  return `<div class="atributos-radar-wrap">
    <svg class="atributos-radar" viewBox="0 0 ${largura} ${altura}" role="img" aria-label="Radar dos atributos do jogador">
      ${aneis}${eixos}
      ${anteriorPoligono ? `<polygon points="${anteriorPoligono}" fill="none" stroke="#94a3b8" stroke-dasharray="4 3" stroke-width="1.5" opacity=".9"/>` : ""}
      <polygon points="${atual}" fill="rgba(34,197,94,.22)" stroke="#22c55e" stroke-width="2"/>
      ${rotulos}
    </svg>
    <div class="atributos-radar-legenda">
      <span class="radar-atual">Temporada atual</span>
      ${anteriores ? '<span class="radar-anterior">Temporada anterior</span>' : ""}
    </div>
  </div>`;
}

function renderAtributos(temporada) {
  const painel = document.getElementById("painel-atributos");
  if (!painel) return;
  if (!temporada) {
    painel.innerHTML =
      '<p class="atributos-vazio">Gere uma temporada para acompanhar a evolução do jogador.</p>';
    return;
  }
  const posicao =
    temporada.posicaoKey || normalizarPosicao(temporada.posicao) || "ata";
  const atributos = normalizarAtributos(
    temporada.atributos,
    posicao,
    temporada.idade,
  );

  const overall = temporada.overall || calcularOverall(posicao, atributos);
  const carreiraAtual =
    typeof obterCarreiraAtual === "function" ? obterCarreiraAtual() : {};
  const potencial =
    Number(temporada.potencial) > 0
      ? Number(temporada.potencial)
      : Number(carreiraAtual.potencial) > 0
        ? Number(carreiraAtual.potencial)
        : null;
  const raridade = !potencial
    ? ""
    : potencial >= 96
      ? "Gênio"
      : potencial >= 92
        ? "Craque"
        : potencial >= 86
          ? "Bom"
          : "Comum";

  const historicoAtivo = lerHistoricoAtiva();
  const anterior = historicoAtivo
    .filter((item) => item.ano < temporada.ano)
    .sort((a, b) => b.ano - a.ano)[0];
  const atributosAnteriores = anterior
    ? normalizarAtributos(
        anterior.atributos,
        anterior.posicaoKey || normalizarPosicao(anterior.posicao) || "ata",
        anterior.idade,
      )
    : null;

  let noTeto = 0;
  const linhas = Object.entries(ATRIBUTOS_NOMES)
    .map(([chave, nome]) => {
      const valor = atributos[chave];
      const diferenca = atributosAnteriores
        ? valor - atributosAnteriores[chave]
        : 0;
      const tendencia = !atributosAnteriores
        ? "Primeira temporada"
        : diferenca > 0
          ? `+${diferenca} nesta temporada`
          : diferenca < 0
            ? `${diferenca} nesta temporada`
            : "Estável nesta temporada";
      const classe =
        diferenca > 0 ? "atributo-subiu" : diferenca < 0 ? "atributo-caiu" : "";
      const recorde = Math.max(
        valor,
        ...historicoAtivo.map((item) => Number(item.atributos?.[chave]) || 0),
      );
      const teto = potencial
        ? obterTetoAtributo(chave, posicao, potencial)
        : null;
      const atingiuTeto = teto !== null && valor >= teto;
      if (atingiuTeto) noTeto++;
      const marcador =
        teto !== null
          ? `<i class="atributo-teto" style="left:${Math.max(0, Math.min(100, teto))}%" title="Teto de ${nome}: ${teto}"></i>`
          : "";
      const selo = atingiuTeto
        ? '<em class="atributo-selo">no teto</em>'
        : teto !== null
          ? `<em class="atributo-distancia">faltam ${teto - valor}</em>`
          : "";
      return `<div class="atributo-linha">
        <div class="atributo-cabecalho">
          <span>${nome}${selo}</span>
          <strong>${valor}<small class="${classe}">${tendencia} · recorde ${recorde}</small></strong>
        </div>
        <div class="atributo-trilho"><span class="${classe}" style="width:${valor}%"></span>${marcador}</div>
        <p class="atributo-descricao">${ATRIBUTOS_DESCRICOES[chave] || ""}</p>
      </div>`;
    })
    .join("");

  const fase =
    temporada.idade < 23
      ? "Em desenvolvimento"
      : temporada.idade <= 28
        ? "Pico de evolução"
        : temporada.idade <= 32
          ? "Experiência e maturidade"
          : "Declínio físico";

  const evolucao =
    temporada.evolucaoAtributos && typeof temporada.evolucaoAtributos === "object"
      ? temporada.evolucaoAtributos
      : {};
  const rotulosOrigem = {
    idade: "idade",
    desempenho: "desempenho",
    treino: "treino focado",
  };
  const totaisOrigem = ORIGENS_EVOLUCAO_ATRIBUTOS.map((origem) => ({
    origem,
    total: Object.values(evolucao[origem] || {}).reduce(
      (total, valor) => total + (Number(valor) || 0),
      0,
    ),
  })).filter((item) => item.total !== 0);
  const linhaOrigem = totaisOrigem.length
    ? `<p class="atributos-origem">Origem do ganho nesta temporada: ${totaisOrigem
        .map(
          ({ origem, total }) =>
            `<span class="origem-${origem}">${total > 0 ? "+" : ""}${total} por ${rotulosOrigem[origem]}</span>`,
        )
        .join("")}</p>`
    : "";

  painel.innerHTML = `
        <div class="atributos-resumo">
            <div><span>Overall</span><strong>${overall}</strong></div>
            <div><span>Potencial (teto)</span><strong>${potencial ?? "?"}${raridade ? ` <small class="atributos-raridade">${raridade}</small>` : ""}</strong></div>
            <div><span>Fase da carreira</span><strong>${fase}</strong></div>
            <div><span>Atributos no teto</span><strong>${noTeto} de ${Object.keys(ATRIBUTOS_NOMES).length}</strong></div>
        </div>
        ${gerarRadarAtributos(atributos, atributosAnteriores)}
        ${linhaOrigem}
        <div class="atributos-lista">${linhas}</div>`;
}

/* ========== Nova engine de simulação por overall ========== */

// Amostra uma Poisson (Knuth). Serve para "quantos gols nesse jogo".
function amostrarPoisson(lambda) {
  if (lambda <= 0) return 0;
  const L = Math.exp(-lambda);
  let k = 0;
  let p = 1;
  do {
    k++;
    p *= Math.random();
  } while (p > L);
  return k - 1;
}

/* ============================================================
   Potencial — teto de evolução por jogador.
   Derivado do id da carreira (estável, sem precisar salvar).
   Distribuição:
     30% → 78-85  (comum)
     35% → 85-91  (bom)
     25% → 91-95  (craque)
     10% → 95-99  (gênio)
   ============================================================ */
function calcularPotencialDaCarreira(carreira) {
  if (carreira && Number.isFinite(Number(carreira.potencial))) {
    return Math.max(60, Math.min(99, Math.round(Number(carreira.potencial))));
  }

  const seed = String(carreira?.id || carreira?.nome || "jogador-padrao");
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash << 5) - hash + seed.charCodeAt(i);
    hash |= 0;
  }
  hash = Math.abs(hash);

  const r = (hash % 1000) / 1000;
  if (r < 0.3) return 78 + (hash % 8); // 78-85
  if (r < 0.65) return 85 + (hash % 7); // 85-91
  if (r < 0.9) return 91 + (hash % 5); // 91-95
  return 95 + (hash % 5); // 95-99
}

function obterModificadorPotencial(chave, posicao) {
  const modificadores = {
    ata: {
      finalizacao: 1.05,
      drible: 1.05,
      velocidade: 1.0,
      passe: 0.9,
      fisico: 0.85,
      defesa: 0.6,
      reflexos: 0.1,
    },
    me: {
      finalizacao: 1.0,
      drible: 1.0,
      velocidade: 1.0,
      passe: 1.1,
      fisico: 1.0,
      defesa: 0.85,
      reflexos: 0.1,
    },
    zag: {
      finalizacao: 0.6,
      drible: 0.85,
      velocidade: 1.0,
      passe: 1.0,
      fisico: 1.05,
      defesa: 1.05,
      reflexos: 0.1,
    },
    go: {
      finalizacao: 0.3,
      drible: 0.5,
      velocidade: 0.85,
      passe: 1.0,
      fisico: 1.0,
      defesa: 1.0,
      reflexos: 1.1,
    },
  };
  return modificadores[posicao]?.[chave] ?? 1.0;
}

// Simula a temporada jogo a jogo com base no overall e nos atributos.
function obterQuantidadeJogosEliminatorias(regiao, nacionalidade = "") {
  if (regiao === "europa") {
    const europeias = SELECOES.filter(
      (s) => s.regiao === "europa" && s.fifa !== false,
    ).sort((a, b) => {
      const pa = Number(getConfig().selecao?.potencias?.[a.id]) || 50;
      const pb = Number(getConfig().selecao?.potencias?.[b.id]) || 50;
      return pb - pa || a.nome.localeCompare(b.nome, "pt-BR");
    });
    const indice = europeias.findIndex((s) => s.id === nacionalidade);
    return indice >= 0 && indice < 35 ? 8 : 6;
  }
  return (
    { americaSul: 18, africa: 10, asia: 10, americaNorte: 6, oceania: 6 }[
      regiao
    ] || 6
  );
}

function obterClassificacaoCopaPorForca(nacionalidade) {
  const selecao = SELECOES.find((s) => s.id === nacionalidade);
  if (!selecao) return { classificado: false, posicao: null, vagas: 0 };

  const vagasPorRegiao = {
    americaSul: 7,
    europa: 16,
    africa: 9,
    asia: 8,
    americaNorte: 7,
    oceania: 1,
  };
  const vagas = vagasPorRegiao[selecao.regiao] || 1;
  const potenciaSelecao = (item) => {
    const potencia = Number(getConfig().selecao?.potencias?.[item.id]);
    return Math.max(
      1,
      Math.min(100, Number.isFinite(potencia) && potencia > 0 ? potencia : 50),
    );
  };
  const tabela = SELECOES.filter(
    (item) => item.regiao === selecao.regiao && item.fifa !== false,
  ).sort(
    (a, b) =>
      potenciaSelecao(b) - potenciaSelecao(a) ||
      a.nome.localeCompare(b.nome, "pt-BR"),
  );
  const posicao = tabela.findIndex((item) => item.id === nacionalidade) + 1;
  return { classificado: posicao > 0 && posicao <= vagas, posicao, vagas };
}

function obterClassificacaoCopaNaTemporada(nacionalidade, ano) {
  const ehAnoCopa =
    ano >= ANO_BASE_COPA_DO_MUNDO_SELECOES &&
    (ano - ANO_BASE_COPA_DO_MUNDO_SELECOES) % CICLO_COPA_DO_MUNDO_SELECOES ===
      0;
  const ehAnoFinalEliminatorias =
    ano >= ANO_BASE_COPA_DO_MUNDO_SELECOES + 3 &&
    (ano - (ANO_BASE_COPA_DO_MUNDO_SELECOES + 3)) %
      CICLO_COPA_DO_MUNDO_SELECOES ===
      0;
  if (!ehAnoCopa && !ehAnoFinalEliminatorias)
    return { classificado: false, posicao: null, vagas: 0 };
  return obterClassificacaoCopaPorForca(nacionalidade);
}

function simularClassificacaoEliminatorias(nacionalidade, ano) {
  const selecao = SELECOES.find((s) => s.id === nacionalidade);
  if (!selecao) return { jogos: 0, classificado: false, posicao: null };
  const anoInicio =
    ANO_BASE_COPA_DO_MUNDO_SELECOES +
    1 +
    Math.floor(
      (ano - (ANO_BASE_COPA_DO_MUNDO_SELECOES + 1)) /
        CICLO_COPA_DO_MUNDO_SELECOES,
    ) *
      CICLO_COPA_DO_MUNDO_SELECOES;
  const etapa = ano - anoInicio;
  if (etapa < 0 || etapa > 2)
    return { jogos: 0, classificado: false, posicao: null };
  const totalJogos = obterQuantidadeJogosEliminatorias(
    selecao.regiao,
    nacionalidade,
  );
  const jogosPorAno = Math.ceil(totalJogos / 3);
  const jogosNestaTemporada =
    etapa < 2 ? jogosPorAno : Math.max(0, totalJogos - jogosPorAno * 2);
  if (etapa < 2)
    return { jogos: jogosNestaTemporada, classificado: false, posicao: null };
  const classificacao = obterClassificacaoCopaPorForca(nacionalidade);
  return {
    jogos: jogosNestaTemporada,
    classificado: classificacao.classificado,
    posicao: classificacao.posicao,
  };
}

function simularTemporadaPorJogo(
  posicao,
  atributos,
  idade,
  jogosForaInicioTemporada = 0,
  posicaoDetalhe = "",
  nacionalidade = "",
  clubeId = "",
  temporadasAnteriores = [],
  familiaridadePosicao = 100,
) {
  const cfg = getConfig(),
    overall = calcularOverallComFamiliaridade(
      posicao,
      atributos,
      familiaridadePosicao,
    );
  const fatorIdade =
    idade <= 19
      ? 0.82
      : idade <= 22
        ? 0.92
        : idade <= 25
          ? 1
          : idade <= 29
            ? 1.05
            : idade <= 32
              ? 1
              : idade <= 35
                ? 0.88
                : 0.72;
  const indiceUltimaTemporada = temporadasAnteriores.length - 1;
  let temporadasNoClube = 0;
  let convocacoesAnteriores = 0;
  let houveTrocaTreinador = false;
  let eCapitao = false;
  let jaFoiIdolo = false;
  let aposentadoSelecaoNoHistorico = false;
  for (let indice = 0; indice < temporadasAnteriores.length; indice++) {
    const temporada = temporadasAnteriores[indice];
    if (temporada.clube === clubeId) temporadasNoClube++;
    if (temporada.convocado || Number(temporada.jogosSelecao) > 0)
      convocacoesAnteriores++;
    const eventosTemporada = Array.isArray(temporada.eventos)
      ? temporada.eventos
      : [];
    for (const evento of eventosTemporada) {
      if (indice === indiceUltimaTemporada && evento.tipo === "troca-treinador")
        houveTrocaTreinador = true;
      if (evento.tipo === "aposentadoria-selecao")
        aposentadoSelecaoNoHistorico = true;
      if (evento.tipo === "idolo-torcida" && evento.clube === clubeId)
        jaFoiIdolo = true;
      if (evento.tipo === "capitao-time" && evento.clube === clubeId)
        eCapitao = true;
    }
  }
  const cfgAtributos = cfg.atributos || {};
  const referenciaAtributos = Math.max(
    1,
    Number(cfgAtributos.referencia) || 70,
  );
  const velocidadeAtributo =
    Number(atributos?.velocidade) || referenciaAtributos;
  const fatorVelocidadeParticipacao = Math.max(
    0.85,
    Math.min(
      1.15,
      1 +
        (velocidadeAtributo - referenciaAtributos) *
          (Number(cfgAtributos.influenciaParticipacao) || 0.002),
    ),
  );
  const probParticipar = Math.max(
    0.05,
    Math.min(
      0.99,
      ((overall - 10) / 90) *
        fatorIdade *
        (houveTrocaTreinador ? 0.94 : 1) *
        (eCapitao ? 1.025 : 1) *
        fatorVelocidadeParticipacao,
    ),
  );
  const maxJogosClube = clubeId
    ? Math.round(
        (ehClubeBase(clubeId) ? 8 : posicao === "go" ? 45 : 50) *
          (cfg.geral.multiplicadorJogos || 1),
      )
    : 0;
  const fin = Number(atributos?.finalizacao) || OVERALL_PADRAO,
    pas = Number(atributos?.passe) || OVERALL_PADRAO,
    dri = Number(atributos?.drible) || OVERALL_PADRAO;
  const defAtributo = Number(atributos?.defesa) || referenciaAtributos,
    fisAtributo = Number(atributos?.fisico) || referenciaAtributos,
    refAtributo = Number(atributos?.reflexos) || referenciaAtributos;
  // Fatores normalizados pela referência: 1 = atributo "neutro".
  const razaoAtributo = (valor) =>
    Math.max(0.4, Math.min(1.8, valor / referenciaAtributos));
  const fatorHatTrick = Math.max(
    0.4,
    Math.min(1.6, (fin * 0.7 + dri * 0.3) / referenciaAtributos),
  );
  const fatorAssistencia = Math.max(
    0.4,
    Math.min(1.6, (pas * 0.7 + dri * 0.3) / referenciaAtributos),
  );
  const fatorInterceptacao = Math.max(
    0.4,
    Math.min(
      1.8,
      razaoAtributo(defAtributo) * (0.85 + 0.15 * razaoAtributo(velocidadeAtributo)),
    ),
  );
  const fatorReflexos = razaoAtributo(refAtributo);
  const carreiraAtualRef =
    typeof obterCarreiraAtual === "function" ? obterCarreiraAtual() : {};
  const idadeAposentadoriaSelecao =
    Number(cfg.geral.idadeAposentadoriaSelecao) || 32;
  const aposentadoSelecao =
    aposentadoSelecaoNoHistorico ||
    (carreiraAtualRef.aposentadoriaSelecao === true &&
      idade >= idadeAposentadoriaSelecao);

  let lambdaGol = 0,
    lambdaAssist = 0;
  if (posicao === "ata") {
    lambdaGol = Math.pow(fin / 100, 3) + Math.pow(dri / 100, 3) * 0.15;
    lambdaAssist =
      Math.pow(pas / 100, 2.5) * 0.45 + Math.pow(dri / 100, 3) * 0.15;
  } else if (posicao === "me") {
    lambdaGol = Math.pow(fin / 100, 3) * 0.55 + Math.pow(dri / 100, 3) * 0.1;
    lambdaAssist =
      Math.pow(pas / 100, 2.5) * 0.85 + Math.pow(dri / 100, 3) * 0.2;
  } else if (posicao === "zag") {
    lambdaGol = Math.pow(fin / 100, 3) * 0.15;
    lambdaAssist = Math.pow(pas / 100, 3) * 0.15;
  } else {
    lambdaGol = 0.003;
    lambdaAssist = Math.pow(pas / 100, 4) * 0.06;
  }
  lambdaGol *= fatorIdade * (cfg.geral.multiplicadorGols || 1);
  lambdaAssist *= fatorIdade * (cfg.geral.multiplicadorAssistencias || 1);
  const cfgL = cfg.lesoes || {},
    fatorFisicoLesao = Math.max(
      0.5,
      Math.min(
        1.6,
        1 +
          (referenciaAtributos - fisAtributo) *
            (Number(cfgAtributos.influenciaLesao) || 0.01),
      ),
    ),
    escala =
      (idade >= 33
        ? Number(cfgL.fatorIdoso) || 1.8
        : idade >= 29
          ? Number(cfgL.fatorVeterano) || 1.3
          : idade <= 24
            ? Number(cfgL.fatorJovem) || 0.8
            : 1) *
      (Number.isFinite(Number(cfgL.multiplicador))
        ? Math.max(0, Number(cfgL.multiplicador))
        : 1) *
      fatorFisicoLesao;

  // ====== Configuração de cartões ======
  const cfgC = cfg.cartoes || {};
  const chanceAmareloBase = Math.max(0, Number(cfgC.chanceAmareloBase) || 0.08);
  const chanceVermelhoBase = Math.max(
    0,
    Number(cfgC.chanceVermelhoBase) || 0.004,
  );
  const chanceDoisAmarelosMesmoJogo = Math.max(
    0,
    Math.min(1, Number(cfgC.chanceDoisAmarelosMesmoJogo ?? 0.02)),
  );
  const limiteAmarelosSuspensao = Math.max(
    1,
    Math.floor(Number(cfgC.limiteAmarelosSuspensao) || 5),
  );
  const fatorCartaoPosicao =
    {
      ata: Number(cfgC.fatorAtacante) || 0.35,
      me: Number(cfgC.fatorMeia) || 0.9,
      zag: Number(cfgC.fatorZagueiro) || 1.2,
      go: Number(cfgC.fatorGoleiro) || 0.15,
    }[posicao] || 1;
  const fatorFisicoCartao = 1 + (100 - (Number(atributos?.fisico) || 50)) / 200;
  const chanceCartaoAmarelo =
    chanceAmareloBase * fatorCartaoPosicao * fatorFisicoCartao;

  const cCar = Math.max(0, (Number(cfgL.chanceCarreira) || 0.00003) * escala),
    cGr = cCar + Math.max(0, (Number(cfgL.chanceGrave) || 0.0003) * escala),
    cMo = cGr + Math.max(0, (Number(cfgL.chanceModerada) || 0.0015) * escala),
    cLe = cMo + Math.max(0, (Number(cfgL.chanceLeve) || 0.012) * escala);
  let jogosClube = 0,
    golsClube = 0,
    assistenciasClube = 0,
    jogosAfastado = Math.max(0, Math.floor(jogosForaInicioTemporada) || 0),
    motm = 0,
    cartaoAmarelo = 0,
    cartaoVermelho = 0,
    cleanSheets = 0,
    penaltisDefendidos = 0,
    penaltisCometidos = 0,
    driblesCompletos = 0,
    desarmes = 0,
    defesas = 0,
    jogadasCriadas = 0;
  let amarelosDesdeUltimaSuspensao = 0; // NOVO
  const eventos = [];
  let lesaoGrave = false,
    lesaoCarreira = false,
    jogosForaProximaTemporada = 0;
  const finalizarHistorico = window.FootMainPerformance?.start(
    "consulta_historico_e_estatisticas",
  );
  // Eventos narrativos fora de campo: cada um é registrado uma vez por temporada.
  if (clubeId && Math.random() < 0.05)
    eventos.push({ tipo: "troca-treinador", jogo: 0, clube: clubeId });
  if (
    clubeId &&
    temporadasNoClube >= 4 &&
    !jaFoiIdolo &&
    Math.random() < 0.15
  ) {
    eventos.push({ tipo: "idolo-torcida", jogo: 0, clube: clubeId });
  }
  if (
    clubeId &&
    temporadasNoClube >= 2 &&
    overall > 80 &&
    !eCapitao &&
    Math.random() < 0.1
  ) {
    eventos.push({ tipo: "capitao-time", jogo: 0, clube: clubeId });
  }
  if (clubeId && overall > 75 && Math.random() < 0.035)
    eventos.push({ tipo: "pedido-aumento", jogo: 0, clube: clubeId });
  if (clubeId && temporadasAnteriores.length >= 1 && Math.random() < 0.045)
    eventos.push({ tipo: "rumor-transferencia", jogo: 0, clube: clubeId });
  if (
    clubeId &&
    temporadasNoClube >= 2 &&
    overall < 68 &&
    Math.random() < 0.015
  ) {
    eventos.push({ tipo: "pedido-transferencia", jogo: 0, clube: clubeId });
  }

  finalizarHistorico?.();
  const finalizarPartidas = window.FootMainPerformance?.start(
    "simulacao_partidas_jogador",
  );
  for (let i = 0; i < maxJogosClube; i++) {
    if (jogosAfastado > 0) {
      jogosAfastado--;
      continue;
    }
    if (Math.random() > probParticipar) continue;
    jogosClube++;
    let golsJ = amostrarPoisson(lambdaGol),
      assJ = amostrarPoisson(lambdaAssist);
    const numeroJogo = jogosClube;
    // Um conflito pode afastar o jogador e reduzir sua participação nos jogos seguintes.
    if (posicao === "ata" && overall > 75 && Math.random() < 0.02) {
      const perdidos = 2 + Math.floor(Math.random() * 4);
      eventos.push({
        tipo: "conflito-treinador",
        jogo: numeroJogo,
        jogosPerdidos: perdidos,
        clube: clubeId,
      });
      jogosAfastado = Math.max(jogosAfastado, perdidos);
    }
    golsClube += golsJ;
    assistenciasClube += assJ;
    if (
      Math.random() <
      ({ ata: 0.04, me: 0.025, zag: 0.008, go: 0 }[posicao] || 0) *
        fatorHatTrick
    ) {
      golsClube += 3;
      golsJ += 3;
      eventos.push({ tipo: "hat-trick", jogo: numeroJogo });
    }
    if (
      Math.random() <
      ({ ata: 0.008, me: 0.012, zag: 0.003, go: 0.001 }[posicao] || 0) *
        fatorAssistencia
    ) {
      assistenciasClube += 2;
      assJ += 2;
      eventos.push({ tipo: "assistencia", jogo: numeroJogo });
    }
    let cleanSheetNesteJogo = false;
    if (posicao === "go") {
      const baseCleanSheet = Number.isFinite(
        Number(cfgAtributos.cleanSheetBase),
      )
        ? Number(cfgAtributos.cleanSheetBase)
        : 0.3;
      const chanceCleanSheet = Math.max(
        0.08,
        Math.min(
          0.6,
          baseCleanSheet +
            (refAtributo - referenciaAtributos) *
              (Number(cfgAtributos.cleanSheetReflexos) || 0.003) +
            (defAtributo - referenciaAtributos) *
              (Number(cfgAtributos.cleanSheetDefesa) || 0.0015),
        ),
      );
      cleanSheetNesteJogo = Math.random() < chanceCleanSheet;
      if (cleanSheetNesteJogo) cleanSheets++;
      if (Math.random() < 0.012 * (0.5 + 0.5 * fatorReflexos)) {
        eventos.push({ tipo: "defesa-ultimo-lance", jogo: numeroJogo });
      }
      const basePenaltiDefendido = Number.isFinite(
        Number(cfgAtributos.penaltiDefendidoBase),
      )
        ? Number(cfgAtributos.penaltiDefendidoBase)
        : 0.012;
      if (Math.random() < basePenaltiDefendido * (0.4 + 0.6 * fatorReflexos)) {
        penaltisDefendidos++;
        eventos.push({ tipo: "penalti-defendido", jogo: numeroJogo });
      }
      const basePenaltiCometido = Number.isFinite(
        Number(cfgAtributos.penaltiCometidoBase),
      )
        ? Number(cfgAtributos.penaltiCometidoBase)
        : 0.003;
      if (
        Math.random() <
        basePenaltiCometido *
          Math.max(0.5, Math.min(1.5, 1.2 - 0.2 * razaoAtributo(defAtributo)))
      ) {
        penaltisCometidos++;
        eventos.push({ tipo: "penalti-causado", jogo: numeroJogo });
      }
    }
    let interceptacaoDecisivaNesteJogo = false;
    if (
      posicao === "zag" &&
      ["ZCE", "ZCD"].includes(posicaoDetalhe) &&
      Math.random() <
        (Number(cfgAtributos.interceptacaoBase) || 0.04) * fatorInterceptacao
    ) {
      eventos.push({ tipo: "interceptacao-decisiva", jogo: numeroJogo });
      interceptacaoDecisivaNesteJogo = true;
    }

    // Estatísticas detalhadas, agora também no motor rápido.
    const driblesNesteJogo = amostrarPoisson(
      Math.max(
        0,
        Math.pow(dri / 100, 2) * 1.6 + (velocidadeAtributo / 100) * 0.4,
      ),
    );
    const desarmesNesteJogo = amostrarPoisson(
      Math.max(
        0,
        Math.pow(defAtributo / 100, 2) *
          (posicao === "zag" || posicao === "me" ? 2.2 : 0.5) +
          (posicao === "zag" || posicao === "me" ? fisAtributo / 250 : 0),
      ),
    );
    const defesasNesteJogo =
      posicao === "go"
        ? amostrarPoisson(
            Math.max(0, (refAtributo / 100) * 2 + (defAtributo / 100) * 0.8),
          )
        : 0;
    const jogadasNesteJogo =
      posicao === "me" || posicao === "ata"
        ? amostrarPoisson(
            Math.max(0, Math.pow(pas / 100, 2.5) * 2 + (dri / 100) * 0.5),
          )
        : 0;
    driblesCompletos += driblesNesteJogo;
    desarmes += desarmesNesteJogo;
    defesas += defesasNesteJogo;
    jogadasCriadas += jogadasNesteJogo;

    // ====== CARTÕES (nova lógica) ======
    let expulsoNesteJogo = false;

    // 1) Amarelo (e eventual 2º amarelo no MESMO jogo → vermelho)
    if (Math.random() < chanceCartaoAmarelo) {
      cartaoAmarelo++;
      amarelosDesdeUltimaSuspensao++;
      eventos.push({ tipo: "cartao-amarelo", jogo: numeroJogo });

      if (Math.random() < chanceDoisAmarelosMesmoJogo) {
        cartaoAmarelo++;
        amarelosDesdeUltimaSuspensao++;
        eventos.push({ tipo: "cartao-amarelo", jogo: numeroJogo });
        cartaoVermelho++;
        eventos.push({
          tipo: "cartao-vermelho",
          jogo: numeroJogo,
          jogosPerdidos: 1,
        });
        jogosAfastado = Math.max(jogosAfastado, 1);
        amarelosDesdeUltimaSuspensao = 0;
        expulsoNesteJogo = true;
      }
    }

    // 2) Vermelho direto
    if (!expulsoNesteJogo && Math.random() < chanceVermelhoBase) {
      cartaoVermelho++;
      const perdidos = 1 + Math.floor(Math.random() * 2);
      eventos.push({
        tipo: "cartao-vermelho",
        jogo: numeroJogo,
        jogosPerdidos: perdidos,
      });
      jogosAfastado = Math.max(jogosAfastado, perdidos);
      amarelosDesdeUltimaSuspensao = 0;
      expulsoNesteJogo = true;
    }

    // 3) Acúmulo de amarelos → 1 jogo de suspensão
    if (
      !expulsoNesteJogo &&
      amarelosDesdeUltimaSuspensao >= limiteAmarelosSuspensao
    ) {
      jogosAfastado = Math.max(jogosAfastado, 1);
      eventos.push({
        tipo: "suspensao-amarelos",
        jogo: numeroJogo,
        jogosPerdidos: 1,
      });
      amarelosDesdeUltimaSuspensao = 0;
    }

    let chanceMOTM = 0.015 + golsJ * 0.14 + assJ * 0.09;
    if (posicao === "go" && cleanSheetNesteJogo) chanceMOTM += 0.18;
    if (posicao === "zag" && interceptacaoDecisivaNesteJogo) chanceMOTM += 0.12;
    chanceMOTM += Math.min(
      0.05,
      desarmesNesteJogo * 0.004 +
        defesasNesteJogo * 0.003 +
        jogadasNesteJogo * 0.004 +
        driblesNesteJogo * 0.002,
    );
    if (Math.random() < Math.min(chanceMOTM, 0.6)) motm++;
    const lesao = Math.random();
    if (lesao < cCar) {
      eventos.push({ tipo: "lesao-carreira", jogo: numeroJogo, idade });
      lesaoCarreira = true;
      break;
    }
    if (lesao < cGr) {
      const perdidos = maxJogosClube - i,
        prox = Math.floor(Math.random() * 25);
      eventos.push({
        tipo: "lesao-grave",
        jogo: numeroJogo,
        jogosPerdidos: perdidos,
        jogosForaProximaTemporada: prox,
      });
      lesaoGrave = true;
      jogosForaProximaTemporada = prox;
      break;
    }
    if (lesao < cMo)
      jogosAfastado = Math.max(
        jogosAfastado,
        8 + Math.floor(Math.random() * 13),
      );
    else if (lesao < cLe)
      jogosAfastado = Math.max(
        jogosAfastado,
        1 + Math.floor(Math.random() * 6),
      );
  }
  finalizarPartidas?.();
  // Seleção: convocação depende de overall, idade, força nacional e histórico; não substitui jogos do clube.
  const finalizarSelecoes = window.FootMainPerformance?.start(
    "competicoes_selecoes_e_internacionais",
  );
  const selecao = obterSelecao(nacionalidade),
    potencia = Number(cfg.selecao?.potencias?.[nacionalidade]) || 50;
  const clubeAtual = obterClube(clubeId);
  const clubeProfissional = !!clubeAtual && clubeAtual.tipo !== "base";
  const jogaEuropa =
    !!clubeAtual?.pais &&
    [
      "Inglaterra",
      "Espanha",
      "Alemanha",
      "Itália",
      "França",
      "Portugal",
      "Holanda",
    ].some((p) => String(clubeAtual.pais).includes(p));
  let chanceConvocacao = Math.max(0, Math.min(0.95, (overall - 65) / 35));
  chanceConvocacao +=
    Math.max(0, potencia - 50) / 250 +
    (jogaEuropa ? 0.06 : 0) +
    Math.min(0.18, convocacoesAnteriores * 0.035);
  if (idade < 18) chanceConvocacao *= 0.25;
  else if (idade > 35) chanceConvocacao *= 0.7;
  chanceConvocacao = Math.max(0, Math.min(0.95, chanceConvocacao));

  let convocado =
    clubeProfissional &&
    !aposentadoSelecao &&
    !!selecao &&
    Math.random() < chanceConvocacao &&
    !lesaoCarreira;
  if (
    !convocado &&
    clubeProfissional &&
    !aposentadoSelecao &&
    !!selecao &&
    !lesaoCarreira &&
    idade <= 30 &&
    overall >= 72 &&
    Math.random() < 0.025
  ) {
    convocado = true;
    eventos.push({ tipo: "convocacao-surpresa", jogo: 0 });
  }
  // A aposentadoria da seleção persiste no histórico, não apenas na temporada atual.
  let jogosSelecao = 0,
    golsSelecao = 0,
    assistenciasSelecao = 0;
  const jogosSelecaoPorCompeticao = {},
    golsSelecaoPorCompeticao = {};
  let classificadoCopa = false,
    posicaoEliminatorias = null;
  const anoTemporada = Number(
    temporadasAnteriores.length
      ? temporadasAnteriores[temporadasAnteriores.length - 1].ano + 1
      : ANO_INICIAL,
  );
  const anoCopa =
    anoTemporada >= ANO_BASE_COPA_DO_MUNDO_SELECOES &&
    (anoTemporada - ANO_BASE_COPA_DO_MUNDO_SELECOES) %
      CICLO_COPA_DO_MUNDO_SELECOES ===
      0;
  const classificacaoCopa = obterClassificacaoCopaNaTemporada(
    nacionalidade,
    anoTemporada,
  );
  classificadoCopa = classificacaoCopa.classificado;
  posicaoEliminatorias = classificacaoCopa.posicao;
  const qualificacao = simularClassificacaoEliminatorias(
    nacionalidade,
    anoTemporada,
  );
  if (convocado) {
    const ano = anoTemporada;
    const anoCopaDoMundo = anoCopa && classificacaoCopa.classificado;
    const anoRegional =
      ano >= ANO_BASE_EVENTOS_SELECOES &&
      (ano - ANO_BASE_EVENTOS_SELECOES) % CICLO_COPA_DO_MUNDO_SELECOES === 0;
    const jogosEliminatorias = qualificacao.jogos;
    const jogosAmistosos = 2;
    const jogosTorneio = anoCopa
      ? 4 + Math.floor(Math.random() * 4)
      : anoRegional
        ? 3 + Math.floor(Math.random() * 3)
        : 0;
    const totalConvocacoes = jogosEliminatorias + jogosAmistosos + jogosTorneio;
    for (let i = 0; i < totalConvocacoes; i++) {
      if (Math.random() > Math.min(0.98, probParticipar + 0.08)) continue;
      jogosSelecao++;
      const competicao =
        i < jogosEliminatorias
          ? "Eliminatórias da Copa do Mundo"
          : i < jogosEliminatorias + jogosAmistosos
            ? "Amistoso"
            : anoCopa
              ? "Copa do Mundo"
              : "Continental";
      jogosSelecaoPorCompeticao[competicao] =
        (jogosSelecaoPorCompeticao[competicao] || 0) + 1;
      const g = amostrarPoisson(lambdaGol * 0.58),
        a = amostrarPoisson(lambdaAssist * 0.62);
      golsSelecao += g;
      assistenciasSelecao += a;
      golsSelecaoPorCompeticao[competicao] =
        (golsSelecaoPorCompeticao[competicao] || 0) + g;
    }
  }
  finalizarSelecoes?.();
  return {
    jogosClube,
    golsClube,
    assistenciasClube,
    jogosSelecao,
    golsSelecao,
    assistenciasSelecao,
    convocado,
    jogosSelecaoPorCompeticao,
    golsSelecaoPorCompeticao,
    classificadoCopa,
    posicaoEliminatorias,
    jogos: jogosClube + jogosSelecao,
    gols: golsClube + golsSelecao,
    assistencias: assistenciasClube + assistenciasSelecao,
    motm,
    cartaoAmarelo,
    cartaoVermelho,
    cleanSheets,
    penaltisDefendidos,
    penaltisCometidos,
    driblesCompletos,
    desarmes,
    defesas,
    jogadasCriadas,
    minutosJogados: Math.round(
      (jogosClube + jogosSelecao) * 90 * (0.5 + overall / 200),
    ),
    overall,
    eventos,
    lesaoGrave,
    lesaoCarreira,
    jogosForaProximaTemporada,
  };
}

function criarTemporada(
  nome,
  idade,
  ano,
  posicao,
  temporadasAnteriores = [],
  nacionalidade = "",
  clubeId = "",
) {
  const posicaoDetalhe = normalizarPosicaoDetalhada(posicao);
  const categoria = categoriaPosicao(posicao);
  const dados = posicoes[categoria];
  if (!dados) {
    throw new Error(`Posição inválida: ${posicao}`);
  }
  const carreiraAtual = obterCarreiraAtual();

  // NOVO: se a temporada anterior teve lesão grave, o jogador começa
  // a atual já afastado por N jogos.
  const ultima = temporadasAnteriores[temporadasAnteriores.length - 1];
  const jogosForaInicio = ultima?.jogosForaProximaTemporada || 0;

  const atributosAnteriores = temporadasAnteriores.length
    ? normalizarAtributos(
        temporadasAnteriores[temporadasAnteriores.length - 1].atributos,
        categoria,
        idade - 1,
      )
    : null;
  const atributos = medirEtapaFootMain("evolucao_atributos", () =>
    evoluirAtributos(
      temporadasAnteriores,
      categoria,
      idade,
      carreiraAtual.potencial,
    ),
  );
  const evolucaoIdade = atributosAnteriores
    ? diferencaAtributos(atributosAnteriores, atributos)
    : {};
  const familiaridadePosicao = obterFamiliaridadePosicao(
    carreiraAtual,
    posicaoDetalhe,
  );
  const overall = calcularOverallComFamiliaridade(
    categoria,
    atributos,
    familiaridadePosicao,
  );
  const sim = medirEtapaFootMain("simulacao_partidas_e_competicoes", () =>
    simularTemporadaPorJogo(
      categoria,
      atributos,
      idade,
      jogosForaInicio,
      posicaoDetalhe,
      nacionalidade,
      clubeId,
      temporadasAnteriores,
      familiaridadePosicao,
    ),
  );

  const trofeus = medirEtapaFootMain("premiacoes", () =>
    gerarTrofeusTemporada(
      dados.nome,
      sim.jogos,
      sim.gols,
      sim.assistencias,
      ano,
      idade,
      temporadasAnteriores,
      nacionalidade,
      clubeId,
      sim.eventos,
      overall,
      posicaoDetalhe,
      sim.convocado,
      atributos,
    ),
  );

  const clube = obterClube(clubeId);
  const base = clube?.tipo === "base";
  const campeaoCopinha = base && trofeus.trofeusColetivos.includes("Copinha");

  return {
    nome,
    idade,
    posicao: POSICOES_CAMPO[posicaoDetalhe]?.nome || dados.nome,
    posicaoKey: categoria,
    posicaoDetalhe,
    posicaoInicial:
      normalizarPosicaoDetalhada(carreiraAtual.posicaoInicial) ||
      posicaoDetalhe,
    familiaridadePosicao,
    nacionalidade,
    clube: clube ? clube.id : "",
    ano,
    jogos: sim.jogos,
    gols: sim.gols,
    assistencias: sim.assistencias,
    jogosClube: sim.jogosClube,
    golsClube: sim.golsClube,
    assistenciasClube: sim.assistenciasClube,
    jogosSelecao: sim.jogosSelecao,
    golsSelecao: sim.golsSelecao,
    assistenciasSelecao: sim.assistenciasSelecao,
    convocado: sim.convocado,
    competicoesQualificadas: sim.convocado
      ? obterCompeticoesSelecao(nacionalidade, ano, temporadasAnteriores)
      : [],
    classificadoCopa: !!sim.classificadoCopa,
    posicaoEliminatorias: sim.posicaoEliminatorias || null,
    jogosSelecaoPorCompeticao: sim.jogosSelecaoPorCompeticao,
    golsSelecaoPorCompeticao: sim.golsSelecaoPorCompeticao,
    motm: sim.motm,
    cartaoAmarelo: sim.cartaoAmarelo,
    cartaoVermelho: sim.cartaoVermelho,
    cleanSheets: sim.cleanSheets,
    penaltisDefendidos: sim.penaltisDefendidos,
    penaltisCometidos: sim.penaltisCometidos,
    driblesCompletos: sim.driblesCompletos,
    desarmes: sim.desarmes,
    defesas: sim.defesas,
    jogadasCriadas: sim.jogadasCriadas,
    minutosJogados: sim.minutosJogados,
    eventos: sim.eventos,
    overall: overall,
    potencial: carreiraAtual.potencial,
    atributos: atributos,
    familiaridadePosicao,
    evolucaoAtributos: Object.keys(evolucaoIdade).length
      ? { idade: evolucaoIdade }
      : {},
    trofeusColetivos: trofeus.trofeusColetivos,
    trofeusIndividuais: trofeus.trofeusIndividuais,
    base,
    campeaoCopinha,
    lesaoGrave: sim.lesaoGrave || false, // NOVO
    lesaoCarreira: sim.lesaoCarreira || false, // NOVO
    jogosForaProximaTemporada: sim.jogosForaProximaTemporada || 0, // NOVO
    data: new Date().toLocaleString("pt-BR"),
    carreiraId: carreiraAtual.id || gerarIdRanking(),
  };
}

async function perguntarPromocaoDaBase(temporada, clubeBase) {
  await aguardarCarregamentosFootMain();
  const overlay = document.getElementById("modal-confirmacao");
  const tituloEl = document.getElementById("modal-titulo");
  const mensagemEl = document.getElementById("modal-mensagem");
  const btnRecusar = document.getElementById("modal-cancelar");
  const btnAceitar = document.getElementById("modal-confirmar");
  const opcoesEl = document.getElementById("modal-opcoes-clube");
  const filtroLigaContainer = document.getElementById("filtro-liga-clube-alvo");
  const icone = overlay?.querySelector(".modal-icone");

  if (!overlay || !tituloEl || !mensagemEl || !btnRecusar || !btnAceitar) {
    return Promise.resolve(
      window.confirm(
        "Você se destacou na base. Deseja aceitar a promoção ao time profissional?",
      ),
    );
  }

  return new Promise((resolve) => {
    const elementoComFoco = document.activeElement;
    const tituloAnterior = tituloEl.textContent;
    const mensagemAnterior = mensagemEl.textContent;
    const recusarAnterior = btnRecusar.textContent;
    const aceitarAnterior = btnAceitar.textContent;
    const classeAceitarAnterior = btnAceitar.className;
    const iconeAnterior = icone?.textContent;
    const opcoesOcultasAnterior = opcoesEl?.hidden;
    const filtroOcultoAnterior = filtroLigaContainer?.hidden;
    const nomeClube = obterClube(clubeBase?.clubePrincipal)?.nome;

    tituloEl.textContent = "Convite para o time profissional";
    mensagemEl.textContent = `${temporada.nome} se destacou por ${clubeBase?.nome || "sua base"} nesta temporada (${temporada.golsClube ?? temporada.gols} gols, ${temporada.assistenciasClube ?? temporada.assistencias} assistências e overall ${temporada.overall}).${nomeClube ? ` Deseja aceitar a promoção para o ${nomeClube}?` : " Deseja aceitar a promoção ao time profissional?"}`;
    btnRecusar.textContent = "Continuar na base";
    btnAceitar.textContent = "Aceitar promoção";
    btnAceitar.className = "modal-btn modal-btn--confirmar modal-btn--promocao";
    if (icone) icone.textContent = "⚽";
    if (opcoesEl) opcoesEl.hidden = true;
    if (filtroLigaContainer) filtroLigaContainer.hidden = true;

    const fechar = (aceitou) => {
      overlay.hidden = true;
      btnRecusar.removeEventListener("click", aoRecusar);
      btnAceitar.removeEventListener("click", aoAceitar);
      overlay.removeEventListener("click", aoClicarFora);
      document.removeEventListener("keydown", aoTeclar);
      tituloEl.textContent = tituloAnterior;
      mensagemEl.textContent = mensagemAnterior;
      btnRecusar.textContent = recusarAnterior;
      btnAceitar.textContent = aceitarAnterior;
      btnAceitar.className = classeAceitarAnterior;
      if (icone) icone.textContent = iconeAnterior;
      if (opcoesEl) opcoesEl.hidden = opcoesOcultasAnterior;
      if (filtroLigaContainer)
        filtroLigaContainer.hidden = filtroOcultoAnterior;
      if (elementoComFoco instanceof HTMLElement) elementoComFoco.focus();
      resolve(aceitou);
    };
    const aoRecusar = () => fechar(false);
    const aoAceitar = () => fechar(true);
    const aoClicarFora = (evento) => {
      if (evento.target === overlay) aoRecusar();
    };
    const aoTeclar = (evento) => {
      if (evento.key === "Escape") aoRecusar();
      else if (evento.key === "Enter" && evento.target !== btnRecusar)
        aoAceitar();
    };

    btnRecusar.addEventListener("click", aoRecusar);
    btnAceitar.addEventListener("click", aoAceitar);
    overlay.addEventListener("click", aoClicarFora);
    document.addEventListener("keydown", aoTeclar);
    overlay.hidden = false;
    btnAceitar.focus();
  });
}

async function perguntarDestinoOuAposentadoriaBase(temporada, clubeDestino) {
  await aguardarCarregamentosFootMain();
  const overlay = document.getElementById("modal-confirmacao");
  const tituloEl = document.getElementById("modal-titulo");
  const mensagemEl = document.getElementById("modal-mensagem");
  const btnAposentar = document.getElementById("modal-cancelar");
  const btnDestino = document.getElementById("modal-confirmar");
  const opcoesEl = document.getElementById("modal-opcoes-clube");
  const filtroLiga = document.getElementById("filtro-liga-clube-alvo");
  const icone = overlay?.querySelector(".modal-icone");

  if (!overlay || !tituloEl || !mensagemEl || !btnAposentar || !btnDestino) {
    return Promise.resolve(
      window.confirm(
        `A formação Sub-20 terminou. Ir para ${clubeDestino?.nome || "um clube mais fraco"}? (Cancelar = aposentar)`,
      )
        ? "destino"
        : "aposentar",
    );
  }

  return new Promise((resolve) => {
    const estadoAnterior = {
      titulo: tituloEl.textContent,
      mensagem: mensagemEl.textContent,
      aposentar: btnAposentar.textContent,
      destino: btnDestino.textContent,
      classeDestino: btnDestino.className,
      icone: icone?.textContent,
      opcoesOcultas: opcoesEl?.hidden,
      filtroOculto: filtroLiga?.hidden,
    };
    const fechar = (decisao) => {
      overlay.hidden = true;
      btnAposentar.removeEventListener("click", aoAposentar);
      btnDestino.removeEventListener("click", aoDestino);
      document.removeEventListener("keydown", aoTeclar);
      tituloEl.textContent = estadoAnterior.titulo;
      mensagemEl.textContent = estadoAnterior.mensagem;
      btnAposentar.textContent = estadoAnterior.aposentar;
      btnDestino.textContent = estadoAnterior.destino;
      btnDestino.className = estadoAnterior.classeDestino;
      if (icone) icone.textContent = estadoAnterior.icone;
      if (opcoesEl) opcoesEl.hidden = estadoAnterior.opcoesOcultas;
      if (filtroLiga) filtroLiga.hidden = estadoAnterior.filtroOculto;
      resolve(decisao);
    };
    const aoAposentar = () => fechar("aposentar");
    const aoDestino = () => fechar("destino");
    const aoTeclar = (evento) => {
      if (evento.key === "Enter") aoDestino();
    };

    tituloEl.textContent = "Fim da formação Sub-20";
    mensagemEl.textContent = `${temporada.nome} chegou aos ${temporada.idade} anos sem promoção. Você pode iniciar no ${clubeDestino?.nome || "um dos clubes mais fracos da liga"} na próxima temporada ou encerrar a carreira agora.`;
    btnAposentar.textContent = "Aposentar carreira";
    btnDestino.textContent = `Ir para ${clubeDestino?.nome || "outro clube"}`;
    btnDestino.className = "modal-btn modal-btn--confirmar modal-btn--promocao";
    if (icone) icone.textContent = "⚽";
    if (opcoesEl) opcoesEl.hidden = true;
    if (filtroLiga) filtroLiga.hidden = true;
    btnAposentar.addEventListener("click", aoAposentar);
    btnDestino.addEventListener("click", aoDestino);
    document.addEventListener("keydown", aoTeclar);
    overlay.hidden = false;
    btnDestino.focus();
  });
}

async function perguntarMudancaPosicao(
  nomeJogador,
  posicaoAtual,
  posicaoNova,
  ano,
) {
  await aguardarCarregamentosFootMain();
  const overlay = document.getElementById("modal-confirmacao");
  const tituloEl = document.getElementById("modal-titulo");
  const mensagemEl = document.getElementById("modal-mensagem");
  const btnManter = document.getElementById("modal-cancelar");
  const btnMudar = document.getElementById("modal-confirmar");
  const opcoesEl = document.getElementById("modal-opcoes-clube");
  const filtroLiga = document.getElementById("filtro-liga-clube-alvo");
  const icone = overlay?.querySelector(".modal-icone");
  const nomeAtual = obterNomePosicao(posicaoAtual);
  const nomeNova = obterNomePosicao(posicaoNova);

  if (!overlay || !tituloEl || !mensagemEl || !btnManter || !btnMudar) {
    return Promise.resolve(
      window.confirm(
        `${nomeJogador} passou a atuar como ${nomeNova} em ${ano} (antes: ${nomeAtual}). Aceitar a mudança de posição?`,
      ),
    );
  }

  return new Promise((resolve) => {
    const estadoAnterior = {
      titulo: tituloEl.textContent,
      mensagem: mensagemEl.textContent,
      manter: btnManter.textContent,
      mudar: btnMudar.textContent,
      classeMudar: btnMudar.className,
      icone: icone?.textContent,
      opcoesOcultas: opcoesEl?.hidden,
      filtroOculto: filtroLiga?.hidden,
    };
    const fechar = (aceitou) => {
      overlay.hidden = true;
      btnManter.removeEventListener("click", aoManter);
      btnMudar.removeEventListener("click", aoMudar);
      overlay.removeEventListener("click", aoClicarFora);
      document.removeEventListener("keydown", aoTeclar);
      tituloEl.textContent = estadoAnterior.titulo;
      mensagemEl.textContent = estadoAnterior.mensagem;
      btnManter.textContent = estadoAnterior.manter;
      btnMudar.textContent = estadoAnterior.mudar;
      btnMudar.className = estadoAnterior.classeMudar;
      if (icone) icone.textContent = estadoAnterior.icone;
      if (opcoesEl) opcoesEl.hidden = estadoAnterior.opcoesOcultas;
      if (filtroLiga) filtroLiga.hidden = estadoAnterior.filtroOculto;
      resolve(aceitou);
    };
    const aoManter = () => fechar(false);
    const aoMudar = () => fechar(true);
    const aoClicarFora = (evento) => {
      if (evento.target === overlay) fechar(false);
    };
    const aoTeclar = (evento) => {
      if (evento.key === "Escape") fechar(false);
      else if (evento.key === "Enter") fechar(true);
    };

    tituloEl.textContent = "Mudança de posição";
    mensagemEl.textContent = `Em ${ano}, ${nomeJogador} passou a atuar como ${nomeNova} (antes: ${nomeAtual}). Deseja aceitar a mudança? Se recusar, ele permanece como ${nomeAtual}.`;
    btnManter.textContent = `Manter ${nomeAtual}`;
    btnMudar.textContent = `Mudar para ${nomeNova}`;
    btnMudar.className = "modal-btn modal-btn--confirmar modal-btn--promocao";
    if (icone) icone.textContent = "⚽";
    if (opcoesEl) opcoesEl.hidden = true;
    if (filtroLiga) filtroLiga.hidden = true;
    btnManter.addEventListener("click", aoManter);
    btnMudar.addEventListener("click", aoMudar);
    overlay.addEventListener("click", aoClicarFora);
    document.addEventListener("keydown", aoTeclar);
    overlay.hidden = false;
    btnMudar.focus();
  });
}

async function exibirEscolhaClube(
  opcoes,
  titulo,
  mensagem,
  clubeSelecionado = "",
  exibirFiltroLiga = false,
) {
  await aguardarCarregamentosFootMain();
  const overlay = document.getElementById("modal-confirmacao");
  const tituloEl = document.getElementById("modal-titulo");
  const mensagemEl = document.getElementById("modal-mensagem");
  const opcoesEl = document.getElementById("modal-opcoes-clube");
  const btnCancelar = document.getElementById("modal-cancelar");
  const btnConfirmar = document.getElementById("modal-confirmar");
  const filtroLigaContainer = document.getElementById("filtro-liga-clube-alvo");
  const filtroLiga = document.getElementById("selecionar-liga-clube-alvo");
  const icone = overlay?.querySelector(".modal-icone");

  if (
    !overlay ||
    !tituloEl ||
    !mensagemEl ||
    !opcoesEl ||
    !btnCancelar ||
    !btnConfirmar
  ) {
    throw new Error("O diálogo para escolha de clube não está disponível.");
  }

  return new Promise((resolve) => {
    // Empilhar estado atual do modal antes de abrir
    stackModais.push({
      tituloEl: tituloEl.cloneNode(true),
      mensagemEl: mensagemEl.cloneNode(true),
      btnCancelar: btnCancelar.cloneNode(true),
      btnConfirmar: btnConfirmar.cloneNode(true),
      classeConfirmarAnterior: btnConfirmar.className,
      iconeAnterior: icone?.textContent,
    });

    const tituloAnterior = tituloEl.textContent;
    const mensagemAnterior = mensagemEl.textContent;
    const cancelarAnterior = btnCancelar.textContent;
    const confirmarAnterior = btnConfirmar.textContent;
    const classeConfirmarAnterior = btnConfirmar.className;
    const iconeAnterior = icone?.textContent;
    const clubeInicial = opcoes.some((clube) => clube.id === clubeSelecionado)
      ? clubeSelecionado
      : opcoes[0]?.id;

    const clubeAlvo = exibirFiltroLiga;
    let clubeSelecionadoAtual = clubeInicial;
    if (filtroLigaContainer && filtroLiga) {
      filtroLigaContainer.hidden = !clubeAlvo;
      filtroLiga.value = "";
    }
    if (clubeAlvo && filtroLiga) {
      const ligas = [
        ...new Set(opcoes.map((clube) => clube.liga).filter(Boolean)),
      ];
      filtroLiga.innerHTML =
        '<option value="">Todas as ligas</option>' +
        ligas
          .map(
            (liga) =>
              `<option value="${escaparHTML(liga)}">${escaparHTML(liga)}</option>`,
          )
          .join("");
    }

    const renderOpcoes = () => {
      const clubesFiltrados =
        clubeAlvo && filtroLiga?.value
          ? opcoes.filter((clube) => clube.liga === filtroLiga.value)
          : opcoes;

      if (
        !clubesFiltrados.some((clube) => clube.id === clubeSelecionadoAtual)
      ) {
        clubeSelecionadoAtual = clubesFiltrados[0]?.id || "";
      }

      opcoesEl.innerHTML = clubesFiltrados
        .map((clube) => {
          const detalhePartes = [];
          if (clube.liga) detalhePartes.push(clube.liga);
          if (clube.detalheContrato) detalhePartes.push(clube.detalheContrato);
          const detalheTexto = detalhePartes.map(escaparHTML).join(" · ");

          let salarioHtml = "";
          if (Number(clube.salarioProposto) > 0) {
            let comparativo = "";
            if (Number(clube.salarioAnterior) > 0) {
              const variacao =
                ((clube.salarioProposto - clube.salarioAnterior) /
                  clube.salarioAnterior) *
                100;
              const classe =
                variacao > 0
                  ? "salario-aumento"
                  : variacao < 0
                    ? "salario-reducao"
                    : "";
              const sinal = variacao > 0 ? "+" : "";
              comparativo = `<small class="${classe}">${sinal}${variacao.toFixed(1)}% vs atual (${formatarValorEuro(clube.salarioAnterior)})</small>`;
            }
            salarioHtml = `<div class="opcao-clube-salario">
                      <small>💰 ${formatarValorEuro(clube.salarioProposto)}/ano</small>
                      ${comparativo}
                  </div>`;
          }

          return `
                  <label class="opcao-clube${clube.desabilitado ? " opcao-clube--desabilitada" : ""}">
                      <input type="radio" name="escolha-clube" value="${escaparHTML(clube.id)}" ${clube.id === clubeSelecionadoAtual ? "checked" : ""} ${clube.desabilitado ? "disabled" : ""}>
                      ${htmlEscudoClube(clube, "medio")}
                      <span>
                          <strong>${escaparHTML(clube.nome)}</strong>
                          ${detalheTexto ? `<small>${detalheTexto}</small>` : ""}
                          ${salarioHtml}
                      </span>
                  </label>
              `;
        })
        .join("");
    };
    const aoAlterarLiga = () => {
      clubeSelecionadoAtual =
        opcoesEl.querySelector('input[name="escolha-clube"]:checked')?.value ||
        clubeSelecionadoAtual;
      renderOpcoes();
    };
    const aoSelecionarClube = (evento) => {
      if (evento.target.matches('input[name="escolha-clube"]')) {
        clubeSelecionadoAtual = evento.target.value;
      }
    };
    renderOpcoes();
    filtroLiga?.addEventListener("change", aoAlterarLiga);
    opcoesEl.addEventListener("change", aoSelecionarClube);
    tituloEl.textContent = titulo;
    mensagemEl.textContent = mensagem;
    btnCancelar.textContent = "Cancelar";
    btnConfirmar.textContent = "Confirmar clube";
    btnConfirmar.className = "modal-btn modal-btn--confirmar modal-btn--clube";
    if (icone) icone.textContent = "⚽";
    opcoesEl.hidden = false;

    const fechar = (clubeId) => {
      // Desempilhar e restaurar modal anterior
      const modalAnterior = stackModais.pop();
      overlay.hidden = true;
      document.removeEventListener("keydown", aoTeclar);
      btnCancelar.removeEventListener("click", aoCancelar);
      btnConfirmar.removeEventListener("click", aoConfirmar);
      overlay.removeEventListener("click", aoClicarFora);
      filtroLiga?.removeEventListener("change", aoAlterarLiga);
      opcoesEl.removeEventListener("change", aoSelecionarClube);
      if (modalAnterior) {
        tituloEl.textContent = modalAnterior.tituloEl.textContent;
        mensagemEl.textContent = modalAnterior.mensagemEl.textContent;
        btnCancelar.textContent = modalAnterior.btnCancelar.textContent;
        btnConfirmar.textContent = modalAnterior.btnConfirmar.textContent;
        btnConfirmar.className = modalAnterior.classeConfirmarAnterior;
        if (modalAnterior.iconeAnterior) icone.textContent = modalAnterior.iconeAnterior;
      } else {
        tituloEl.textContent = '';
        mensagemEl.textContent = '';
        btnCancelar.textContent = 'Cancelar';
        btnConfirmar.textContent = 'Confirmar clube';
        btnConfirmar.className = 'modal-btn modal-btn--confirmar modal-btn--clube';
        if (icone) icone.textContent = '';
      }
      opcoesEl.hidden = true;
      if (filtroLigaContainer) filtroLigaContainer.hidden = true;
      opcoesEl.replaceChildren();
      resolve(clubeId);
    };

    const aoCancelar = () => fechar(null);
    const aoConfirmar = () => {
      const selecionado = opcoesEl.querySelector(
        'input[name="escolha-clube"]:checked',
      );
      fechar(selecionado?.value || null);
    };
    const aoClicarFora = (evento) => {
      if (evento.target === overlay) fechar(null);
    };
    const aoTeclar = (evento) => {
      if (evento.key === "Escape") fechar(null);
      else if (evento.key === "Enter" && evento.target !== filtroLiga)
        aoConfirmar();
    };

    btnCancelar.addEventListener("click", aoCancelar);
    btnConfirmar.addEventListener("click", aoConfirmar);
    overlay.addEventListener("click", aoClicarFora);
    document.addEventListener("keydown", aoTeclar);
    overlay.hidden = false;
    opcoesEl.querySelector('input[name="escolha-clube"]:checked')?.focus();
  });
}

function obterLimiteDuracaoContrato(idade, idadeLimite) {
  return Math.max(
    1,
    Math.min(10, Math.floor(idadeLimite) - Math.floor(idade) + 1),
  );
}

function obterDuracaoContrato(idade, idadeLimite) {
  const anosDisponiveis = obterLimiteDuracaoContrato(idade, idadeLimite);
  return Math.floor(Math.random() * anosDisponiveis) + 1;
}

// Primeiro contrato profissional (saída da base): no máximo 4 anos.
function sortearDuracaoPrimeiroContrato(idade, idadeLimite) {
  const anosDisponiveis = Math.max(
    1,
    Math.min(4, obterLimiteDuracaoContrato(idade, idadeLimite)),
  );
  return Math.floor(Math.random() * anosDisponiveis) + 1;
}

function descreverDuracaoContrato(anos) {
  return `Contrato por ${anos} ${anos === 1 ? "ano" : "anos"}`;
}

function criarOfertaContrato(
  clube,
  idade,
  idadeLimite,
  temporadaAnterior = null,
  historico = [],
  estiloEmpresario = "",
) {
  const limiteDuracao = obterLimiteDuracaoContrato(idade, idadeLimite);
  let anosContrato = obterDuracaoContrato(idade, idadeLimite);
  if (estiloEmpresario === "ambicioso") {
    anosContrato = Math.min(anosContrato, 2, limiteDuracao);
  } else if (estiloEmpresario === "estavel") {
    anosContrato = Math.max(anosContrato, Math.min(4, limiteDuracao));
  }
  const overall = Number(temporadaAnterior?.overall) || 50;
  const reputacao = temporadaAnterior
    ? calcularReputacao(
        temporadaAnterior.reputacaoConsolidada
          ? {
              reputacaoGeral: Number(temporadaAnterior.reputacao) || 0,
              clube: clube.id,
            }
          : { clube: clube.id },
        historico,
      )
    : 0;
  const valorMercado = calcularValorMercado(
    overall,
    idade,
    reputacao,
    anosContrato,
  );
  const salarioCalculado = calcularSalario(valorMercado, reputacao, clube.id);
  const salarioProposto = Math.max(50000, salarioCalculado);
  const salarioAnterior = Number(temporadaAnterior?.salario) || 0;

  return {
    ...clube,
    anosContrato,
    valorMercado,
    salarioProposto,
    salarioAnterior,
    detalheContrato: `Contrato por ${anosContrato} ${anosContrato === 1 ? "ano" : "anos"}`,
  };
}

function obterCompeticoesContrato(clube, carreiraAtual) {
  const copasPorLiga = {
    "Premier League": ["Carabao Cup"],
    "La Liga": ["Copa del Rey"],
    "Serie A": ["Coppa Italia"],
    Bundesliga: ["DFB-Pokal"],
    "Ligue 1": ["Coupe de France"],
    "Primeira Liga": ["Taça de Portugal"],
    Eredivisie: ["KNVB Beker"],
    "Brasileirão": ["Copa do Brasil"],
    "Série A Br": ["Copa do Brasil"],
    "Argentine Primera División": ["Copa Argentina"],
    "Serie A Argentina": ["Copa Argentina"],
    "Colombian Primera A": ["Copa Colombia"],
    "Liga BetPlay": ["Copa Colombia"],
    "Chilean Primera División": ["Copa Chile"],
    "Uruguayan Primera División": ["Copa Uruguay"],
    "Ecuadorian Serie A": ["Copa Ecuador"],
    "Paraguayan Primera División": ["Copa Paraguay"],
    MLS: ["US Open Cup"],
    "Liga MX": ["Copa MX"],
    "Saudi Pro League": ["King's Cup"],
    "J1 League": ["Emperor's Cup"],
    "K League 1": ["Korean FA Cup"],
    "Chinese Super League": ["Chinese FA Cup"],
    "Egyptian Premier League": ["Egypt Cup"],
    "South African Premier Division": ["Nedbank Cup"],
    "Moroccan Botola": ["Coupe du Trône"],
    "Australian A-League": ["Australia Cup"],
  };
  const competicoes = [clube?.liga, ...(copasPorLiga[clube?.liga] || [])];
  if (clube?.id === carreiraAtual?.clube) {
    competicoes.push(...(carreiraAtual.competicoesQualificadas || []));
  }
  return [...new Set(competicoes.filter((nome) => typeof nome === "string" && nome))];
}

function obterMetasPadraoContrato(carreiraAtual) {
  const categoria = categoriaPosicao(carreiraAtual?.posicaoDetalhe || carreiraAtual?.posicao);
  return {
    ata: { gols: 20, assistencias: 5 },
    me: { gols: 8, assistencias: 10 },
    zag: { gols: 3, assistencias: 2 },
    go: { gols: 0, assistencias: 1 },
  }[categoria] || { gols: 10, assistencias: 5 };
}

function criarObjetivosFixosContrato(clube, carreiraAtual) {
  const metas = obterMetasPadraoContrato(carreiraAtual);
  return {
    competicoes: obterCompeticoesContrato(clube, carreiraAtual).slice(0, 2),
    gols: metas.gols,
    assistencias: metas.assistencias,
  };
}

function obterNumeroCamisaPadrao(posicao, numerosOcupados = []) {
  const bruto = String(posicao || "").toUpperCase().trim();
  const pos = typeof chavePosicaoCampo === "function"
    ? chavePosicaoCampo(posicao)
    : bruto;
  let faixa;
  if (["GOL", "G", "GOLEIRO"].includes(pos) || ["GOL", "G", "GOLEIRO"].includes(bruto)) faixa = [1];
  else if (["ZCE", "ZCD", "ZAG", "ZC", "LE", "LD", "DEF", "DEFENSOR"].includes(pos) || ["ZCE", "ZCD", "ZAG", "ZC", "LE", "LD", "DEF", "DEFENSOR"].includes(bruto)) faixa = [2, 3, 4, 13, 14];
  else if (["ME", "MC", "MD", "MEI", "MEIA", "VOL", "MO"].includes(pos) || ["ME", "MC", "MD", "MEI", "MEIA", "VOL", "MO"].includes(bruto)) faixa = [5, 6, 7, 8, 18, 20];
  else faixa = [9, 10, 11, 17, 19];

  const ocupados = new Set(
    (Array.isArray(numerosOcupados) ? numerosOcupados : []).map(Number),
  );
  const disponiveis = faixa.filter((n) => !ocupados.has(n));
  if (disponiveis.length > 0) return disponiveis[0];
  for (let n = 1; n <= 99; n++) {
    if (!ocupados.has(n)) return n;
  }
  return faixa[Math.floor(Math.random() * faixa.length)];
}

function chipCamisa(numero) {
  return `<span class="modal-numero-camisa">${numero}</span>`;
}

function normalizarCamisaContrato(camisaPedida) {
  const camisa = Math.floor(Number(camisaPedida) || 0);
  return camisa >= 1 && camisa <= 99 ? camisa : 0;
}

function calcularChancePedidoCamisa(fama, confianca, valor, dono) {
  const f = Math.max(0, Math.min(100, Number(fama) || 0));
  const v = Math.max(0, Number(valor) || 0);
  const c = Number(confianca) || 0;
  const fatorFama = Math.min(0.35, f / 280);
  const fatorConfianca = c * 0.025;
  const fatorTransferencia = Math.min(0.25, v / 40000000);
  const fatorDono = dono?.real ? (Number(dono.pesoRanking) > 6 ? -0.2 : -0.1) : 0;
  return Math.max(0.05, Math.min(0.9, 0.1 + fatorFama + fatorConfianca + fatorTransferencia + fatorDono));
}

async function avaliarPedidoCamisaContrato(camisaPedida, clubeId, clube, contrato, carreiraAtual, confianca) {
  const camisa = normalizarCamisaContrato(camisaPedida);
  const ocupantes =
    typeof window.FootMainCamisa?.obterOcupantes === "function"
      ? window.FootMainCamisa.obterOcupantes(clubeId)
      : new Map();
  if (!camisa || !ocupantes.has(camisa)) return camisa;

  const dono = ocupantes.get(camisa);
  const fama = Math.max(0, Math.min(100, Number(carreiraAtual.reputacaoGeral) || 0));
  const valor = Math.max(0, Number(contrato.valorMercado) || Number(contrato.salarioProposto) || 0);
  const chance = calcularChancePedidoCamisa(fama, confianca, valor, dono);
  const nomeClube = clube?.nome || "O clube";

  if (Math.random() < chance) {
    const novoNumeroDono =
      typeof window.FootMainCamisa?.obterLivre === "function"
        ? window.FootMainCamisa.obterLivre(clubeId, dono.posicao)
        : obterNumeroCamisaPadrao(dono.posicao, [...ocupantes.keys()]);
    await mostrarAvisoCamisa(
      "Pedido aceito!",
      `${escaparHTML(nomeClube)} aceitou seu pedido: <strong>${escaparHTML(dono.nome)}</strong> cedeu a camisa ${chipCamisa(camisa)} para você e passou a usar a ${chipCamisa(novoNumeroDono)}.`,
      "✅",
    );
    return camisa;
  }

  const alternativa =
    typeof window.FootMainCamisa?.obterLivre === "function"
      ? window.FootMainCamisa.obterLivre(clubeId, carreiraAtual.posicao)
      : obterNumeroCamisaPadrao(carreiraAtual.posicao, [...ocupantes.keys()]);
  await mostrarAvisoCamisa(
    "Pedido negado",
    `<strong>${escaparHTML(nomeClube)}</strong> não cedeu a camisa ${chipCamisa(camisa)}: <strong>${escaparHTML(dono.nome)}</strong> já a usa e não aceitou sua requisição.<br><br>Fama ${fama}/100 · Confiança ${confianca}/10 · Transferência ${escaparHTML(formatarValorEuro(valor))}<br><br>Você ficará com a camisa ${chipCamisa(alternativa)}.`,
    "👕",
  );
  return alternativa;
}

async function avaliarPedidoCamisaElenco(camisaPedida, opcoes) {
  const camisa = normalizarCamisaContrato(camisaPedida);
  if (!camisa) return null;
  const ocupantes = opcoes?.ocupantes instanceof Map ? opcoes.ocupantes : new Map();
  const fama = Math.max(0, Math.min(100, Number(opcoes?.fama) || 0));
  const confianca = Number(opcoes?.confianca) || 0;
  const valor = Math.max(0, Number(opcoes?.valor) || 0);
  const nomeAlvo = opcoes?.nome || "O clube";
  const obterLivre = (posicao) =>
    typeof opcoes?.obterLivre === "function"
      ? opcoes.obterLivre(posicao)
      : obterNumeroCamisaPadrao(posicao, [...ocupantes.keys()]);

  if (!ocupantes.has(camisa)) return { aceito: true, camisa };

  const dono = ocupantes.get(camisa);
  const chance = calcularChancePedidoCamisa(fama, confianca, valor, dono);
  if (Math.random() < chance) {
    const novoNumeroDono = obterLivre(dono.posicao);
    await mostrarAvisoCamisa(
      "Pedido aceito!",
      `${escaparHTML(nomeAlvo)} aceitou seu pedido: <strong>${escaparHTML(dono.nome)}</strong> cedeu a camisa ${chipCamisa(camisa)} para você e passou a usar a ${chipCamisa(novoNumeroDono)}.`,
      "✅",
    );
    return { aceito: true, camisa, dono, novoNumeroDono };
  }

  const alternativa = obterLivre(opcoes?.posicaoUsuario);
  await mostrarAvisoCamisa(
    "Pedido negado",
    `<strong>${escaparHTML(nomeAlvo)}</strong> não cedeu a camisa ${chipCamisa(camisa)}: <strong>${escaparHTML(dono.nome)}</strong> já a usa e não aceitou sua requisição.<br><br>Fama ${fama}/100 · Confiança ${confianca}/10 · Transferência ${escaparHTML(formatarValorEuro(valor))}<br><br>Você ficará com a camisa ${chipCamisa(alternativa)}.`,
    "👕",
  );
  return { aceito: false, camisa: alternativa };
}

window.FootMainAvaliarPedidoCamisa = avaliarPedidoCamisaElenco;

async function negociarContrato(contrato, carreiraAtual, idade, idadeLimite) {
  await aguardarCarregamentosFootMain();
  const overlay = document.getElementById("modal-confirmacao");
  const caixa = overlay?.querySelector(".modal-caixa");
  const titulo = document.getElementById("modal-titulo");
  const mensagem = document.getElementById("modal-mensagem");
  const cancelar = document.getElementById("modal-cancelar");
  const confirmar = document.getElementById("modal-confirmar");
  const acoes = caixa?.querySelector(".modal-acoes");
  if (!overlay || !caixa || !titulo || !mensagem || !cancelar || !confirmar || !acoes)
    return null;

  const clube = obterClube(contrato.clube || contrato.id);
  const clubeIdNegociacao = clube?.id || contrato.clube || contrato.id || "";
  const camisaAtualUsuario = Math.floor(Number(carreiraAtual.camisa) || 0);
  const camisaInicialContrato =
    camisaAtualUsuario >= 1 && camisaAtualUsuario <= 99
      ? camisaAtualUsuario
      : obterNumeroCamisaPadrao(carreiraAtual.posicao);
  const salarioBase = Math.max(
    1,
    Number(carreiraAtual.salarioAtual) ||
      Number(contrato.salarioAnterior) ||
      Number(contrato.salarioProposto) ||
      1,
  );
  const confiancaInformada = Number(carreiraAtual.confiancaClube);
  const confianca = Math.max(
    0,
    Math.min(10, Number.isFinite(confiancaInformada) ? confiancaInformada : 5),
  );
  const tetoConfianca = confianca <= 2 ? 1.1 : confianca <= 5 ? 1.5 : 2;
  const salarioMaximo = Math.round(salarioBase * 2);
  const salarioAceito = Math.round(salarioBase * tetoConfianca);
  const chanceAceite = Math.max(0.15, Math.min(0.95, 0.15 + confianca * 0.08));
  const salarioInicial = Math.min(
    salarioAceito,
    Math.max(1, Math.round(salarioBase * (0.9 + Math.random() * 0.2))),
  );
  const anosMaximos = obterLimiteDuracaoContrato(idade, idadeLimite);
  const objetivosAtuais = normalizarObjetivosContrato(carreiraAtual.objetivosContrato);
  const possuiMetasAnteriores = Number(carreiraAtual.anoObjetivosAvaliados) > 0;
  const metasPadrao = obterMetasPadraoContrato(carreiraAtual);
  const competicoes = obterCompeticoesContrato(clube || contrato, carreiraAtual);
  const estadoAnterior = {
    titulo: titulo.textContent,
    mensagem: mensagem.textContent,
    cancelar: cancelar.textContent,
    confirmar: confirmar.textContent,
    classeCaixa: caixa.className,
    classeConfirmar: confirmar.className,
    icone: overlay.querySelector(".modal-icone")?.textContent,
  };
  const formulario = document.createElement("div");
  formulario.className = "contrato-negociacao";
  formulario.innerHTML = `
    <div class="contrato-negociacao__resumo">
      <span>Salário atual</span><strong>${formatarValorEuro(salarioBase)}/ano</strong>
      <span>Limite aceito</span><strong>${formatarValorEuro(salarioAceito)}/ano (+${Math.round((salarioAceito / salarioBase - 1) * 100)}%)</strong>
    </div>
    <label class="contrato-negociacao__campo" for="contrato-salario">
      <span>Salário proposto</span>
      <input id="contrato-salario" type="number" min="1" max="${salarioMaximo}" step="1000" value="${salarioInicial}">
    </label>
    <label class="contrato-negociacao__campo" for="contrato-anos">
      <span>Tempo de contrato</span>
      <select id="contrato-anos">${Array.from({ length: anosMaximos }, (_, i) => i + 1)
        .map((anos) => `<option value="${anos}" ${anos === Math.min(Number(contrato.anosContrato) || 3, anosMaximos) ? "selected" : ""}>${anos} ${anos === 1 ? "temporada" : "temporadas"}</option>`)
        .join("")}</select>
    </label>
    <label class="contrato-negociacao__campo" for="contrato-camisa">
      <span>Número da camisa</span>
      <input id="contrato-camisa" type="number" min="1" max="99" step="1" value="${camisaInicialContrato}">
    </label>
    <div class="contrato-negociacao__abas" role="tablist" aria-label="Objetivos do contrato">
      <button type="button" role="tab" aria-selected="true" data-aba-contrato="competicoes">Competições</button>
      <button type="button" role="tab" aria-selected="false" data-aba-contrato="desempenho">Metas individuais</button>
    </div>
    <div class="contrato-negociacao__painel" data-painel-contrato="competicoes">
      <fieldset><legend>Conquistar títulos em:</legend>
        ${competicoes.map((nome) => `<label><input type="checkbox" name="contrato-competicao" value="${escaparHTML(nome)}" ${objetivosAtuais.competicoes.includes(nome) ? "checked" : ""}><span>${escaparHTML(nome)}</span></label>`).join("") || "<small>Não há competições disponíveis para este clube.</small>"}
      </fieldset>
    </div>
    <div class="contrato-negociacao__painel" data-painel-contrato="desempenho" hidden>
      <label class="contrato-negociacao__campo" for="contrato-gols"><span>Gols na temporada</span><input id="contrato-gols" type="number" min="0" max="99" value="${possuiMetasAnteriores ? objetivosAtuais.gols : metasPadrao.gols}"></label>
      <label class="contrato-negociacao__campo" for="contrato-assistencias"><span>Assistências na temporada</span><input id="contrato-assistencias" type="number" min="0" max="99" value="${possuiMetasAnteriores ? objetivosAtuais.assistencias : metasPadrao.assistencias}"></label>
    </div>`;
  caixa.insertBefore(formulario, acoes);

  return new Promise((resolve) => {
    const fechar = (resultado) => {
      overlay.hidden = true;
      document.removeEventListener("keydown", aoTeclar);
      cancelar.removeEventListener("click", aoCancelar);
      confirmar.removeEventListener("click", aoConfirmar);
      overlay.removeEventListener("click", aoClicarFora);
      formulario.removeEventListener("click", aoMudarAba);
      formulario.remove();
      titulo.textContent = estadoAnterior.titulo;
      mensagem.textContent = estadoAnterior.mensagem;
      cancelar.textContent = estadoAnterior.cancelar;
      confirmar.textContent = estadoAnterior.confirmar;
      caixa.className = estadoAnterior.classeCaixa;
      confirmar.className = estadoAnterior.classeConfirmar;
      const icone = overlay.querySelector(".modal-icone");
      if (icone) icone.textContent = estadoAnterior.icone;
      resolve(resultado);
    };
    const aoCancelar = () => fechar(null);
    const aoConfirmar = async () => {
      const salario = Math.max(1, Math.floor(Number(formulario.querySelector("#contrato-salario").value) || 0));
      const camisaPedida = Math.floor(Number(formulario.querySelector("#contrato-camisa").value) || 0);
      const competicoesEscolhidas = [
        ...formulario.querySelectorAll('input[name="contrato-competicao"]:checked'),
      ].map((input) => input.value);
      if (!competicoesEscolhidas.length) {
        window.alert("Selecione ao menos uma competição para definir os objetivos do contrato.");
        return;
      }
      if (salario > salarioAceito || Math.random() > chanceAceite) {
        const aceitouOferta = window.confirm(
          `${clube?.nome || "O clube"} recusou sua proposta com a confiança atual (${confianca}/10). Deseja aceitar os termos originais do clube?`,
        );
        if (aceitouOferta) {
          fechar({
            ...contrato,
            clube: contrato.clube || contrato.id,
            salarioProposto: Math.min(
              salarioAceito,
              Number(contrato.salarioProposto) || salarioBase,
            ),
            camisa:
              (await avaliarPedidoCamisaContrato(
                camisaPedida || Number(contrato.camisa) || 0,
                clubeIdNegociacao,
                clube,
                contrato,
                carreiraAtual,
                confianca,
              )) || camisaPedida || 0,
            objetivosContrato: criarObjetivosFixosContrato(
              clube || contrato,
              carreiraAtual,
            ),
          });
        }
        return;
      }
      fechar({
        ...contrato,
        clube: contrato.clube || contrato.id,
        salarioProposto: salario,
        camisa: await avaliarPedidoCamisaContrato(
          camisaPedida,
          clubeIdNegociacao,
          clube,
          contrato,
          carreiraAtual,
          confianca,
        ),
        anosContrato: Math.max(1, Math.min(anosMaximos, Math.floor(Number(formulario.querySelector("#contrato-anos").value) || 1))),
        objetivosContrato: {
          competicoes: competicoesEscolhidas,
          gols: Math.max(0, Math.floor(Number(formulario.querySelector("#contrato-gols")?.value) || 0)),
          assistencias: Math.max(0, Math.floor(Number(formulario.querySelector("#contrato-assistencias")?.value) || 0)),
        },
      });
    };
    const aoClicarFora = (evento) => {
      if (evento.target === overlay) fechar(null);
    };
    const aoTeclar = (evento) => {
      if (evento.key === "Escape") fechar(null);
      else if (evento.key === "Enter" && !evento.target.matches("button, select")) aoConfirmar();
    };
    const aoMudarAba = (evento) => {
      const botao = evento.target.closest("[data-aba-contrato]");
      if (!botao) return;
      const aba = botao.dataset.abaContrato;
      formulario.querySelectorAll("[data-aba-contrato]").forEach((item) => {
        item.setAttribute("aria-selected", String(item === botao));
      });
      formulario.querySelectorAll("[data-painel-contrato]").forEach((painel) => {
        painel.hidden = painel.dataset.painelContrato !== aba;
      });
    };

    titulo.textContent = `Negociação com ${clube?.nome || contrato.nome || "o clube"}`;
    mensagem.textContent = `Confiança do clube: ${confianca}/10. Defina seu salário, duração e objetivos.`;
    cancelar.textContent = "Recusar";
    confirmar.textContent = "Enviar proposta";
    confirmar.className = "modal-btn modal-btn--confirmar modal-btn--clube";
    caixa.classList.add("modal-caixa--negociacao-contrato");
    if (overlay.querySelector(".modal-icone")) overlay.querySelector(".modal-icone").textContent = "📝";
    cancelar.addEventListener("click", aoCancelar);
    confirmar.addEventListener("click", aoConfirmar);
    overlay.addEventListener("click", aoClicarFora);
    formulario.addEventListener("click", aoMudarAba);
    document.addEventListener("keydown", aoTeclar);
    overlay.hidden = false;
    formulario.querySelector("#contrato-salario").focus();
  });
}

async function exibirConfirmacaoContrato(contrato) {
  await aguardarCarregamentosFootMain();
  const overlay = document.getElementById("modal-confirmacao");
  const tituloEl = document.getElementById("modal-titulo");
  const mensagemEl = document.getElementById("modal-mensagem");
  const btnCancelar = document.getElementById("modal-cancelar");
  const btnConfirmar = document.getElementById("modal-confirmar");
  const filtroLiga = document.getElementById("filtro-liga-clube-alvo");
  const opcoes = document.getElementById("modal-opcoes-clube");
  const icone = overlay?.querySelector(".modal-icone");

  if (!overlay || !tituloEl || !mensagemEl || !btnCancelar || !btnConfirmar)
    return Promise.resolve();

  return new Promise((resolve) => {
    const clube =
      obterClube(contrato.clube) ||
      (typeof CLUBES_BASE !== "undefined"
        ? CLUBES_BASE.find((item) => item.id === contrato.clube)
        : null);
    const anos = Math.max(0, Number(contrato.anosContrato) || 0);
    const salario = Number(contrato.salarioProposto) || 0;
    const estadoAnterior = {
      titulo: tituloEl.textContent,
      mensagem: mensagemEl.textContent,
      cancelar: btnCancelar.textContent,
      confirmar: btnConfirmar.textContent,
      classeConfirmar: btnConfirmar.className,
      cancelarOculto: btnCancelar.hidden,
      filtroOculto: filtroLiga?.hidden,
      opcoesOcultas: opcoes?.hidden,
      icone: icone?.textContent,
    };
    const fechar = () => {
      overlay.hidden = true;
      document.removeEventListener("keydown", aoTeclar);
      btnConfirmar.removeEventListener("click", aoFechar);
      overlay.removeEventListener("click", aoClicarFora);
      tituloEl.textContent = estadoAnterior.titulo;
      mensagemEl.textContent = estadoAnterior.mensagem;
      btnCancelar.textContent = estadoAnterior.cancelar;
      btnConfirmar.textContent = estadoAnterior.confirmar;
      btnConfirmar.className = estadoAnterior.classeConfirmar;
      btnCancelar.hidden = estadoAnterior.cancelarOculto;
      if (filtroLiga) filtroLiga.hidden = estadoAnterior.filtroOculto;
      if (opcoes) opcoes.hidden = estadoAnterior.opcoesOcultas;
      if (icone) icone.textContent = estadoAnterior.icone;
      resolve();
    };
    const aoFechar = () => fechar();
    const aoClicarFora = (evento) => {
      if (evento.target === overlay) fechar();
    };
    const aoTeclar = (evento) => {
      if (evento.key === "Escape" || evento.key === "Enter") fechar();
    };

    tituloEl.textContent = "Contrato fechado";
    mensagemEl.textContent = `Contrato fechado com: ${clube?.nome || "o clube escolhido"} por ${anos} ${anos === 1 ? "ano" : "anos"}.${salario > 0 ? ` Salário: ${formatarValorEuro(salario)}/ano.` : ""}`;
    btnCancelar.hidden = true;
    btnConfirmar.textContent = "Fechar";
    btnConfirmar.className =
      "modal-btn modal-btn--decisao modal-btn--continuar";
    if (filtroLiga) filtroLiga.hidden = true;
    if (opcoes) opcoes.hidden = true;
    if (icone) icone.textContent = "✅";
    btnConfirmar.addEventListener("click", aoFechar);
    overlay.addEventListener("click", aoClicarFora);
    document.addEventListener("keydown", aoTeclar);
    overlay.hidden = false;
    btnConfirmar.focus();
  });
}

async function confirmarContratoFechado(
  contrato,
  clubeAnterior = "",
  contratoAtivo = false,
) {
  if (!contrato) return contrato;
  const contratoNormalizado = {
    ...contrato,
    clube: contrato.clube || contrato.id || "",
  };
  if (contratoAtivo && contratoNormalizado.clube === clubeAnterior)
    return contratoNormalizado;
  await exibirConfirmacaoContrato(contratoNormalizado);
  return contratoNormalizado;
}

async function escolherContratoParaTemporada(
  clubeAtual,
  temporadaInicial,
  idade,
  idadeLimite,
  carreiraAtual,
  clubePreferidoExtra = "",
) {
  if (carreiraAtual.clubeBaseDestinoPendente) {
    const clubeDestino = obterClube(carreiraAtual.clubeBaseDestinoPendente);
    carreiraAtual.clubeBaseDestinoPendente = "";
    if (clubeDestino) {
      const historico = obterHistoricoDaCarreira(carreiraAtual.nome, {
        nome: carreiraAtual.posicao,
      });
      const oferta = criarOfertaContrato(
        clubeDestino,
        idade,
        idadeLimite,
        historico[historico.length - 1] || null,
        historico,
      );
      const anosPrimeiroContrato = sortearDuracaoPrimeiroContrato(
        idade,
        idadeLimite,
      );
      const contrato = await confirmarContratoFechado(
        {
          ...oferta,
          anosContrato: anosPrimeiroContrato,
          detalheContrato: descreverDuracaoContrato(anosPrimeiroContrato),
          rompeContrato: false,
        },
        clubeAtual,
      );
      if (contrato) carreiraAtual.subiuProfissional = true;
      return contrato;
    }
  }

  if (!carreiraAtual.subiuProfissional) {
    const bases = obterBasesDaNacionalidade(carreiraAtual.nacionalidade);
    const baseInicial = bases.find(
      (clube) => clube.id === carreiraAtual.baseClube,
    );
    if (!baseInicial) {
      throw new Error(
        "Escolha uma base para a nacionalidade selecionada antes de iniciar a carreira.",
      );
    }
    if (temporadaInicial) {
      return confirmarContratoFechado({
        clube: baseInicial.id,
        anosContrato: 1,
        rompeContrato: false,
        salarioProposto: 0,
        valorMercado: 0,
      });
    }
    const opcoesBase = bases.map((clube) => obterOfertaBase(clube));
    const baseEscolhida = await exibirEscolhaClube(
      opcoesBase,
      "Ofertas de clubes de base",
      "Antes da promoção, você só pode se transferir para outra base do seu país.",
      clubeAtual,
    );
    const ofertaBaseEscolhida = opcoesBase.find(
      (clube) => clube.id === baseEscolhida,
    );
    return ofertaBaseEscolhida
      ? confirmarContratoFechado(
          {
            clube: ofertaBaseEscolhida.id,
            anosContrato: 1,
            rompeContrato: false,
            salarioProposto: 0,
            valorMercado: 0,
          },
          clubeAtual,
        )
      : null;
  }

  if (temporadaInicial && ehClubeBase(clubeAtual)) {
    const base = CLUBES_BASE.find((clube) => clube.id === clubeAtual);
    const historico = obterHistoricoDaCarreira(carreiraAtual.nome, {
      nome: carreiraAtual.posicao,
    });
    const clubeProfissional =
      obterClube(base?.clubePrincipal) ||
      sortearClubesParaCarreira(1, "", carreiraAtual.clubeAlvo, historico)[0];
    if (!clubeProfissional) {
      throw new Error(
        "Não foi possível encontrar um clube profissional para receber o jogador promovido.",
      );
    }
    const convite = criarOfertaContrato(
      clubeProfissional,
      idade,
      idadeLimite,
      historico[historico.length - 1] || null,
      historico,
    );
    const anosPrimeiroContrato = sortearDuracaoPrimeiroContrato(
      idade,
      idadeLimite,
    );
    return confirmarContratoFechado(
      {
        clube: convite.id,
        anosContrato: anosPrimeiroContrato,
        detalheContrato: descreverDuracaoContrato(anosPrimeiroContrato),
        rompeContrato: false,
        salarioProposto: convite.salarioProposto,
        valorMercado: convite.valorMercado,
        objetivosContrato: criarObjetivosFixosContrato(convite, carreiraAtual),
      },
      clubeAtual,
    );
  }

  const limiteRompimentos = getConfig().geral.limiteRompimentosContrato;
  const rompimentosRestantes = Math.max(
    0,
    limiteRompimentos - carreiraAtual.rompimentosContratoUsados,
  );
  const contratoAtivo =
    !temporadaInicial && carreiraAtual.anosContratoRestantes > 0;

  const historicoCarreira = obterHistoricoDaCarreira(
    carreiraAtual.nome,
    { nome: carreiraAtual.posicao }, // ← envolve em objeto
  );

  const ultimaTemporada =
    historicoCarreira[historicoCarreira.length - 1] || null;
  // Migração: se já tem contrato mas salário nunca foi salvo, deriva da última temporada.
  if (contratoAtivo && !carreiraAtual.salarioAtual && ultimaTemporada) {
    carreiraAtual.salarioAtual = Number(ultimaTemporada.salario) || 0;
  }

  const contratoEmpresario = obterEmpresarioContratado(carreiraAtual);
  const agenteAtivo =
    contratoEmpresario && !contratoEmpresario.contrato.vencido
      ? contratoEmpresario
      : null;
  const destaque = temporadaInicial
    ? { temDestaque: false, motivos: [] }
    : avaliarDestaqueTemporada(ultimaTemporada);
  const quantidadeOfertas = temporadaInicial
    ? 3
    : calcularQuantidadeOfertasPropostas(destaque, agenteAtivo);
  const clubesFavoritos = agenteAtivo
    ? [
        ...(agenteAtivo.estilo === "ambicioso" &&
        carreiraAtual.empresario?.clubeSugerido
          ? [carreiraAtual.empresario.clubeSugerido]
          : []),
        ...(agenteAtivo.clubesPreferenciais || []),
      ]
    : [];
  let clubesOfertados = temporadaInicial
    ? sortearClubesParaCarreira(quantidadeOfertas, "", carreiraAtual.clubeAlvo, [])
    : sortearClubes(
        quantidadeOfertas,
        clubeAtual,
        carreiraAtual.clubeAlvo,
        historicoCarreira,
        clubesFavoritos,
      );
  const clubeDoEmpresario =
    agenteAtivo && quantidadeOfertas > 0
      ? obterClube(
          agenteAtivo.estilo === "ambicioso"
            ? carreiraAtual.empresario?.clubeSugerido || agenteAtivo.clubeAlvo
            : agenteAtivo.clubeAlvo,
        )
      : null;
  if (
    clubeDoEmpresario &&
    clubeDoEmpresario.id !== clubeAtual &&
    !clubesOfertados.some((clube) => clube.id === clubeDoEmpresario.id)
  ) {
    clubesOfertados = [
      clubeDoEmpresario,
      ...clubesOfertados.filter((clube) => clube.id !== clubeDoEmpresario.id),
    ].slice(0, quantidadeOfertas);
  }
  const clubePrincipalBase = CLUBES_BASE.find(
    (clube) => clube.id === carreiraAtual.baseClube,
  )?.clubePrincipal;
  const clubePreferido =
    clubePreferidoExtra ||
    (carreiraAtual.subiuProfissional ? clubePrincipalBase : "");
  if (
    temporadaInicial &&
    clubePreferido &&
    !clubesOfertados.some((clube) => clube.id === clubePreferido)
  ) {
    const preferido = obterClube(clubePreferido);
    if (preferido) clubesOfertados.push(preferido);
  }
  const ofertas = clubesOfertados.map((clube) => {
    const oferta = criarOfertaContrato(
      clube,
      idade,
      idadeLimite,
      ultimaTemporada,
      historicoCarreira,
      agenteAtivo?.estilo || "",
    );
    if (
      agenteAtivo &&
      (clube.id === clubeDoEmpresario?.id ||
        (agenteAtivo.clubesPreferenciais || []).includes(clube.id))
    ) {
      oferta.detalheContrato += ` · via ${agenteAtivo.nome} (Nível ${agenteAtivo.nivel})`;
    }
    return oferta;
  });

  let prefixoMensagem = "";
  if (!temporadaInicial) {
    const quantidade = ofertas.length;
    const textoPropostas = `${quantidade} ${quantidade === 1 ? "proposta" : "propostas"}`;
    if (destaque.temDestaque) {
      const motivos = destaque.motivos.slice(0, 2).join(", ");
      const extras = destaque.motivos.length > 2 ? ` (+${destaque.motivos.length - 2})` : "";
      prefixoMensagem = `Destaque: ${motivos}${extras} · ${textoPropostas}.`;
    } else {
      prefixoMensagem = `Sem destaque na temporada · ${textoPropostas}.`;
    }
    if (agenteAtivo) {
      prefixoMensagem += ` Agente: ${agenteAtivo.nome} (N${agenteAtivo.nivel}).`;
    }
  }

  let opcoes;
  let mensagem;
  let clubeSelecionado = "";

  if (temporadaInicial) {
    opcoes = ofertas;
    mensagem = `Escolha uma das ofertas para iniciar sua carreira. O contrato não passará da idade limite de ${idadeLimite} anos.`;
    clubeSelecionado = carreiraAtual.clubeAlvo;
  } else if (contratoAtivo) {
    const clube = obterClube(clubeAtual);
    const permanencia = {
      ...(clube || { id: clubeAtual, nome: "Clube atual", liga: "" }),
      anosContrato: carreiraAtual.anosContratoRestantes,
      valorMercado: ultimaTemporada
        ? calcularValorMercado(
            ultimaTemporada.overall,
            idade,
            carreiraAtual.reputacaoGeral,
            carreiraAtual.anosContratoRestantes,
          )
        : 0,
      salarioProposto: carreiraAtual.salarioAtual || 0,
      salarioAnterior: carreiraAtual.salarioAtual || 0,
      detalheContrato: `Contrato vigente: ${carreiraAtual.anosContratoRestantes} ${carreiraAtual.anosContratoRestantes === 1 ? "temporada" : "temporadas"} restantes`,
    };
    const semRompimentos = rompimentosRestantes === 0;
    opcoes = [
      permanencia,
      ...ofertas.map((oferta) => ({
        ...oferta,
        desabilitado: semRompimentos,
        detalheContrato: `${oferta.detalheContrato}${semRompimentos ? " · sem rompimentos disponíveis" : " · custa 1 rompimento"}`,
      })),
    ];
    mensagem = `${prefixoMensagem} ${
      semRompimentos
        ? "Sem rompimentos: apenas permanência."
        : `${rompimentosRestantes} ${rompimentosRestantes === 1 ? "rompimento" : "rompimentos"} para trocar de clube.`
    }`;
    clubeSelecionado = clubeAtual;
  } else {
    const clube = obterClube(clubeAtual);
    const clubeRecusouRenovacao =
      carreiraAtual.clubeRecusouRenovacao === clubeAtual;
    const renovacao = criarOfertaContrato(
      {
        ...(clube || { id: clubeAtual, nome: "Clube atual", liga: "" }),
      },
      idade,
      idadeLimite,
      ultimaTemporada,
      historicoCarreira,
      agenteAtivo?.estilo || "",
    );

    // Aplicar redução salarial em caso de mau desempenho
    if (
      ultimaTemporada &&
      jogadorTeveMauDesempenho(ultimaTemporada) &&
      renovacao.salarioProposto > 0
    ) {
      const reducao = 0.7 + Math.random() * 0.2;
      const novoSalario = Math.round(renovacao.salarioProposto * reducao);
      const variacao =
        renovacao.salarioAnterior > 0
          ? ((novoSalario - renovacao.salarioAnterior) /
              renovacao.salarioAnterior) *
            100
          : 0;
      renovacao.salarioProposto = novoSalario;
      renovacao.detalheContrato = `Renovação com redução salarial${variacao < 0 ? ` (${variacao.toFixed(1)}%)` : ""}`;
    } else {
      renovacao.detalheContrato = `Renovação por ${renovacao.anosContrato} ${renovacao.anosContrato === 1 ? "ano" : "anos"}`;
    }

    const opcoesAposRecusa = [
      ...(clubeRecusouRenovacao ? [] : [renovacao]),
      ...ofertas,
    ];
    opcoes = [
      ...opcoesAposRecusa,
      {
        id: "__solicitar_clube__",
        nome: "Pedir contrato a outro clube",
        detalheContrato:
          "Escolha qualquer clube; a aceitação depende do seu desempenho recente",
      },
    ];
    mensagem = `${prefixoMensagem} ${
      clubeRecusouRenovacao
        ? "Seu clube não renovou. Escolha outra oferta."
        : "Contrato vencido: renove ou aceite uma oferta."
    }`;
    clubeSelecionado = clubeRecusouRenovacao ? "" : clubeAtual;
  }

  let clubeEscolhido = await exibirEscolhaClube(
    opcoes,
    temporadaInicial ? "Escolha seu primeiro clube" : "Janela de transferências",
    mensagem,
    clubeSelecionado,
  );
  if (clubeEscolhido === "__solicitar_clube__") {
    const clubesParaPedido = CLUBES.filter(
      (clube) => clube.tipo !== "base" && clube.id !== clubeAtual,
    ).map((clube) => {
      const chance = calcularChanceAceitacaoClube(clube, historicoCarreira);
      return {
        ...clube,
        chanceAceitacao: chance,
        detalheContrato: `Chance estimada de aceite: ${Math.round(chance * 100)}%`,
      };
    });
    clubeEscolhido = await exibirEscolhaClube(
      clubesParaPedido,
      "Escolha um clube para pedir contrato",
      "O clube avaliará seu desempenho nas últimas temporadas. Se o pedido for recusado, você poderá escolher entre a renovação e as outras ofertas.",
      "",
      true,
    );
    const clubePedido = clubesParaPedido.find(
      (opcao) => opcao.id === clubeEscolhido,
    );
    if (!clubePedido) return null;

    if (Math.random() < clubePedido.chanceAceitacao) {
      const contrato = criarOfertaContrato(
        clubePedido,
        idade,
        idadeLimite,
        ultimaTemporada,
        historicoCarreira,
      );
      return confirmarContratoFechado(
        {
          clube: contrato.id,
          anosContrato: contrato.anosContrato,
          rompeContrato: false,
          salarioProposto: contrato.salarioProposto,
          valorMercado: contrato.valorMercado,
          objetivosContrato: criarObjetivosFixosContrato(clubePedido, carreiraAtual),
        },
        clubeAtual,
        contratoAtivo,
      );
    }

    clubeEscolhido = await exibirEscolhaClube(
      opcoesAposRecusa,
      "Pedido recusado",
      `${clubePedido.nome} recusou o pedido de contrato (chance estimada: ${Math.round(clubePedido.chanceAceitacao * 100)}%). Escolha outra oferta disponível.`,
      clubeAtual,
    );
  }

  const opcoesResultado = opcoes.filter(
    (opcao) => opcao.id !== "__solicitar_clube__",
  );
  const ofertaEscolhida = opcoesResultado.find(
    (opcao) => opcao.id === clubeEscolhido,
  );
  if (!ofertaEscolhida) return null;

  let contratoFinal = {
    clube: ofertaEscolhida.id,
    anosContrato: ofertaEscolhida.anosContrato,
    rompeContrato: contratoAtivo && ofertaEscolhida.id !== clubeAtual,
    salarioProposto: ofertaEscolhida.salarioProposto || 0,
    valorMercado: ofertaEscolhida.valorMercado || 0,
  };
  const novoClubeAoVencer =
    !temporadaInicial && !contratoAtivo && ofertaEscolhida.id !== clubeAtual;
  if (novoClubeAoVencer) {
    contratoFinal.objetivosContrato = criarObjetivosFixosContrato(
      ofertaEscolhida,
      carreiraAtual,
    );
  } else if (!ehClubeBase(ofertaEscolhida.id)) {
    const carreiraNegociacao =
      ofertaEscolhida.id === clubeAtual
        ? carreiraAtual
        : { ...carreiraAtual, confiancaClube: 10 };
    contratoFinal = await negociarContrato(
      contratoFinal,
      carreiraNegociacao,
      idade,
      idadeLimite,
    );
    if (!contratoFinal) return null;
  }

  return confirmarContratoFechado(
    contratoFinal,
    clubeAtual,
    contratoAtivo,
  );
}

function escolherClubeAlvo(clubeAlvo) {
  return exibirEscolhaClube(
    CLUBES.filter((clube) => clube.tipo !== "base"),
    "Escolha seu clube-alvo",
    "O clube escolhido terá 60% de chance de aparecer entre as ofertas quando você estiver tendo uma boa temporada. A escolha não garante uma oferta.",
    clubeAlvo,
    true,
  );
}

// Estima a relevância de cada destino para orientar transferências automáticas.
// A força configurada do clube é combinada com o prestígio geral da liga.
function obterPrestigioClube(clube) {
  if (!clube) return 0;

  const prestigioLigas = {
    "Premier League": 24,
    "La Liga": 24,
    "Serie A": 22,
    Bundesliga: 22,
    "Ligue 1": 20,
    "Primeira Liga": 16,
    Eredivisie: 16,
    Brasileirão: 19,
    "Saudi Pro League": 16,
    MLS: 13,
    "Liga MX": 14,
    "Argentine Primera División": 14,
    "Belgian Pro League": 13,
    "Süper Lig": 14,
    "Scottish Premiership": 12,
    "Swiss Super League": 11,
    "Austrian Bundesliga": 11,
    "Russian Premier League": 12,
    "Ukrainian Premier League": 9,
    "Greek Super League": 10,
    "Colombian Primera A": 10,
    "Chilean Primera División": 10,
    "Uruguayan Primera División": 9,
    "Ecuadorian Serie A": 9,
    "Paraguayan Primera División": 8,
    "J1 League": 11,
    "K League 1": 9,
    "Chinese Super League": 9,
    "Egyptian Premier League": 9,
    "South African Premier Division": 8,
    "Moroccan Botola": 8,
    "Australian A-League": 8,
  };

  const config = typeof getConfig === "function" ? getConfig() : null;
  const forca = Number(config?.clubes?.potencias?.[clube.id]);
  return (
    (Number.isFinite(forca) ? forca : 60) * 0.72 +
    (prestigioLigas[clube.liga] || 8) * 1.15
  );
}

function obterNivelMercadoClube(clube) {
  if (!clube) return 0;
  const forca = Number(getConfig()?.clubes?.potencias?.[clube.id]) || 50;
  const prestigio = obterPrestigioClube(clube);
  const prestigioLiga = (prestigio - forca * 0.72) / 1.15;
  const nivelLiga = 40 + prestigioLiga * 1.9;
  return forca * 0.55 + nivelLiga * 0.45;
}

function sortearIndicePorPesos(pesos) {
  const total = pesos.reduce((soma, peso) => soma + peso, 0);
  if (total <= 0) return 0;
  let sorteio = Math.random() * total;
  for (let i = 0; i < pesos.length; i++) {
    sorteio -= pesos[i];
    if (sorteio <= 0) return i;
  }
  return Math.max(0, pesos.length - 1);
}

function calcularReputacao(carreira, temporadas = []) {
  const valorSalvo = Number(carreira?.reputacaoGeral);
  if (Number.isFinite(valorSalvo))
    return Math.max(0, Math.min(100, Math.floor(valorSalvo)));
  const lista = Array.isArray(temporadas) ? temporadas : [];
  const ultima = lista[lista.length - 1];
  // Migração gradual: carreiras antigas não começam novamente em 100.
  return Math.max(
    0,
    Math.min(35, Math.round((Number(ultima?.reputacao) || 0) * 0.35)),
  );
}

function limitarPontosReputacao(valor, minimo = -8, maximo = 8) {
  return Math.max(minimo, Math.min(maximo, Math.round(Number(valor) || 0)));
}

function calcularBonusDesempenhoReputacao(temporada) {
  if (!temporada) return 0;
  const overall = Number(temporada.overall) || 0;
  const jogos = Math.max(1, Number(temporada.jogos) || 1);
  const participacoes =
    (Number(temporada.gols) || 0) + (Number(temporada.assistencias) || 0);
  const participacoesPorJogo = participacoes / jogos;
  let pontos =
    overall >= 92
      ? 1.2
      : overall >= 87
        ? 0.9
        : overall >= 82
          ? 0.6
          : overall >= 77
            ? 0.3
            : 0;
  if (participacoesPorJogo >= 0.9) pontos += 0.5;
  else if (participacoesPorJogo >= 0.55) pontos += 0.3;
  if ((Number(temporada.motm) || 0) >= 8) pontos += 0.3;
  const coletivos = Array.isArray(temporada.trofeusColetivos)
    ? temporada.trofeusColetivos.length
    : 0;
  const individuais = Array.isArray(temporada.trofeusIndividuais)
    ? temporada.trofeusIndividuais.length
    : 0;
  pontos += Math.min(0.8, coletivos * 0.12 + individuais * 0.18);
  return Math.min(2, Math.round(pontos));
}

function consolidarReputacaoTemporada(carreira, temporada) {
  if (!carreira || !temporada) return 0;
  if (temporada.reputacaoConsolidada) {
    temporada.reputacao = Math.max(
      0,
      Math.min(100, Math.floor(Number(temporada.reputacao) || 0)),
    );
    return temporada.reputacao;
  }
  const base = calcularReputacao(carreira);
  const entrevistas = Number(temporada.pontosReputacaoTemporada) || 0;
  const desempenho = calcularBonusDesempenhoReputacao(temporada);
  const variacao = limitarPontosReputacao(entrevistas + desempenho);
  const total = Math.max(0, Math.min(100, base + variacao));
  carreira.reputacaoGeral = total;
  temporada.pontosReputacaoDesempenho = desempenho;
  temporada.variacaoReputacao = total - base;
  temporada.reputacao = total;
  temporada.reputacaoConsolidada = true;
  return total;
}

const BANCO_COLETIVAS_IMPRENSA = [
  {
    id: "confianca",
    categoria: "Confiança",
    pergunta: "Você acredita que sua equipe é favorita para a partida de hoje?",
    respostas: [
      {
        texto: "Sim. Estamos preparados para vencer.",
        pontos: 3,
        criterio: "vitoria",
        relacao: 1,
      },
      {
        texto: "Respeitamos o adversário. Será um jogo difícil.",
        pontos: 1,
        criterio: "resultado-positivo",
        relacao: 2,
      },
    ],
  },
  {
    id: "gols",
    categoria: "Desempenho",
    pergunta: "Quantos gols você espera marcar nesta partida?",
    respostas: [
      {
        texto: "Pelo menos um. Quero decidir o jogo.",
        pontos: 4,
        criterio: "marcou",
        promessa: "gol",
      },
      {
        texto: "O importante é ajudar a equipe, com ou sem gols.",
        pontos: 1,
        criterio: "resultado-positivo",
      },
    ],
  },
  {
    id: "tecnico",
    categoria: "Treinador",
    pergunta: "Como está sua relação com o treinador?",
    respostas: [
      {
        texto: "Tenho confiança no trabalho dele e respeito suas decisões.",
        pontos: 2,
        criterio: "sempre",
        relacao: 4,
      },
      {
        texto: "Acredito que mereço mais oportunidades como titular.",
        pontos: -1,
        criterio: "sempre",
        relacao: -15,
      },
    ],
  },
  {
    id: "elenco",
    categoria: "Companheiros",
    pergunta: "Você acredita que o elenco está unido para esta decisão?",
    respostas: [
      {
        texto: "Sim. Somos um grupo forte e unido.",
        pontos: 2,
        criterio: "resultado-positivo",
        relacao: 2,
      },
      {
        texto: "Precisamos mostrar mais dentro de campo.",
        pontos: -1,
        criterio: "vitoria",
        relacao: -1,
      },
    ],
  },
  {
    id: "torcida",
    categoria: "Torcida",
    pergunta: "A torcida está cobrando uma vitória. Isso aumenta a pressão?",
    respostas: [
      {
        texto: "A cobrança faz parte. Estamos aqui para corresponder.",
        pontos: 2,
        criterio: "resultado-positivo",
      },
      {
        texto: "A torcida precisa ter mais paciência com a equipe.",
        pontos: -2,
        criterio: "sempre",
      },
    ],
  },
  {
    id: "rival",
    categoria: "Rivalidade",
    pergunta: "O adversário afirmou que é superior. O que você responde?",
    respostas: [
      {
        texto: "Vamos responder dentro de campo.",
        pontos: 3,
        criterio: "vitoria",
      },
      {
        texto: "Prefiro não entrar em provocações.",
        pontos: 1,
        criterio: "resultado-positivo",
      },
    ],
  },
  {
    id: "futuro",
    categoria: "Futuro",
    pergunta: "Você pretende continuar no clube na próxima temporada?",
    respostas: [
      {
        texto: "Sim. Estou feliz e quero construir uma história aqui.",
        pontos: 2,
        criterio: "sempre",
        relacao: 2,
      },
      {
        texto: "No futebol, nunca sabemos o que pode acontecer.",
        pontos: -1,
        criterio: "sempre",
      },
    ],
  },
  {
    id: "titulo",
    categoria: "Objetivos",
    pergunta: "Você acredita que pode conquistar um título nesta temporada?",
    respostas: [
      {
        texto: "Vamos lutar até o fim para levantar um troféu.",
        pontos: 4,
        criterio: "titulo",
        promessa: "titulo",
      },
      {
        texto: "Nosso foco é evoluir jogo após jogo.",
        pontos: 1,
        criterio: "resultado-positivo",
      },
    ],
  },
];

function partidaMereceColetivaImprensa(partida, estado) {
  if (!partida || !estado) return false;
  if (partida.tipo === "amistoso" && Math.random() > 0.05) return false;
  const total = Number(estado.coletivasTemporada) || 0;
  if (total >= 6) return false;
  const competicao = String(partida.competicao || "").toLowerCase();
  const fase = String(partida.fase || partida.faseMataMata || "").toLowerCase();
  const faseDecisiva =
    Number(partida.fase) > 0 &&
    Number(partida.totalFases) > 0 &&
    Number(partida.fase) === Number(partida.totalFases);
  if (
    faseDecisiva ||
    /final|semifinal|quartas|decisiva|mata-mata/.test(`${competicao} ${fase}`)
  )
    return Math.random() < 0.9;
  if (
    /champions|libertadores|copa do mundo|copa am[eé]rica|eurocopa/.test(
      competicao,
    )
  )
    return Math.random() < 0.48;
  const forcaAdversario =
    Number(getConfig()?.clubes?.potencias?.[partida.adversarioId]) || 50;
  const forcaClubeAtual =
    Number(getConfig()?.clubes?.potencias?.[estado.clubeId]) || 50;
  if (forcaAdversario >= forcaClubeAtual + 12) return Math.random() < 0.55;
  return total < 3 && Math.random() < 0.08;
}

function avaliarRespostaColetiva(resposta, partida, estado) {
  const vitoria = partida.casa
    ? partida.golsCasa > partida.golsFora
    : partida.golsFora > partida.golsCasa;
  const empate = Number(partida.golsCasa) === Number(partida.golsFora);
  const resultadoPositivo = vitoria || empate;
  const golsJogador = Number(partida.golsJogador) || 0;
  let pontos = Number(resposta?.pontos) || 0;
  switch (resposta?.criterio) {
    case "vitoria":
      if (!vitoria) pontos -= 3;
      break;
    case "resultado-positivo":
      if (!resultadoPositivo) pontos -= 2;
      break;
    case "marcou":
      pontos = golsJogador > 0 ? pontos : -4;
      break;
    case "titulo": {
      const decisiva =
        /final/.test(
          `${partida.fase || ""} ${partida.competicao || ""}`.toLowerCase(),
        ) ||
        (Number(partida.fase) > 0 &&
          Number(partida.totalFases) > 0 &&
          Number(partida.fase) === Number(partida.totalFases));
      pontos = vitoria && decisiva ? pontos : -2;
      break;
    }
  }
  return limitarPontosReputacao(pontos, -5, 5);
}

async function abrirColetivaImprensa(partida, estado, automatica = false) {
  if (
    !partida ||
    !estado ||
    partida.coletivaPendente ||
    partida.coletivaProcessada
  )
    return partida?.coletivaPendente || null;
  if (partida.coletivaEmAndamento)
    return partida.coletivaEmAndamento;
  if (!partidaMereceColetivaImprensa(partida, estado)) return null;
  const perguntas = Array.isArray(BANCO_COLETIVAS_IMPRENSA)
    ? BANCO_COLETIVAS_IMPRENSA.filter(
        (item) => item && Array.isArray(item.respostas) && item.respostas.length,
      )
    : [];
  const pergunta = perguntas.length
    ? perguntas[Math.floor(Math.random() * perguntas.length)]
    : {
        id: "fallback",
        categoria: "Geral",
        pergunta: "Como você avalia sua preparação para esta partida?",
        respostas: [
          {
            texto: "Estou preparado para ajudar a equipe.",
            pontos: 0,
            criterio: "sempre",
          },
        ],
      };
  const promessaColetiva = (async () => {
    const resposta = automatica
      ? pergunta.respostas[
          Math.floor(Math.random() * pergunta.respostas.length)
        ]
      : await new Promise((resolve) => {
          const overlay = document.getElementById("modal-coletiva-imprensa");
          const dialogo = overlay?.querySelector('[role="dialog"]');
          const perguntaEl = document.getElementById("coletiva-pergunta");
          const categoriaEl = document.getElementById("coletiva-categoria");
          const feedbackEl = document.getElementById("coletiva-feedback");
          const opcoesEl = document.getElementById("coletiva-respostas");
          if (!overlay || !dialogo || !perguntaEl || !opcoesEl)
            return resolve(pergunta.respostas[0]);

          const categoriaNormalizada = pergunta.categoria
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "");
          const focoAnterior = document.activeElement;
          let resolvida = false;
          const opcoes = [];
          const focarOpcao = (indice) => {
            const atual = opcoes.indexOf(document.activeElement);
            if (atual >= 0) opcoes[atual].tabIndex = -1;
            const proxima = opcoes[(indice + opcoes.length) % opcoes.length];
            if (proxima) {
              proxima.tabIndex = 0;
              proxima.focus();
            }
          };
          const finalizar = (opcao) => {
            if (resolvida) return;
            resolvida = true;
            overlay.hidden = true;
            overlay.removeEventListener("keydown", aoTeclar);
            if (focoAnterior instanceof HTMLElement && focoAnterior.isConnected)
              focoAnterior.focus();
            resolve(opcao);
          };
          const aoTeclar = (evento) => {
            if (evento.key === "Escape") {
              evento.preventDefault();
              return;
            }
            if (evento.key === "Tab") {
              evento.preventDefault();
              focarOpcao(evento.shiftKey ? opcoes.length - 1 : 0);
              return;
            }
            if (
              evento.key === "ArrowDown" ||
              evento.key === "ArrowRight" ||
              evento.key === "ArrowUp" ||
              evento.key === "ArrowLeft"
            ) {
              evento.preventDefault();
              const atual = opcoes.indexOf(document.activeElement);
              const direcao =
                evento.key === "ArrowDown" || evento.key === "ArrowRight" ? 1 : -1;
              focarOpcao(atual + direcao);
            }
          };

          categoriaEl.textContent = `Coletiva de imprensa · ${pergunta.categoria}`;
          categoriaEl.dataset.categoria = categoriaNormalizada;
          perguntaEl.textContent = pergunta.pergunta;
          if (feedbackEl) {
            feedbackEl.textContent =
              "Sua resposta será avaliada após a partida.";
            feedbackEl.className = "coletiva-feedback";
          }
          opcoesEl.replaceChildren();
          pergunta.respostas.forEach((opcao) => {
            const botao = document.createElement("button");
            botao.type = "button";
            botao.className = "coletiva-resposta";
            botao.setAttribute("role", "radio");
            botao.setAttribute("aria-checked", "false");
            botao.tabIndex = opcoes.length === 0 ? 0 : -1;
            botao.textContent = opcao.texto;
            botao.addEventListener(
              "click",
              () => {
                botao.setAttribute("aria-checked", "true");
                if (feedbackEl)
                  feedbackEl.textContent =
                    "Resposta registrada. O impacto será calculado após o jogo.";
                finalizar(opcao);
              },
              { once: true },
            );
            opcoes.push(botao);
            opcoesEl.appendChild(botao);
          });
          overlay.addEventListener("keydown", aoTeclar);
          overlay.hidden = false;
          (opcoes[0] || dialogo).focus();
        });
    estado.coletivasTemporada = (Number(estado.coletivasTemporada) || 0) + 1;
    partida.coletivaPendente = {
      perguntaId: pergunta.id,
      categoria: pergunta.categoria,
      pergunta: pergunta.pergunta,
      resposta: resposta.texto,
      pontosBase: resposta.pontos,
      criterio: resposta.criterio,
      promessa: resposta.promessa || "",
      relacao: resposta.relacao || 0,
    };
    return partida.coletivaPendente;
  })();
  partida.coletivaEmAndamento = promessaColetiva;
  try {
    return await promessaColetiva;
  } finally {
    partida.coletivaEmAndamento = null;
  }
}

function concluirColetivaImprensa(partida, estado) {
  const coletiva = partida?.coletivaPendente;
  if (!coletiva || partida.coletivaProcessada) return 0;
  const resposta = { pontos: coletiva.pontosBase, criterio: coletiva.criterio };
  const pontos = avaliarRespostaColetiva(resposta, partida, estado);
  estado.pontosReputacaoTemporada = limitarPontosReputacao(
    (Number(estado.pontosReputacaoTemporada) || 0) + pontos,
    -8,
    8,
  );
  estado.relacaoTreinador = Math.max(
    0,
    Math.min(
      100,
      (Number(estado.relacaoTreinador) || 60) + Number(coletiva.relacao || 0),
    ),
  );
  estado.eventos ||= [];
  estado.eventos.push({
    tipo: "coletiva-imprensa",
    jogo: Number(estado.estatisticas?.jogos) || 0,
    motivo: coletiva.pergunta,
    resposta: coletiva.resposta,
    categoria: coletiva.categoria,
    data: new Date().toISOString(),
    placar: `${partida.golsCasa} × ${partida.golsFora}`,
    pontosReputacao: pontos,
  });
  partida.coletivaProcessada = true;
  partida.coletivaResultado = pontos;
  return pontos;
}

function simularColetivasAutomaticasTemporada(temporada) {
  if (!temporada || temporada.coletivasGeradas) return;
  const quantidade = 3 + Math.floor(Math.random() * 4);
  const eventos = Array.isArray(temporada.eventos)
    ? temporada.eventos
    : (temporada.eventos = []);
  let pontos = Number(temporada.pontosReputacaoTemporada) || 0;
  for (let i = 0; i < quantidade; i++) {
    const pergunta =
      BANCO_COLETIVAS_IMPRENSA[
        Math.floor(Math.random() * BANCO_COLETIVAS_IMPRENSA.length)
      ];
    const resposta =
      pergunta.respostas[Math.floor(Math.random() * pergunta.respostas.length)];
    const resultado =
      Math.random() < (temporada.trofeusColetivos?.length ? 0.68 : 0.52);
    const marcou = (Number(temporada.gols) || 0) > 0 && Math.random() < 0.65;
    let delta = resposta.pontos;
    if (resposta.criterio === "vitoria" && !resultado) delta -= 3;
    if (resposta.criterio === "resultado-positivo" && !resultado) delta -= 2;
    if (resposta.criterio === "marcou" && !marcou) delta = -4;
    if (
      resposta.criterio === "titulo" &&
      !(temporada.trofeusColetivos || []).length
    )
      delta = -2;
    delta = limitarPontosReputacao(delta, -5, 5);
    pontos += delta;
    eventos.push({
      tipo: "coletiva-imprensa",
      jogo: i + 1,
      motivo: pergunta.pergunta,
      resposta: resposta.texto,
      pontosReputacao: delta,
    });
  }
  temporada.pontosReputacaoTemporada = limitarPontosReputacao(pontos, -8, 8);
  temporada.coletivasTemporada = quantidade;
  temporada.coletivasGeradas = true;
}

function calcularValorMercado(overall, idade, reputacao, anosContrato) {
  const over = Math.max(1, Number(overall) || 1);
  let valor = Math.pow(over / 50, 3.5) * 3000000;
  const fatorIdade =
    idade <= 21
      ? 1.2
      : idade <= 24
        ? 1.4
        : idade <= 27
          ? 1.5
          : idade <= 30
            ? 1
            : idade <= 33
              ? 0.5
              : 0.15;
  valor *= fatorIdade;
  valor *=
    0.7 + (Math.max(0, Math.min(100, Number(reputacao) || 0)) / 100) * 1.1;
  if (Number(anosContrato) === 0) valor *= 0.5;
  else if (Number(anosContrato) === 1) valor *= 0.75;
  return Math.max(0, Math.round(valor / 100000) * 100000);
}

function calcularSalario(valorMercado, reputacao, clubeId) {
  const forca = Number(getConfig()?.clubes?.potencias?.[clubeId]) || 50;
  return Math.round(
    Math.max(0, Number(valorMercado) || 0) * 0.1 * (0.6 + forca / 100),
  );
}

function formatarValorCompacto(valor) {
  const v = Math.max(0, Number(valor) || 0);
  if (v >= 1000000) return `${(v / 1000000).toFixed(1).replace(".", ",")}M€`;
  if (v >= 1000) return `${Math.round(v / 1000)}k€`;
  return `${v}€`;
}

function formatarValorEuro(valor) {
  return new Intl.NumberFormat("pt-PT", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(Number(valor) || 0);
}

function sortearClubesParaCarreira(
  quantidade,
  clubeExcluir,
  clubeAlvo,
  historico,
  clubesFavoritos = [],
) {
  const favoritos = new Set(clubesFavoritos || []);
  const temporadas = Array.isArray(historico) ? historico : [];
  // Na primeira temporada, a reputação começa em zero: favorece clubes menores,
  // mas mantém uma chance baixa de surgir uma oferta de clube grande.
  if (temporadas.length === 0) {
    const disponiveis = CLUBES.filter(
      (clube) => clube.tipo !== "base" && clube.id !== clubeExcluir,
    );
    const sorteados = [];
    while (sorteados.length < Math.min(quantidade, disponiveis.length)) {
      const pesos = disponiveis.map((clube) => {
        const prestigio = obterPrestigioClube(clube);
        const forca =
          Number(getConfig()?.clubes?.potencias?.[clube.id]) || prestigio || 50;
        let peso = Math.exp(-Math.max(0, forca - 35) / 18);
        if (clube.id === clubeAlvo) peso *= 1.8;
        if (favoritos.has(clube.id)) peso *= 12;
        return Math.max(0.015, peso);
      });
      sorteados.push(disponiveis.splice(sortearIndicePorPesos(pesos), 1)[0]);
    }
    return sorteados;
  }
  const nivelJogador = calcularNivelMercadoJogador(temporadas);

  const disponiveis = CLUBES.filter(
    (clube) => clube.tipo !== "base" && clube.id !== clubeExcluir,
  );
  const sorteados = [];
  while (sorteados.length < Math.min(quantidade, disponiveis.length)) {
    const pesos = disponiveis.map((clube) => {
      const prestigio = obterPrestigioClube(clube);
      const nivelClube = obterNivelMercadoClube(clube);
      const clubeAbaixo = Math.max(0, nivelJogador - nivelClube - 5);
      const clubeAcima = Math.max(0, nivelClube - nivelJogador - 8);
      const compatibilidade = Math.exp(-clubeAbaixo / 7 - clubeAcima / 12);
      const bonusPrestigio = Math.exp(
        Math.max(-0.3, Math.min(0.3, (prestigio - 75) / 35)),
      );
      let peso = compatibilidade * bonusPrestigio;
      if (clube.id === clubeAlvo) {
        peso *= jogadorTeveBomDesempenho(temporadas[temporadas.length - 1])
          ? 1.8
          : 1;
      }
      if (favoritos.has(clube.id)) peso *= 12;
      return Math.max(0.01, peso);
    });
    const indice = sortearIndicePorPesos(pesos);
    sorteados.push(disponiveis.splice(indice, 1)[0]);
  }
  return sorteados;
}

function sortearClubeParaTemporada(
  clubeAtual,
  temporadaInicial,
  clubeAlvo = "",
  historico = [],
) {
  const alvoValido = obterClube(clubeAlvo);
  if (
    temporadaInicial &&
    (!Array.isArray(historico) || historico.length === 0)
  ) {
    const ofertasIniciais = sortearClubesParaCarreira(3, "", clubeAlvo, []);
    return ofertasIniciais[Math.floor(Math.random() * ofertasIniciais.length)]
      .id;
  }
  const ofertas = sortearClubesParaCarreira(
    3,
    temporadaInicial ? "" : clubeAtual,
    clubeAlvo,
    historico,
  );
  const candidatos = temporadaInicial
    ? ofertas
    : [{ id: clubeAtual }, ...ofertas];
  const temporadas = Array.isArray(historico) ? historico : [];
  const prestigiosAnteriores = temporadas
    .map((temporada) => obterPrestigioClube(obterClube(temporada.clube)))
    .filter((valor) => valor > 0);
  const maiorPrestigio = Math.max(0, ...prestigiosAnteriores);
  const ultimoOver = Number(temporadas[temporadas.length - 1]?.overall) || 50;
  const ultimaTemporada = temporadas[temporadas.length - 1];
  const reputacaoHistorica = ultimaTemporada?.reputacaoConsolidada
    ? Number(ultimaTemporada.reputacao) || 0
    : Math.min(
        35,
        Math.round((Number(ultimaTemporada?.reputacao) || 0) * 0.35),
      );
  const reputacao = Math.max(maiorPrestigio, ultimoOver, reputacaoHistorica);
  const pesos = candidatos.map((candidato) => {
    const prestigio = obterPrestigioClube(obterClube(candidato.id));
    // Permanecer é uma opção real, mas um destino compatível pode vencer.
    let peso = Math.exp(
      Math.max(-2.2, Math.min(2.2, (prestigio - reputacao) / 20)),
    );
    if (candidato.id === clubeAtual) peso *= 1.25;
    if (candidato.id === clubeAlvo)
      peso *= jogadorTeveBomDesempenho(temporadas[temporadas.length - 1])
        ? 3.2
        : 1.15;
    return Math.max(0.1, peso);
  });
  return candidatos[sortearIndicePorPesos(pesos)].id;
}

function calcularChanceNaoRenovacao(clubeId, temporada) {
  const config = getConfig();
  const chanceInicial = Math.max(
    0,
    Math.min(1, Number(config.geral.chanceNaoRenovacaoInicial ?? 0.08)),
  );
  const clube = obterClube(clubeId);
  const forcaClube = Number(config.clubes?.potencias?.[clubeId]) || 60;
  const overall = Number(temporada?.overall) || 50;
  const jogos = Number(temporada?.jogosClube ?? temporada?.jogos) || 0;
  const participacoes =
    (Number(temporada?.golsClube ?? temporada?.gols) || 0) +
    (Number(temporada?.assistenciasClube ?? temporada?.assistencias) || 0);
  let chance = chanceInicial;

  // Mau desempenho individual: maior risco em clubes exigentes.
  if (overall < 60) chance += 0.28;
  else if (overall < 68) chance += 0.16;
  else if (overall < 74) chance += 0.07;
  if (
    jogos >= 15 &&
    participacoes / jogos < 0.18 &&
    !/GOL|Goleiro/i.test(temporada?.posicaoDetalhe || temporada?.posicao || "")
  )
    chance += 0.12;
  if (forcaClube >= 80 && overall < 75) chance += 0.08;

  // Em clubes fortes, a falta de conquistas continentais pesa como objetivo não cumprido.
  // Os nomes variam por liga, então a verificação usa termos comuns dos torneios continentais.
  const trofeus = Array.isArray(temporada?.trofeusColetivos)
    ? temporada.trofeusColetivos
    : [];
  const ganhouContinental = trofeus.some((nome) =>
    /champions|continental|libertadores|europa league|conference league|sul-americana|afc champions|caf champions/i.test(
      String(nome),
    ),
  );
  if (forcaClube >= 82 && !ganhouContinental) chance += 0.08;
  else if (forcaClube >= 65 && !ganhouContinental) chance += 0.04;

  return Math.max(0, Math.min(0.9, chance));
}

function clubeNaoRenovaContrato(clubeId, temporada) {
  return Math.random() < calcularChanceNaoRenovacao(clubeId, temporada);
}

let processamentoEmAndamento = false;

function mostrarNotificacaoFootMain(mensagem, tipo = "info") {
  let elemento = document.getElementById("notificacao-footmain");
  if (!elemento) {
    elemento = document.createElement("div");
    elemento.id = "notificacao-footmain";
    elemento.className = "notificacao-config notificacao-footmain";
    elemento.setAttribute("role", "status");
    elemento.setAttribute("aria-live", "polite");
    elemento.hidden = true;
    document.body.append(elemento);
  }
  elemento.textContent = mensagem;
  elemento.dataset.tipo = tipo;
  elemento.hidden = false;
  clearTimeout(mostrarNotificacaoFootMain._timer);
  mostrarNotificacaoFootMain._timer = setTimeout(() => {
    elemento.hidden = true;
  }, 6000);
}

function haTemporadaJogoAJogoEmAndamento() {
  try {
    const estadoJJA = JSON.parse(
      localStorage.getItem("footmain_jogo_a_jogo_carreira_v2") || "null",
    );
    return !!(
      estadoJJA &&
      estadoJJA.integrado &&
      !estadoJJA.salvaOficialmente &&
      Array.isArray(estadoJJA.partidas) &&
      Number(estadoJJA.rodada) < estadoJJA.partidas.length
    );
  } catch (erro) {
    console.error(
      "[FootMain] Não foi possível verificar o progresso jogo a jogo:",
      erro,
    );
    return false;
  }
}

async function gerar() {
  if (haTemporadaJogoAJogoEmAndamento()) {
    alert(
      "Conclua a temporada jogo a jogo antes de usar a simulação clássica. Assim, os resultados e os clubes não se misturam no Histórico.",
    );
    return;
  }
  if (processamentoEmAndamento) {
    return;
  }
  processamentoEmAndamento = true;

  try {
    const posicaoSelecionada = document.querySelector(
      'input[name="posicao"]:checked',
    );
    const resumoFinal = document.getElementById("resumo-final");

    if (!posicaoSelecionada) {
      alert("Selecione uma posição antes de gerar o jogador.");
      return;
    }

    const idadeInput = document.getElementById("idade");
    const nomeInput = document.getElementById("nome");
    const nacionalidadeInput = document.getElementById("nacionalidade");
    const nacionalidade = nacionalidadeInput ? nacionalidadeInput.value : "";
    const nome =
      normalizarNome(nomeInput ? nomeInput.value : "") || obterNomeAtual();
    const posicaoDetalhe = posicaoSelecionada.id.toUpperCase();
    const dadosPosicao = posicoes[categoriaPosicao(posicaoDetalhe)];
    const idadeLimite = obterIdadeLimite();
    const carreiraAtual = obterCarreiraAtual();
    const carreiraIdAnterior = carreiraAtual.id;
    const carreiraFinalizada = lerRanking().some(
      (carreira) => String(carreira.id) === String(carreiraAtual.id),
    );
    const idadeInformada = Number(idadeInput ? idadeInput.value : "") || 0;
    const idadeInicial =
      carreiraFinalizada && idadeInformada === carreiraAtual.idadeLimite
        ? getConfig().geral.idadeInicialPadrao
        : idadeInformada;
    const dadosValidos = validarDadosJogador({
      nome,
      idade: idadeInicial,
      idadeLimite,
      posicao: posicaoSelecionada.id,
      nacionalidade,
    });

    if (!dadosValidos.valido) {
      alert(dadosValidos.mensagem);
      return;
    }

    const historico = carreiraFinalizada
      ? []
      : obterHistoricoDaCarreira(nome, dadosPosicao);

    if (
      historico.length > 0 &&
      !posicaoCompativel(
        carreiraAtual,
        carreiraAtual.posicaoAtual || carreiraAtual.posicaoDetalhe || carreiraAtual.posicao,
        posicaoDetalhe,
        historico,
      )
    ) {
      alert("Escolha uma posição compatível com a atual. Goleiros não podem mudar para posições de linha.");
      return;
    }

    if (carreiraFinalizada) {
      carreiraAtual.id = gerarIdRanking();
      carreiraAtual.clube = "";
      carreiraAtual.subiuProfissional = false;
      carreiraAtual.clubeBaseDestinoPendente = "";
      reiniciarContratoCarreira(carreiraAtual);
      carreiraAtual.rompimentosContratoUsados = 0;
      carreiraAtual.aposentadoriaSelecao = false;
      carreiraAtual.aposentadoriaVoluntaria = false;
      delete carreiraAtual.potencial;
    }
    if (historico.length === 0) {
      carreiraAtual.clube = "";
      carreiraAtual.subiuProfissional = false;
      carreiraAtual.clubeBaseDestinoPendente = "";
      carreiraAtual.anosContratoRestantes = 0;
      carreiraAtual.posicaoInicial = posicaoDetalhe;
      carreiraAtual.posicaoAtual = posicaoDetalhe;
      carreiraAtual.posicaoDetalhe = posicaoDetalhe;
      carreiraAtual.historicoPosicoes = [];
      carreiraAtual.familiaridadePosicoes = { [posicaoDetalhe]: 100 };
      carreiraAtual.familiaridadePosicao = 100;
    }
    carreiraAtual.nome = nome;
    carreiraAtual.idadeLimite = idadeLimite;
    carreiraAtual.nacionalidade = nacionalidade;
    if (historico.length) {
      atualizarConfiancaContrato(carreiraAtual, historico[historico.length - 1]);
      if (carreiraAtual.rescisaoPeloClube) {
        alert("Seu clube rescindiu o contrato por falta de confiança. Você precisa buscar outro clube.");
        carreiraAtual.rescisaoPeloClube = false;
      }
    }
    if (
      !carreiraAtual.subiuProfissional &&
      !obterBasesDaNacionalidade(nacionalidade).some(
        (base) => base.id === carreiraAtual.baseClube,
      )
    ) {
      alert(
        "Selecione uma base da nacionalidade escolhida antes de simular a carreira.",
      );
      return;
    }
    const idade =
      historico.length === 0
        ? dadosValidos.idade
        : (Number(historico[historico.length - 1].idade) || 0) + 1;
    const ano = proximoAno(historico);
    const clubeAtual =
      obterClube(historico[historico.length - 1]?.clube)?.id ||
      carreiraAtual.clube;
    const temporadaInicial =
      historico.length === 0 ||
      !obterClube(clubeAtual) ||
      (carreiraAtual.subiuProfissional && ehClubeBase(clubeAtual));
    carreiraAtual.anosContratoRestantes = Math.min(
      carreiraAtual.anosContratoRestantes,
      obterLimiteDuracaoContrato(idade, idadeLimite),
    );

    if (idade > idadeLimite) {
      mostrarResumoFinal(
        nome,
        idadeLimite,
        ano,
        historico,
        POSICOES_CAMPO[posicaoDetalhe]?.nome || dadosPosicao.nome,
      );
      return;
    }

    let contratoEscolhido;
    if (!temporadaInicial && carreiraAtual.anosContratoRestantes > 0) {
      const acaoContrato = await escolherAcaoContrato(
        clubeAtual,
        carreiraAtual.anosContratoRestantes,
      );
      if (!acaoContrato) return;

      contratoEscolhido =
        acaoContrato === "manter"
          ? {
              clube: clubeAtual,
              anosContrato: carreiraAtual.anosContratoRestantes,
              rompeContrato: false,
            }
          : await escolherContratoParaTemporada(
              clubeAtual,
              temporadaInicial,
              idade,
              idadeLimite,
              carreiraAtual,
            );
    } else {
      contratoEscolhido = await escolherContratoParaTemporada(
        clubeAtual,
        temporadaInicial,
        idade,
        idadeLimite,
        carreiraAtual,
      );
    }
    if (!contratoEscolhido) return;

    if (!atualizarPosicaoCarreira(carreiraAtual, posicaoDetalhe, ano, historico)) {
      alert("Essa mudança de posição não é compatível com a função atual do jogador.");
      return;
    }
    if (!salvarCarreiraAtual(carreiraAtual)) {
      throw new Error("Não foi possível salvar a posição atualizada da carreira.");
    }

    const clubeAnteriorContrato = clubeAtual || carreiraAtual.clube;
    carreiraAtual.clube = contratoEscolhido.clube;
    if (
      carreiraAtual.clubeRecusouRenovacao &&
      contratoEscolhido.clube !== carreiraAtual.clubeRecusouRenovacao
    ) {
      delete carreiraAtual.clubeRecusouRenovacao;
    }
    if (contratoEscolhido.objetivosContrato) {
      carreiraAtual.objetivosContrato = normalizarObjetivosContrato(
        contratoEscolhido.objetivosContrato,
      );
    }
    if (contratoEscolhido.clube !== clubeAnteriorContrato) {
      carreiraAtual.confiancaClube = 5;
      carreiraAtual.rescisaoPeloClube = false;
    }
    if (ehClubeBase(contratoEscolhido.clube))
      carreiraAtual.baseClube = contratoEscolhido.clube;
    carreiraAtual.anosContratoRestantes = Math.max(
      0,
      contratoEscolhido.anosContrato - 1,
    );
    if (contratoEscolhido.rompeContrato) {
      carreiraAtual.rompimentosContratoUsados += 1;
    }
    if (!salvarCarreiraAtual(carreiraAtual)) {
      throw new Error("Não foi possível salvar o contrato da carreira.");
    }
    if (resumoFinal) {
      resumoFinal.hidden = true;
    }
    const resultados = document.getElementById("resultados");
    if (resultados) {
      resultados.hidden = false;
    }
    if (!carreiraFinalizada) {
      await perguntarAposentadoriaSelecao(idade);
    }
    await mostrarCarregamentoFootMain("Gerando a temporada...");
    const temporada = criarTemporada(
      nome,
      idade,
      ano,
      posicaoSelecionada.id,
      historico,
      nacionalidade,
      contratoEscolhido.clube,
    );
    aplicarBonusDesempenhoTemporada(temporada, carreiraAtual);
    ocultarCarregamentoFootMain();
    temporada.base = ehClubeBase(contratoEscolhido.clube);
    if (temporada.base)
      temporada.campeaoCopinha = temporada.trofeusColetivos.includes("Copinha");
    const destaqueBase =
      !carreiraAtual.subiuProfissional &&
      jogadorMerecePromocaoDaBase(temporada);
    const promovidoAgora =
      destaqueBase &&
      (await perguntarPromocaoDaBase(
        temporada,
        obterClube(contratoEscolhido.clube),
      ));
    if (promovidoAgora) carreiraAtual.subiuProfissional = true;
    let aposentarPorLimiteBase = false;
    if (!promovidoAgora && temporada.base && idade >= 20) {
      const clubeDestino = sortearClubeFracoDaLigaDaBase(temporada.clube);
      const decisao = await perguntarDestinoOuAposentadoriaBase(
        temporada,
        clubeDestino,
      );
      if (decisao === "destino" && clubeDestino) {
        carreiraAtual.clubeBaseDestinoPendente = clubeDestino.id;
      } else {
        aposentarPorLimiteBase = true;
      }
    }

    // Persistir o salário negociado
    if (
      contratoEscolhido.salarioProposto !== undefined &&
      contratoEscolhido.salarioProposto >= 0
    ) {
      carreiraAtual.salarioAtual = contratoEscolhido.salarioProposto;
    }

    // Calcular reputação, valor e salário da temporada
    const temporadasParaReputacao = [...historico, temporada];
    simularColetivasAutomaticasTemporada(temporada);
    temporada.reputacao = consolidarReputacaoTemporada(
      carreiraAtual,
      temporada,
    );
    temporada.anosContrato = carreiraAtual.anosContratoRestantes;
    temporada.valorMercado = temporada.base
      ? 0
      : calcularValorMercado(
          temporada.overall,
          idade,
          temporada.reputacao,
          temporada.anosContrato,
        );
    temporada.salario = temporada.base
      ? 0
      : carreiraAtual.salarioAtual ||
        calcularSalario(
          temporada.valorMercado,
          temporada.reputacao,
          contratoEscolhido.clube,
        );
    if (temporada.base) carreiraAtual.salarioAtual = 0;

    concluirTemporadaPosicao(carreiraAtual, temporada);

    // Salvar contrato + salário na carreira ANTES de renderizar
    if (!salvarCarreiraAtual(carreiraAtual)) {
      throw new Error("Não foi possível salvar o estado da carreira.");
    }
    const historicoAtualizado = [...historico, temporada];

    // Salvar histórico ANTES de atualizar UI (para que lerHistoricoAtiva veja a nova temporada)
    const historicoDeOutrasCarreiras = lerHistorico().filter(
      (temporadaSalva) =>
        temporadaSalva.carreiraId !== carreiraIdAnterior &&
        temporadaSalva.carreiraId !== carreiraAtual.id,
    );
    salvarHistorico([...historicoDeOutrasCarreiras, ...historicoAtualizado]);

    // Agora atualizar a UI
    document.getElementById("nome").value = nome;
    document.getElementById("idade").value = idade;
    atualizarResumoJogador(
      nome,
      idade,
      ano,
      nacionalidade,
      contratoEscolhido.clube,
    );
    document.getElementById("jogos").textContent = temporada.jogos;
    document.getElementById("gols").textContent = temporada.gols;
    document.getElementById("assi").textContent = temporada.assistencias;
    atualizarDivisaoEstatisticasTemporada(temporada);
    document.getElementById("prem").textContent = contarPremios(temporada);
    atualizarVisibilidadeEstatisticasTemporada();
    atualizarTitulosResultados(temporada);
    atualizarMercadoResultados(temporada);

    renderHistorico();
    renderAtributos(temporada);
    // Lesão gravíssima encerra a carreira imediatamente.
    if (temporada.lesaoCarreira) {
      const posicaoNome =
        POSICOES_CAMPO[posicaoDetalhe]?.nome || dadosPosicao.nome;
      mostrarResumoFinal(
        nome,
        idadeLimite,
        ano,
        historicoAtualizado,
        posicaoNome,
      );
      alert(
        `💔 ${nome} sofreu uma lesão gravíssima e precisou encerrar a carreira aos ${idade} anos.`,
      );
    }
    if (aposentarPorLimiteBase) await aposentarVoluntariamente(true);
  } catch (erro) {
    console.error("[FootMain] Erro em gerar():", erro);
    const detalhe =
      erro instanceof Error && erro.message ? `: ${erro.message}` : "";
    mostrarNotificacaoFootMain(
      `Não foi possível gerar a temporada${detalhe}`,
      "erro",
    );
  } finally {
    ocultarCarregamentoFootMain();
    processamentoEmAndamento = false;
  }
}

function atualizarTitulosResultados(temporada, emAndamento = false) {
  const anoElemento = document.getElementById("ano-titulos-resultados");
  const coletivosElemento = document.getElementById(
    "titulos-coletivos-resultados",
  );
  const individuaisElemento = document.getElementById(
    "titulos-individuais-resultados",
  );
  if (!anoElemento || !coletivosElemento || !individuaisElemento) return;
  const titulosPainel = document.getElementById("titulos-resultados");
  const coletivosLinha = coletivosElemento.closest("p");
  const individuaisLinha = individuaisElemento.closest("p");

  if (!temporada) {
    anoElemento.textContent = "Títulos da temporada";
    coletivosElemento.textContent = "Nenhum";
    individuaisElemento.textContent = "Nenhum";
    if (coletivosLinha) coletivosLinha.hidden = true;
    if (individuaisLinha) individuaisLinha.hidden = true;
    if (titulosPainel) titulosPainel.hidden = true;
    atualizarVisibilidadeDetalhesResultados();
    return;
  }

  const coletivos = mapearTrofeusTemporada(temporada, "trofeusColetivos");
  const individuais = mapearTrofeusTemporada(temporada, "trofeusIndividuais");
  anoElemento.textContent = `Títulos da temporada ${temporada.ano}`;
  coletivosElemento.textContent = coletivos.length
    ? coletivos.join(", ")
    : "Nenhum";
  individuaisElemento.textContent = individuais.length
    ? individuais.join(", ")
    : "Nenhum";
  if (coletivosLinha)
    coletivosLinha.hidden = !emAndamento && coletivos.length === 0;
  if (individuaisLinha)
    individuaisLinha.hidden = !emAndamento && individuais.length === 0;
  if (titulosPainel)
    titulosPainel.hidden =
      !emAndamento && coletivos.length === 0 && individuais.length === 0;
  atualizarVisibilidadeDetalhesResultados();
}

function atualizarVisibilidadeEstatisticasTemporada() {
  document
    .querySelectorAll("#resultados .resultado-estatistica")
    .forEach((cartao) => {
      const valorTexto = cartao.querySelector("strong")?.textContent.trim();
      const valor = Number(valorTexto);
      cartao.hidden = !Number.isFinite(valor);
    });
}

function atualizarDivisaoEstatisticasTemporada(temporada) {
  const metricas = [
    { id: "jogos", total: "jogos", clube: "jogosClube", selecao: "jogosSelecao" },
    { id: "gols", total: "gols", clube: "golsClube", selecao: "golsSelecao" },
    { id: "assistencias", total: "assistencias", clube: "assistenciasClube", selecao: "assistenciasSelecao" },
  ];
  metricas.forEach((metrica) => {
    const total = Number(temporada?.[metrica.total]) || 0;
    const selecao = Number(temporada?.[metrica.selecao]) || 0;
    const clube = temporada?.[metrica.clube] != null
      ? Number(temporada[metrica.clube]) || 0
      : Math.max(0, total - selecao);
    const valorClube = document.getElementById(`desempenho-${metrica.id}-clube`);
    const valorSelecao = document.getElementById(`desempenho-${metrica.id}-selecao`);
    if (valorClube) valorClube.textContent = `🏟️ Clube: ${clube}`;
    if (valorSelecao) {
      valorSelecao.textContent = `🌍 Seleção: ${selecao}`;
      valorSelecao.classList.toggle("stat-sub-item--vazio", selecao === 0);
    }
  });
}

function atualizarVisibilidadeDetalhesResultados() {
  const detalhes = document.querySelector("#resultados .resultado-detalhes");
  if (detalhes)
    detalhes.hidden = [...detalhes.children].every((item) => item.hidden);
}

async function simularTudo() {
  if (haTemporadaJogoAJogoEmAndamento()) {
    alert(
      "Conclua a temporada jogo a jogo antes de usar a simulação clássica. Assim, os resultados e os clubes não se misturam no Histórico.",
    );
    return;
  }
  if (processamentoEmAndamento) {
    return;
  }
  processamentoEmAndamento = true;

  try {
    const posicaoSelecionada = document.querySelector(
      'input[name="posicao"]:checked',
    );
    const resumoFinal = document.getElementById("resumo-final");

    if (!posicaoSelecionada) {
      alert("Selecione uma posição antes de simular a carreira completa.");
      return;
    }

    const nomeInput = document.getElementById("nome");
    const nacionalidadeInput = document.getElementById("nacionalidade");
    const nacionalidade = nacionalidadeInput ? nacionalidadeInput.value : "";
    const nome =
      normalizarNome(nomeInput ? nomeInput.value : "") || obterNomeAtual();
    const posicaoDetalhe = posicaoSelecionada.id.toUpperCase();
    const dadosPosicao = posicoes[categoriaPosicao(posicaoDetalhe)];
    const idadeLimite = obterIdadeLimite();
    const idadeInicial = Number(document.getElementById("idade").value) || 0;
    const dadosValidos = validarDadosJogador({
      nome,
      idade: idadeInicial,
      idadeLimite,
      posicao: posicaoSelecionada.id,
      nacionalidade,
    });

    if (!dadosValidos.valido) {
      alert(dadosValidos.mensagem);
      return;
    }

    await mostrarCarregamentoFootMain("Simulando a carreira completa...");

    if (resumoFinal) resumoFinal.hidden = true;

    const carreiraAtual = obterCarreiraAtual();
    carreiraAtual.nome = nome;
    carreiraAtual.idadeLimite = idadeLimite;
    carreiraAtual.nacionalidade = nacionalidade;
    // Uma carreira que já está no ranking foi finalizada. Nunca reutilizamos
    // seu ID ao iniciar outra, mesmo que o nome do jogador seja igual.
    const carreiraFinalizada = lerRanking().some(
      (carreira) => String(carreira.id) === String(carreiraAtual.id),
    );
    if (carreiraFinalizada) {
      carreiraAtual.id = gerarIdRanking();
      carreiraAtual.clube = "";
      carreiraAtual.subiuProfissional = false;
      carreiraAtual.clubeBaseDestinoPendente = "";
      carreiraAtual.anosContratoRestantes = 0;
      carreiraAtual.rompimentosContratoUsados = 0;
      carreiraAtual.aposentadoriaSelecao = false;
      carreiraAtual.aposentadoriaVoluntaria = false;
      delete carreiraAtual.potencial;
    }
    if (
      !carreiraAtual.subiuProfissional &&
      !obterBasesDaNacionalidade(nacionalidade).some(
        (base) => base.id === carreiraAtual.baseClube,
      )
    ) {
      alert(
        "Selecione uma base da nacionalidade escolhida antes de simular a carreira completa.",
      );
      return;
    }

    // Se "gerar" já criou temporadas para esta carreira, continuamos dela.
    // Caso contrário, iniciamos uma carreira nova e isolada.
    const historicoCompleto = lerHistorico();
    let historico = carreiraFinalizada
      ? []
      : obterHistoricoDaCarreira(nome, dadosPosicao);
    const continuandoCarreira = historico.length > 0;

    if (
      continuandoCarreira &&
      !posicaoCompativel(
        carreiraAtual,
        carreiraAtual.posicaoAtual || carreiraAtual.posicaoDetalhe || carreiraAtual.posicao,
        posicaoDetalhe,
        historico,
      )
    ) {
      alert("Escolha uma posição compatível com a atual. Goleiros não podem mudar para posições de linha.");
      return;
    }

    if (!continuandoCarreira) {
      historico = [];
      carreiraAtual.clube = "";
      carreiraAtual.subiuProfissional = false;
      carreiraAtual.clubeBaseDestinoPendente = "";
      reiniciarContratoCarreira(carreiraAtual);
      carreiraAtual.posicaoInicial = posicaoDetalhe;
      carreiraAtual.posicaoAtual = posicaoDetalhe;
      carreiraAtual.posicaoDetalhe = posicaoDetalhe;
      carreiraAtual.posicao = obterNomePosicao(posicaoDetalhe);
      carreiraAtual.historicoPosicoes = [];
      carreiraAtual.familiaridadePosicoes = { [posicaoDetalhe]: 100 };
      carreiraAtual.familiaridadePosicao = 100;
    }

    let idade;
    let ano;
    let clubeAtual;
    let anosContratoRestantes = carreiraAtual.anosContratoRestantes;

    if (continuandoCarreira) {
      const ultimaTemporada = historico[historico.length - 1];
      idade = (Number(ultimaTemporada.idade) || 0) + 1;
      ano = proximoAno(historico);
      clubeAtual = ultimaTemporada.clube || carreiraAtual.clube;
      anosContratoRestantes = Math.min(
        anosContratoRestantes,
        obterLimiteDuracaoContrato(idade, idadeLimite),
      );
    } else {
      idade = dadosValidos.idade;
      ano = ANO_INICIAL;
      clubeAtual = "";
      anosContratoRestantes = 0;
    }

    if (idade <= idadeLimite) {
      if (!atualizarPosicaoCarreira(carreiraAtual, posicaoDetalhe, ano, historico)) {
        alert("Essa mudança de posição não é compatível com a função atual do jogador.");
        return;
      }
      if (!salvarCarreiraAtual(carreiraAtual)) {
        throw new Error("Não foi possível salvar a posição atualizada da carreira.");
      }
    }

    const totalTemporadasPrevistas = Math.max(1, idadeLimite - idade + 1);
    let temporadasSimuladas = 0;

    while (idade <= idadeLimite) {
      if (!carreiraAtual.subiuProfissional) {
        const bases = obterBasesDaNacionalidade(nacionalidade);
        if (!bases.length)
          throw new Error("Não há bases cadastradas para esta nacionalidade.");
        if (!ehClubeBase(clubeAtual)) {
          clubeAtual =
            bases.find((base) => base.id === carreiraAtual.baseClube)?.id ||
            bases[0].id;
        } else if (anosContratoRestantes <= 0) {
          clubeAtual = bases[Math.floor(Math.random() * bases.length)].id;
        }
        anosContratoRestantes = 1;
      } else if (!obterClube(clubeAtual) || ehClubeBase(clubeAtual)) {
        // Sem clube válido: sorteia um clube inicial (com viés do clube-alvo).
        clubeAtual = sortearClubeParaTemporada(
          "",
          true,
          carreiraAtual.clubeAlvo,
          historico,
        );
        anosContratoRestantes = obterDuracaoContrato(idade, idadeLimite);
      } else if (anosContratoRestantes <= 0) {
        // Ao vencer o contrato, o clube pode recusar a renovação se o desempenho/objetivos foram ruins.
        const ultimaTemporada = historico[historico.length - 1];
        const naoRenovou =
          ultimaTemporada &&
          clubeNaoRenovaContrato(clubeAtual, ultimaTemporada);
        if (naoRenovou) {
          const ofertas = sortearClubesParaCarreira(
            3,
            clubeAtual,
            carreiraAtual.clubeAlvo,
            historico,
          );
          const candidatos = ofertas.length
            ? ofertas
            : CLUBES.filter(
                (clube) => clube.tipo !== "base" && clube.id !== clubeAtual,
              );
          const alvo = obterClube(carreiraAtual.clubeAlvo);
          const alvoElegivel =
            alvo &&
            alvo.id !== clubeAtual &&
            candidatos.some((clube) => clube.id === alvo.id);
          clubeAtual =
            alvoElegivel &&
            jogadorTeveBomDesempenho(ultimaTemporada) &&
            Math.random() < 0.6
              ? alvo.id
              : candidatos[Math.floor(Math.random() * candidatos.length)].id;
        } else {
          // Renovar continua sendo uma opção, mas não é garantido que o jogador fique.
          clubeAtual = sortearClubeParaTemporada(
            clubeAtual,
            false,
            carreiraAtual.clubeAlvo,
            historico,
          );
        }
        anosContratoRestantes = obterDuracaoContrato(idade, idadeLimite);
      }
      const temporada = medirEtapaFootMain("temporada_completa", () =>
        criarTemporada(
          nome,
          idade,
          ano,
          posicaoSelecionada.id,
          historico,
          nacionalidade,
          clubeAtual,
        ),
      );
      aplicarBonusDesempenhoTemporada(temporada, carreiraAtual);
      temporada.base = ehClubeBase(clubeAtual);
      temporada.campeaoCopinha =
        temporada.base && temporada.trofeusColetivos.includes("Copinha");
      const temporadasParaReputacao = [...historico, temporada];
      simularColetivasAutomaticasTemporada(temporada);
      temporada.reputacao = consolidarReputacaoTemporada(
        carreiraAtual,
        temporada,
      );
      temporada.anosContrato = anosContratoRestantes;
      temporada.valorMercado = calcularValorMercado(
        temporada.overall,
        idade,
        temporada.reputacao,
        anosContratoRestantes,
      );
      temporada.salario = calcularSalario(
        temporada.valorMercado,
        temporada.reputacao,
        clubeAtual,
      );
      if (temporada.base) {
        temporada.valorMercado = 0;
        temporada.salario = 0;
      }
      carreiraAtual.salarioAtual = temporada.salario;
      historico.push(temporada);
      concluirTemporadaPosicao(carreiraAtual, temporada);
      salvarCarreiraAtual(carreiraAtual);
      temporadasSimuladas += 1;
      atualizarCarregamentoFootMain(
        `Simulando a carreira completa... (${temporadasSimuladas}/${totalTemporadasPrevistas} temporadas)`,
      );
      await cederControleFootMain();

      // Lesão gravíssima encerra a carreira imediatamente.
      if (temporada.lesaoCarreira) {
        break;
      }

      const destaqueBase =
        !carreiraAtual.subiuProfissional &&
        jogadorMerecePromocaoDaBase(temporada);
      const aceitouPromocao = destaqueBase;
      anosContratoRestantes = Math.max(0, anosContratoRestantes - 1);
      if (aceitouPromocao) {
        carreiraAtual.subiuProfissional = true;
        const clubeBase = obterClube(clubeAtual);
        clubeAtual =
          clubeBase?.clubePrincipal ||
          sortearClubeParaTemporada(
            "",
            true,
            carreiraAtual.clubeAlvo,
            historico,
          );
        anosContratoRestantes = obterDuracaoContrato(idade + 1, idadeLimite);
      } else if (temporada.base && idade >= 20) {
        const clubeDestino = sortearClubeFracoDaLigaDaBase(temporada.clube);
        if (clubeDestino) {
          carreiraAtual.subiuProfissional = true;
          clubeAtual = clubeDestino.id;
          anosContratoRestantes = obterDuracaoContrato(idade + 1, idadeLimite);
        }
      }
      if (temporada.base) carreiraAtual.baseClube = temporada.clube;
      idade = Number(historico[historico.length - 1].idade) + 1;
      ano = proximoAno(historico);

      // Aposentadoria automática da seleção aos X anos na simulação completa
      if (
        idade >= (getConfig().geral.idadeAposentadoriaSelecao || 32) &&
        !carreiraAtual.aposentadoriaSelecao
      ) {
        carreiraAtual.aposentadoriaSelecao = true;
        salvarCarreiraAtual(carreiraAtual);
      }
    }

    if (historico.length > 0) {
      const ultimaTemporada = historico[historico.length - 1];
      const idadeUltima = Number(ultimaTemporada.idade) || 0;
      carreiraAtual.clube = ultimaTemporada.clube;
      carreiraAtual.anosContratoRestantes = anosContratoRestantes;
      if (!salvarCarreiraAtual(carreiraAtual)) {
        throw new Error("Não foi possível salvar o estado final do contrato.");
      }
      document.getElementById("idade").value = idadeUltima;
      atualizarResumoJogador(
        nome,
        idadeUltima,
        ano,
        nacionalidade,
        ultimaTemporada.clube,
      );
    }

    // Substitui apenas as temporadas da carreira atual e preserva as outras.
    const historicoDeOutrasCarreiras = lerHistorico().filter(
      (temporada) => temporada.carreiraId !== carreiraAtual.id,
    );
    medirEtapaFootMain("salvamento_historico", () =>
      salvarHistorico([...historicoDeOutrasCarreiras, ...historico]),
    );
    medirEtapaFootMain("renderizacao_historico", () => renderHistorico());
    const ultimaTemporadaSimulada = historico[historico.length - 1] || null;
    medirEtapaFootMain("renderizacao_interface", () => {
      renderAtributos(ultimaTemporadaSimulada);
      atualizarTitulosResultados(ultimaTemporadaSimulada);
      atualizarMercadoResultados(ultimaTemporadaSimulada);
      mostrarResumoFinal(
        nome,
        idadeLimite,
        ano,
        historico,
        POSICOES_CAMPO[posicaoDetalhe]?.nome || dadosPosicao.nome,
      );
    });
  } catch (erro) {
    console.error("[FootMain] Erro em simularTudo():", erro);
    alert(
      "Ocorreu um erro ao simular a carreira. Veja o console (F12) para detalhes.",
    );
  } finally {
    ocultarCarregamentoFootMain();
    processamentoEmAndamento = false;
  }
}

async function limparHistorico() {
  const historico = lerHistorico();

  if (historico.length === 0) {
    await confirmarAcao("Não há histórico para limpar.", "Nada para apagar");
    return;
  }

  const confirmado = await confirmarAcao(
    "Tem certeza que deseja limpar TODO o histórico de temporadas?\n\nEsta ação não pode ser desfeita.",
    "Limpar histórico",
  );

  if (!confirmado) {
    return;
  }

  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(STORAGE_KEY_CARREIRA_ATUAL);
  cacheHistoricoRaw = undefined;
  cacheHistoricoNormalizado = null;
  invalidarCacheRecordes();
  document.getElementById("nome").value = "";
  document.getElementById("idade").value = String(
    getConfig().geral.idadeInicialPadrao ?? 18,
  );
  document.getElementById("idade-limite").value = IDADE_LIMITE_PADRAO;
  const nacionalidadeInput = document.getElementById("nacionalidade");
  if (nacionalidadeInput) nacionalidadeInput.value = "";
  const baseClubeInput = document.getElementById("base-clube");
  if (baseClubeInput) {
    baseClubeInput.innerHTML =
      '<option value="">Escolha a nacionalidade primeiro</option>';
    baseClubeInput.disabled = true;
  }
  const resumoFinal = document.getElementById("resumo-final");
  if (resumoFinal) resumoFinal.hidden = true;
  const resultados = document.getElementById("resultados");
  if (resultados) resultados.hidden = false;
  atualizarResumoJogador("Jogador", 0, ANO_INICIAL);
  renderHistorico();
}

async function limparRanking() {
  const ranking = lerRanking();

  if (ranking.length === 0) {
    await confirmarAcao(
      "Não há carreiras no ranking para limpar.",
      "Nada para apagar",
    );
    return;
  }

  const confirmado = await confirmarAcao(
    "Tem certeza que deseja limpar TODO o ranking de carreiras?\n\nEsta ação não pode ser desfeita.",
    "Limpar ranking",
  );

  if (!confirmado) {
    return;
  }

  localStorage.removeItem(STORAGE_KEY_RANKING);
  invalidarCacheRecordes();
  renderRanking();
}

function gerarGraficoComparacao(ta, tb) {
  const anos = [
    ...new Set(
      [...ta, ...tb].map((t) => Number(t.ano)).filter(Number.isFinite),
    ),
  ].sort((a, b) => a - b);
  if (!anos.length)
    return "<p>Sem dados de temporadas para desenhar o gráfico.</p>";
  const W = 600,
    H = 220,
    P = 32,
    minA = anos[0],
    maxA = anos[anos.length - 1],
    x = (a) =>
      P + (maxA === minA ? 0.5 : (a - minA) / (maxA - minA)) * (W - 2 * P),
    y = (o) =>
      H -
      P -
      ((Math.max(30, Math.min(99, Number(o) || 30)) - 30) / 69) * (H - 2 * P);
  const path = (ts) =>
    ts.map((t) => `${x(Number(t.ano))},${y(t.overall)}`).join(" ");
  return `<svg class="grafico-comparacao" viewBox="0 0 ${W} ${H}" role="img" aria-label="Evolução do overall das duas carreiras"><line x1="${P}" y1="${H - P}" x2="${W - P}" y2="${H - P}" stroke="currentColor" opacity=".35"/><line x1="${P}" y1="${P}" x2="${P}" y2="${H - P}" stroke="currentColor" opacity=".35"/><polyline points="${path(ta)}" fill="none" stroke="#22c55e" stroke-width="3"/><polyline points="${path(tb)}" fill="none" stroke="#60a5fa" stroke-width="3"/><text x="${P}" y="${H - 8}" fill="currentColor" font-size="11">${minA}</text><text x="${W - P}" y="${H - 8}" text-anchor="end" fill="currentColor" font-size="11">${maxA}</text></svg><p><span style="color:#22c55e">●</span> Carreira A &nbsp; <span style="color:#60a5fa">●</span> Carreira B</p>`;
}
function renderComparacao(carreiraA, carreiraB) {
  const out = document.getElementById("resultado-comparacao");
  if (!out || !carreiraA || !carreiraB) {
    if (out)
      out.innerHTML = "<p>Salve pelo menos duas carreiras para comparar.</p>";
    return;
  }
  const a = obterMetricasCarreira(carreiraA),
    b = obterMetricasCarreira(carreiraB),
    ta = obterTemporadasDaCarreira(carreiraA),
    tb = obterTemporadasDaCarreira(carreiraB);
  const linhas = [
    ["Posição", carreiraA.posicao, carreiraB.posicao, true],
    [
      "Seleção",
      SELECOES.find((s) => s.id === carreiraA.nacionalidade)?.nome || "—",
      SELECOES.find((s) => s.id === carreiraB.nacionalidade)?.nome || "—",
      true,
    ],
    ["Jogos", a.jogos, b.jogos],
    ["Gols", a.gols, b.gols],
    ["Assistências", a.assistencias, b.assistencias],
    ["Hat-tricks", a.hatTricks, b.hatTricks],
    ["MOTM", a.motmTotal, b.motmTotal],
    ["Jogos pela seleção", a.caps, b.caps],
    ["Gols pela seleção", a.golsSelecao, b.golsSelecao],
    ["Títulos coletivos", a.titulosColetivos, b.titulosColetivos],
    ["Títulos individuais", a.titulosIndividuais, b.titulosIndividuais],
    ["Maior Over", a.maiorOver, b.maiorOver],
    ["Temporadas", a.temporadas, b.temporadas],
    ["Pontuação", a.pontuacao, b.pontuacao],
  ];
  const tabela = `<div class="tabela-comparacao"><table><thead><tr><th>Métrica</th><th>${escaparHTML(carreiraA.nome)}</th><th>${escaparHTML(carreiraB.nome)}</th></tr></thead><tbody>${linhas.map(([l, av, bv, txt]) => `<tr><th>${l}</th><td class="${!txt && Number(av) > Number(bv) ? "comparacao-vencedor" : ""}">${escaparHTML(av)}</td><td class="${!txt && Number(bv) > Number(av) ? "comparacao-vencedor" : ""}">${escaparHTML(bv)}</td></tr>`).join("")}</tbody></table></div>`;
  const anos = [
    ...new Set(
      ta
        .map((t) => Number(t.ano))
        .filter((ano) => tb.some((u) => Number(u.ano) === ano)),
    ),
  ].sort((x, y) => x - y);
  const comum = anos.length
    ? `<h3>Temporadas em comum</h3><div class="tabela-comparacao"><table><thead><tr><th>Ano</th><th>${escaparHTML(carreiraA.nome)} (gols / OVR)</th><th>${escaparHTML(carreiraB.nome)} (gols / OVR)</th></tr></thead><tbody>${anos
        .map((ano) => {
          const x = ta.find((t) => Number(t.ano) === ano),
            y = tb.find((t) => Number(t.ano) === ano);
          return `<tr><th>${ano}</th><td>${Number(x.gols) || 0} / ${Number(x.overall) || 0}</td><td>${Number(y.gols) || 0} / ${Number(y.overall) || 0}</td></tr>`;
        })
        .join("")}</tbody></table></div>`
    : "<p>As carreiras não têm temporadas em comum.</p>";
  out.innerHTML = `${tabela}<h3>Evolução do overall</h3>${gerarGraficoComparacao(ta, tb)}${comum}`;
}
function abrirModalComparacao() {
  const modal = document.getElementById("modal-comparacao"),
    sa = document.getElementById("comparacao-a"),
    sb = document.getElementById("comparacao-b");
  if (!modal || !sa || !sb) return;
  const carreiras = lerRanking();
  if (carreiras.length < 2) {
    alert(
      "Você precisa ter pelo menos duas carreiras no ranking para comparar.",
    );
    return;
  }
  const opts = carreiras
    .map(
      (c) =>
        `<option value="${escaparHTML(c.id)}">${escaparHTML(c.nome)} · ${escaparHTML(c.posicao || "")}</option>`,
    )
    .join("");
  sa.innerHTML = opts;
  sb.innerHTML = opts;
  if (carreiras.length > 1) sb.selectedIndex = 1;
  modal.hidden = false;
  renderComparacao(
    carreiras.find((c) => String(c.id) === sa.value),
    carreiras.find((c) => String(c.id) === sb.value),
  );
}
function configurarComparacao() {
  document
    .getElementById("abrir-comparacao")
    ?.addEventListener("click", abrirModalComparacao);
  document
    .getElementById("fechar-comparacao")
    ?.addEventListener("click", () => {
      document.getElementById("modal-comparacao").hidden = true;
    });
  for (const id of ["comparacao-a", "comparacao-b"])
    document.getElementById(id)?.addEventListener("change", () => {
      const cs = lerRanking();
      renderComparacao(
        cs.find(
          (c) => String(c.id) === document.getElementById("comparacao-a").value,
        ),
        cs.find(
          (c) => String(c.id) === document.getElementById("comparacao-b").value,
        ),
      );
    });
  document
    .getElementById("modal-comparacao")
    ?.addEventListener("click", (e) => {
      if (e.target.id === "modal-comparacao") e.currentTarget.hidden = true;
    });
}

async function aposentarVoluntariamente(jaConfirmada = false) {
  if (processamentoEmAndamento && !jaConfirmada) return;
  const carreira = obterCarreiraAtual();
  const carreiraFinalizada = lerRanking().some(
    (c) => String(c.id) === String(carreira.id),
  );
  if (carreiraFinalizada) {
    alert("Esta carreira já foi encerrada.");
    return;
  }

  const historico = lerHistoricoAtiva();
  if (historico.length === 0) {
    alert(
      "Você precisa ter ao menos uma temporada simulada para se aposentar.",
    );
    return;
  }
  const confirmado =
    jaConfirmada ||
    (await confirmarAcao(
      "Tem certeza que deseja encerrar sua carreira agora?\n\nVocê terá um jogo de despedida e sua carreira será registrada no ranking.",
      "Aposentadoria voluntária",
    ));
  if (!confirmado) return;

  processamentoEmAndamento = true;
  try {
    const carreira = obterCarreiraAtual();
    carreira.aposentadoriaVoluntaria = true;
    salvarCarreiraAtual(carreira);
    const ultima = historico[historico.length - 1];
    ultima.eventos = Array.isArray(ultima.eventos) ? ultima.eventos : [];
    ultima.eventos.push({ tipo: "aposentadoria-voluntaria", jogo: 0 });
    const outras = lerHistorico().filter((t) => t.carreiraId !== carreira.id);
    salvarHistorico([...outras, ...historico]);
    const posicaoNome = ultima.posicao || "Jogador";
    mostrarResumoFinal(
      ultima.nome,
      carreira.idadeLimite,
      Number(ultima.ano) || ANO_INICIAL,
      historico,
      posicaoNome,
      { voluntaria: true },
    );
  } finally {
    processamentoEmAndamento = false;
  }
}

async function perguntarAposentadoriaSelecao(idade) {
  const limite = getConfig().geral.idadeAposentadoriaSelecao || 32;
  if (Number(idade) !== Number(limite)) return false;
  const carreira = obterCarreiraAtual();
  if (carreira.aposentadoriaSelecao) return false;
  const historico = lerHistoricoAtiva();
  const foiConvocado = historico.some(
    (t) => t.convocado || Number(t.jogosSelecao) > 0,
  );
  if (!foiConvocado) return false;

  const continuar = await confirmarAcao(
    `Você completou ${idade} anos e já defendeu sua seleção.\n\nDeseja continuar defendendo a seleção nacional?\n\n(Confirmar = continuar · Cancelar = aposentar)`,
    "Continuar na seleção nacional?",
  );
  if (!continuar) {
    carreira.aposentadoriaSelecao = true;
    salvarCarreiraAtual(carreira);
    const ultima = historico[historico.length - 1];
    if (ultima) {
      ultima.eventos = Array.isArray(ultima.eventos) ? ultima.eventos : [];
      if (!ultima.eventos.some((e) => e.tipo === "aposentadoria-selecao")) {
        ultima.eventos.push({ tipo: "aposentadoria-selecao", jogo: 0 });
        const outras = lerHistorico().filter(
          (t) => t.carreiraId !== carreira.id,
        );
        salvarHistorico([...outras, ...historico]);
      }
    }
    alert("🏁 Você anunciou sua aposentadoria da seleção nacional.");
  }
  return !continuar;
}

function obterClubeDespedida(historico) {
  if (!historico || !historico.length) return "";
  const ultima = historico[historico.length - 1];
  return ultima.clube || "";
}

function atualizarMercadoResultados(temporada, emAndamento = false) {
  const repEl = document.getElementById("resultado-reputacao");
  const valorEl = document.getElementById("resultado-valor");
  const salarioEl = document.getElementById("resultado-salario");
  const variacaoEl = document.getElementById("resultado-variacao-reputacao");
  const mercadoPainel = document.getElementById("mercado-resultados");
  if (!repEl || !valorEl || !salarioEl) return;

  if (!temporada) {
    repEl.textContent = "-";
    if (variacaoEl) variacaoEl.textContent = "-";
    valorEl.textContent = "-";
    salarioEl.textContent = "-";
    [repEl, variacaoEl, valorEl, salarioEl].forEach((elemento) => {
      if (elemento) elemento.closest("div").hidden = true;
    });
    if (mercadoPainel) mercadoPainel.hidden = true;
    atualizarVisibilidadeDetalhesResultados();
    return;
  }
  const reputacao = Number(temporada.reputacao) || 0;
  repEl.textContent = reputacao;
  repEl.closest("div").hidden = !emAndamento && reputacao === 0;
  if (variacaoEl) {
    const variacao = Number(temporada.variacaoReputacao) || 0;
    variacaoEl.textContent = String(variacao);
    variacaoEl.closest("div").hidden = !emAndamento && variacao === 0;
  }
  const valorMercado = Number(temporada.valorMercado) || 0;
  valorEl.textContent = formatarValorCompacto(valorMercado);
  valorEl.closest("div").hidden = !emAndamento && valorMercado === 0;
  const salario = Number(temporada.salario) || 0;
  salarioEl.textContent = formatarValorCompacto(salario);
  salarioEl.closest("div").hidden = !emAndamento && salario === 0;
  if (mercadoPainel)
    mercadoPainel.hidden =
      !emAndamento &&
      [repEl, variacaoEl, valorEl, salarioEl].every(
        (elemento) => !elemento || elemento.closest("div").hidden,
      );
  atualizarVisibilidadeDetalhesResultados();
}

document.addEventListener("DOMContentLoaded", () => {
  configurarComparacao();

  aplicarConfiguracoes();

  const botaoLimpar = document.getElementById("limparHistorico");
  const botaoLimparRanking = document.getElementById("limparRanking");
  const listaRanking = document.getElementById("lista-ranking");
  const filtroRanking = document.getElementById("filtro-ranking");
  const filtroPosicaoRanking = document.getElementById(
    "filtro-posicao-ranking",
  );
  const filtroSelecaoRanking = document.getElementById(
    "filtro-selecao-ranking",
  );
  const filtroHistorico = document.getElementById("filtro-historico");
  const filtroCarreiraConquistas = document.getElementById(
    "filtro-carreira-conquistas",
  );
  const filtroCategoriaConquistas = document.getElementById(
    "filtro-categoria-conquistas",
  );
  document
    .querySelector("#historico details.secao-colapsavel")
    ?.addEventListener("toggle", (evento) => {
      if (evento.currentTarget.open) renderHistorico();
    });
  document
    .querySelector("#ranking details.secao-colapsavel")
    ?.addEventListener("toggle", (evento) => {
      if (evento.currentTarget.open) renderRanking();
    });
  document
    .querySelector("#conquistas details.secao-colapsavel")
    ?.addEventListener("toggle", (evento) => {
      if (evento.currentTarget.open) renderConquistas();
    });

  const campoIdade = document.getElementById("idade");
  const posicaoSelecionadaTexto = document.getElementById(
    "posicao-selecionada",
  );
  const atualizarPosicaoSelecionada = () => {
    const selecionada = document.querySelector(
      'input[name="posicao"]:checked, input[name^="posicao-profissional-"]:checked',
    );
    const carreira = obterCarreiraAtual();
    const temporadas = obterHistoricoDaCarreira(carreira.nome, {
      nome: POSICOES_CAMPO[carreira.posicaoAtual || carreira.posicaoDetalhe]?.nome ||
        POSICOES_CAMPO[selecionada?.id]?.nome || "Centroavante",
    });
    const posicaoAtual = normalizarPosicaoDetalhada(
      carreira.posicaoAtual || carreira.posicaoDetalhe || carreira.posicao,
    );
    const posicaoEscolhida = String(
      selecionada?.value || selecionada?.id || "",
    ).toUpperCase();
    const posicaoExibida =
      posicaoEscolhida ||
      posicaoAtual ||
      normalizarPosicaoDetalhada(
        carreira.posicaoClube || carreira.ultimaPosicaoEscolhida,
      );
    if (posicaoSelecionadaTexto) {
      if (selecionada?.name.startsWith("posicao-profissional-")) {
        const contexto = selecionada.name.endsWith("-selecao")
          ? "Seleção"
          : "Clube";
        posicaoSelecionadaTexto.textContent = `${contexto}: ${posicaoEscolhida} · ${POSICOES_CAMPO[posicaoEscolhida]?.nome || posicaoEscolhida}`;
      } else if (!posicaoExibida || !POSICOES_CAMPO[posicaoExibida]) {
        posicaoSelecionadaTexto.textContent = "Nenhuma posição selecionada";
      } else if (!selecionada || !temporadas.length || posicaoAtual === posicaoEscolhida) {
        posicaoSelecionadaTexto.textContent = `${posicaoExibida} · ${POSICOES_CAMPO[posicaoExibida].nome}`;
      } else if (
        posicaoCompativel(carreira, posicaoAtual, posicaoEscolhida, temporadas)
      ) {
        posicaoSelecionadaTexto.textContent = `Próxima temporada: ${selecionada.id} · familiaridade inicial 45%`;
      } else {
        posicaoSelecionadaTexto.textContent = "Essa posição não é compatível com a atual.";
      }
    }
    renderizarHistoricoPosicoes(carreira, temporadas);
  };
  document
    .querySelectorAll('input[name="posicao"]')
    .forEach((radio) =>
      radio.addEventListener("change", atualizarPosicaoSelecionada),
    );
  const carreiraParaIdade = obterCarreiraAtual();
  if (
    campoIdade &&
    (!campoIdade.value || campoIdade.value === "0") &&
    carreiraParaIdade.nome === "Jogador"
  ) {
    campoIdade.value = getConfig().geral.idadeInicialPadrao;
    atualizarResumoJogador(
      "Jogador",
      getConfig().geral.idadeInicialPadrao,
      ANO_INICIAL,
    );
  }

  atualizarPosicaoSelecionada();

  if (filtroCategoriaConquistas) {
    filtroCategoriaConquistas.addEventListener("change", renderConquistas);
  }

  if (filtroCarreiraConquistas) {
    filtroCarreiraConquistas.addEventListener("change", renderConquistas);
  }

  if (botaoLimpar) {
    botaoLimpar.addEventListener("click", limparHistorico);
  }

  if (botaoLimparRanking) {
    botaoLimparRanking.addEventListener("click", limparRanking);
  }

  if (filtroHistorico) {
    filtroHistorico.addEventListener("change", () => {
      paginaHistoricoAtual = 0;
      renderHistorico();
    });
  }

  if (filtroRanking) {
    filtroRanking.addEventListener("change", renderRanking);
  }

  if (filtroPosicaoRanking) {
    filtroPosicaoRanking.addEventListener("change", renderRanking);
  }

  if (filtroSelecaoRanking) {
    filtroSelecaoRanking.innerHTML =
      '<option value="">Todas as seleções</option>' +
      SELECOES.map(
        (selecao) =>
          `<option value="${escaparHTML(selecao.id)}">${escaparHTML(selecao.nome)}</option>`,
      ).join("");
    filtroSelecaoRanking.addEventListener("change", renderRanking);
  }

  if (listaRanking) {
    listaRanking.addEventListener("click", (evento) => {
      const botaoRemover = evento.target.closest(".remover-ranking");

      if (!botaoRemover) {
        return;
      }

      const { id } = botaoRemover.dataset;

      if (!id) {
        return;
      }

      removerItemRanking(id);
    });
  }

  const idadeLimiteInput = document.getElementById("idade-limite");
  if (idadeLimiteInput && !idadeLimiteInput.value) {
    idadeLimiteInput.value = IDADE_LIMITE_PADRAO;
  }

  const nacionalidadeInput = document.getElementById("nacionalidade");
  const baseClubeInput = document.getElementById("base-clube");
  const filtroRegiaoNacionalidade = document.getElementById(
    "filtro-regiao-nacionalidade",
  );
  const carreiraAtual = obterCarreiraAtual();
  const temporadasCarreiraAtual = lerHistorico().filter(
    (temporada) => temporada.carreiraId === carreiraAtual.id,
  );
  const carreiraEncerradaAtual = lerRanking().some(
    (carreira) => String(carreira.id) === String(carreiraAtual.id),
  );
  const baseBloqueada =
    temporadasCarreiraAtual.length > 0 && !carreiraEncerradaAtual;
  const clubeAlvoButton = document.getElementById("clube-alvo");
  const atualizarBotaoClubeAlvo = () => {
    const clubeAlvo = obterClube(obterCarreiraAtual().clubeAlvo);
    if (clubeAlvoButton) {
      clubeAlvoButton.textContent = clubeAlvo
        ? `Clube-alvo: ${clubeAlvo.nome}`
        : "Escolher clube-alvo";
    }
  };
  if (clubeAlvoButton) {
    clubeAlvoButton.addEventListener("click", async () => {
      if (processamentoEmAndamento) return;
      processamentoEmAndamento = true;
      try {
        const clubeAlvoAtual = obterCarreiraAtual().clubeAlvo;
        const clubeAlvo = await escolherClubeAlvo(clubeAlvoAtual);
        if (clubeAlvo === null) return;
        const carreiraAtualizada = obterCarreiraAtual();
        carreiraAtualizada.clubeAlvo = clubeAlvo;
        if (!salvarCarreiraAtual(carreiraAtualizada)) {
          throw new Error("Não foi possível salvar a carreira atual.");
        }
        atualizarBotaoClubeAlvo();
      } catch (erro) {
        console.error("[FootMain] Erro ao escolher o clube-alvo:", erro);
        alert(
          "Não foi possível escolher o clube-alvo. Veja o console (F12) para detalhes.",
        );
      } finally {
        processamentoEmAndamento = false;
      }
    });
  }
  atualizarBotaoClubeAlvo();
  if (nacionalidadeInput) {
    const regioes = [...new Set(SELECOES.map((selecao) => selecao.regiao))];
    if (filtroRegiaoNacionalidade) {
      filtroRegiaoNacionalidade.innerHTML =
        '<option value="">Todas as regiões</option>' +
        regioes
          .map(
            (regiao) =>
              `<option value="${regiao}">${escaparHTML(REGIOES_SELECOES[regiao] || regiao)}</option>`,
          )
          .join("");
    }
    const atualizarOpcoesNacionalidade = () => {
      const regiao = filtroRegiaoNacionalidade?.value || "";
      const nacionalidades = SELECOES.filter(
        (selecao) => !regiao || selecao.regiao === regiao,
      );
      const selecaoAtual = SELECOES.find(
        (selecao) => selecao.id === nacionalidadeInput.value,
      );
      if (
        selecaoAtual &&
        !nacionalidades.some((selecao) => selecao.id === selecaoAtual.id)
      ) {
        nacionalidades.unshift(selecaoAtual);
      }
      nacionalidadeInput.innerHTML =
        '<option value="">Selecione uma seleção</option>' +
        nacionalidades
          .map((selecao) => {
            const foraDaRegiao = regiao && selecao.regiao !== regiao;
            const nome = foraDaRegiao
              ? `${selecao.nome} (seleção atual)`
              : selecao.nome;
            return `<option value="${selecao.id}">${escaparHTML(nome)}</option>`;
          })
          .join("");
      // Reaplica a seleção atual após reconstruir as opções.
      nacionalidadeInput.value = selecaoAtual?.id || "";
      if (typeof configurarSeletoresEmModal === "function")
        configurarSeletoresEmModal();
    };
    atualizarOpcoesNacionalidade();
    nacionalidadeInput.value = carreiraAtual.nacionalidade;
    const atualizarOpcoesBase = (nacionalidade, baseSelecionada = "") => {
      if (!baseClubeInput) return;
      const bases = obterBasesDaNacionalidade(nacionalidade);
      baseClubeInput.innerHTML = bases.length
        ? '<option value="">Selecione uma base</option>' +
          bases
            .map(
              (base) =>
                `<option value="${base.id}">${escaparHTML(base.nome)}</option>`,
            )
            .join("")
        : '<option value="">Escolha a nacionalidade primeiro</option>';
      baseClubeInput.disabled = baseBloqueada || !bases.length;
      baseClubeInput.value = bases.some((base) => base.id === baseSelecionada)
        ? baseSelecionada
        : "";
      if (typeof configurarSeletoresEmModal === "function")
        configurarSeletoresEmModal();
    };
    atualizarOpcoesBase(carreiraAtual.nacionalidade, carreiraAtual.baseClube);
    if (filtroRegiaoNacionalidade) {
      filtroRegiaoNacionalidade.addEventListener(
        "change",
        atualizarOpcoesNacionalidade,
      );
    }
    nacionalidadeInput.addEventListener("change", () => {
      const carreiraAtualizada = obterCarreiraAtual();
      carreiraAtualizada.nacionalidade = nacionalidadeInput.value;
      const bases = obterBasesDaNacionalidade(nacionalidadeInput.value);
      if (!carreiraAtualizada.subiuProfissional || carreiraEncerradaAtual) {
        carreiraAtualizada.baseClube = baseBloqueada ? bases[0]?.id || "" : "";
      }
      atualizarOpcoesBase(
        nacionalidadeInput.value,
        carreiraAtualizada.baseClube,
      );
      salvarCarreiraAtual(carreiraAtualizada);
      atualizarResumoJogador(
        normalizarNome(carreiraAtualizada.nome) || "Jogador",
        Number(document.getElementById("idade").value) || 0,
        proximoAno(lerHistoricoAtiva()),
        nacionalidadeInput.value,
      );
    });
    baseClubeInput?.addEventListener("change", () => {
      const carreiraAtualizada = obterCarreiraAtual();
      carreiraAtualizada.baseClube = baseClubeInput.value;
      if (!salvarCarreiraAtual(carreiraAtualizada)) {
        mostrarNotificacaoFootMain(
          "Não foi possível salvar a base escolhida.",
          "erro",
        );
      }
    });
  }

  configurarSeletoresEmModal();

  const idadeInicial = Number(document.getElementById("idade").value) || 0;
  const nomeAtual = normalizarNome(carreiraAtual.nome) || "Jogador";
  document.getElementById("nome").value =
    nomeAtual === "Jogador" ? "" : nomeAtual;
  atualizarResumoJogador(
    nomeAtual === "Jogador" ? "Jogador" : nomeAtual,
    idadeInicial,
    ANO_INICIAL,
    carreiraAtual.nacionalidade,
    carreiraAtual.clube,
  );
  renderHistorico();
  renderRanking();
  const historicoInicialAtributos = lerHistoricoAtiva().sort(
    (a, b) => a.ano - b.ano,
  );
  const ultimaTemporadaInicial =
    historicoInicialAtributos[historicoInicialAtributos.length - 1] || null;
  renderAtributos(ultimaTemporadaInicial);
  atualizarTitulosResultados(ultimaTemporadaInicial);
  atualizarMercadoResultados(ultimaTemporadaInicial);
  atualizarVisibilidadeEstatisticasTemporada();
});
