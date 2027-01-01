/* FootMain — carreira principal jogo a jogo. */
(() => {
  "use strict";

  /* ============================================================
       CALENDÁRIO CENTRALIZADO — FootMain
       ============================================================ */

  const CALENDARIO_LIGAS = {
    // Europa — agosto a maio (atravessa o ano)
    "Premier League": { mesInicio: 8, mesFim: 5 },
    "La Liga": { mesInicio: 8, mesFim: 5 },
    "Serie A": { mesInicio: 8, mesFim: 5 },
    Bundesliga: { mesInicio: 8, mesFim: 5 },
    "Ligue 1": { mesInicio: 8, mesFim: 5 },
    "Primeira Liga": { mesInicio: 8, mesFim: 5 },
    Eredivisie: { mesInicio: 8, mesFim: 5 },
    "Süper Lig": { mesInicio: 8, mesFim: 5 },
    "Belgian Pro League": { mesInicio: 7, mesFim: 5 },
    "Scottish Premiership": { mesInicio: 8, mesFim: 5 },
    "Swiss Super League": { mesInicio: 7, mesFim: 5 },
    "Austrian Bundesliga": { mesInicio: 7, mesFim: 5 },
    "Russian Premier League": { mesInicio: 7, mesFim: 5 },
    "Ukrainian Premier League": { mesInicio: 7, mesFim: 5 },
    "Greek Super League": { mesInicio: 8, mesFim: 5 },

    // Brasil — abril a dezembro
    Brasileirão: { mesInicio: 4, mesFim: 12 },

    // Sul-americanas — fevereiro a novembro/dezembro
    "Argentine Primera División": { mesInicio: 1, mesFim: 12 },
    "Colombian Primera A": { mesInicio: 1, mesFim: 12 },
    "Chilean Primera División": { mesInicio: 2, mesFim: 11 },
    "Uruguayan Primera División": { mesInicio: 2, mesFim: 12 },
    "Ecuadorian Serie A": { mesInicio: 2, mesFim: 12 },
    "Paraguayan Primera División": { mesInicio: 1, mesFim: 12 },

    // Américas (EUA/México/Canadá) — fevereiro a dezembro
    MLS: { mesInicio: 2, mesFim: 12 },
    "Liga MX": { mesInicio: 1, mesFim: 12 },

    // Ásia — fevereiro a novembro/dezembro
    "Saudi Pro League": { mesInicio: 8, mesFim: 5 },
    "J1 League": { mesInicio: 2, mesFim: 12 },
    "K League 1": { mesInicio: 2, mesFim: 12 },
    "Chinese Super League": { mesInicio: 3, mesFim: 11 },

    // África — agosto a maio
    "Egyptian Premier League": { mesInicio: 8, mesFim: 5 },
    "South African Premier Division": { mesInicio: 8, mesFim: 5 },
    "Moroccan Botola": { mesInicio: 8, mesFim: 5 },

    // Oceania — outubro a maio
    "Australian A-League": { mesInicio: 10, mesFim: 5 },
  };

  const CALENDARIO_COPAS = {
    // Europa
    "Carabao Cup": { mesInicio: 8, mesFim: 2 },
    "Copa del Rey": { mesInicio: 10, mesFim: 4 },
    "Coppa Italia": { mesInicio: 8, mesFim: 5 },
    "DFB-Pokal": { mesInicio: 8, mesFim: 5 },
    "Coupe de France": { mesInicio: 11, mesFim: 5 },
    "Taça de Portugal": { mesInicio: 10, mesFim: 5 },
    "KNVB Beker": { mesInicio: 9, mesFim: 4 },
    "Türkiye Kupası": { mesInicio: 10, mesFim: 5 },
    "Belgian Cup": { mesInicio: 8, mesFim: 4 },
    "Scottish Cup": { mesInicio: 1, mesFim: 5 },
    "Schweizer Cup": { mesInicio: 8, mesFim: 5 },
    "ÖFB-Cup": { mesInicio: 7, mesFim: 5 },
    "Russian Cup": { mesInicio: 7, mesFim: 5 },
    "Ukrainian Cup": { mesInicio: 8, mesFim: 5 },
    "Greek Cup": { mesInicio: 9, mesFim: 5 },

    // Sul-americanas
    "Copa do Brasil": { mesInicio: 2, mesFim: 11 },
    "Copa Argentina": { mesInicio: 1, mesFim: 12 },
    "Copa Colombia": { mesInicio: 2, mesFim: 11 },
    "Copa Chile": { mesInicio: 4, mesFim: 11 },
    "Copa Uruguay": { mesInicio: 3, mesFim: 11 },
    "Copa Ecuador": { mesInicio: 3, mesFim: 11 },
    "Copa Paraguay": { mesInicio: 3, mesFim: 12 },

    // Outras
    "US Open Cup": { mesInicio: 3, mesFim: 9 },
    "Copa MX": { mesInicio: 1, mesFim: 12 },
    "King's Cup": { mesInicio: 9, mesFim: 5 },
    "Emperor's Cup": { mesInicio: 5, mesFim: 12 },
    "Korean FA Cup": { mesInicio: 3, mesFim: 12 },
    "Chinese FA Cup": { mesInicio: 3, mesFim: 11 },
    "Egypt Cup": { mesInicio: 9, mesFim: 6 },
    "Nedbank Cup": { mesInicio: 1, mesFim: 5 },
    "Coupe du Trône": { mesInicio: 8, mesFim: 11 },
    "Australia Cup": { mesInicio: 7, mesFim: 10 },

    // Estaduais brasileiros (jan-abr)
    Carioca: { mesInicio: 1, mesFim: 4 },
    Paulistão: { mesInicio: 1, mesFim: 4 },
    Gauchão: { mesInicio: 1, mesFim: 4 },
    Mineiro: { mesInicio: 1, mesFim: 4 },
    Baianão: { mesInicio: 1, mesFim: 4 },
    Pernambucano: { mesInicio: 1, mesFim: 4 },
    Cearense: { mesInicio: 1, mesFim: 4 },
  };

  const CALENDARIO_COMPETICOES = {
    // Torneios de seleção — concentrados
    "Copa do Mundo": {
      tipo: "concentrado",
      mesInicio: 6,
      diaInicio: 11,
      intervaloDias: 4,
    },
    Eurocopa: {
      tipo: "concentrado",
      mesInicio: 6,
      diaInicio: 14,
      intervaloDias: 4,
    },
    "Copa América": {
      tipo: "concentrado",
      mesInicio: 6,
      diaInicio: 20,
      intervaloDias: 4,
    },
    "Copa Ouro": {
      tipo: "concentrado",
      mesInicio: 6,
      diaInicio: 15,
      intervaloDias: 4,
    },
    "Copa das Nações Africanas": {
      tipo: "concentrado",
      mesInicio: 1,
      diaInicio: 9,
      intervaloDias: 4,
    },
    "Copa da Ásia": {
      tipo: "concentrado",
      mesInicio: 1,
      diaInicio: 12,
      intervaloDias: 4,
    },
    "Copa das Nações da OFC": {
      tipo: "concentrado",
      mesInicio: 6,
      diaInicio: 15,
      intervaloDias: 4,
    },
    Olimpíadas: {
      tipo: "concentrado",
      mesInicio: 7,
      diaInicio: 24,
      intervaloDias: 3,
    },
    "Mundial Sub-20": {
      tipo: "concentrado",
      mesInicio: 5,
      diaInicio: 20,
      intervaloDias: 3,
    },
    "Mundial Sub-17": {
      tipo: "concentrado",
      mesInicio: 10,
      diaInicio: 15,
      intervaloDias: 3,
    },
    "Copa do Mundo de Clubes": {
      tipo: "concentrado",
      mesInicio: 6,
      diaInicio: 15,
      intervaloDias: 4,
    },
    Intercontinental: {
      tipo: "concentrado",
      mesInicio: 12,
      diaInicio: 10,
      intervaloDias: 5,
    },
    "Supercopa Nacional": {
      tipo: "concentrado",
      mesInicio: 8,
      diaInicio: 10,
      intervaloDias: 2,
    },
    "Supercopa Continental": {
      tipo: "concentrado",
      mesInicio: 8,
      diaInicio: 12,
      intervaloDias: 2,
    },

    // Continentais europeias — setembro a maio
    "Champions League": {
      tipo: "continental",
      mesInicio: 9,
      mesFim: 5,
      fasesMeses: [9, 10, 11, 2, 3, 4, 5],
    },
    "Europa League": {
      tipo: "continental",
      mesInicio: 9,
      mesFim: 5,
      fasesMeses: [9, 10, 11, 2, 3, 4, 5],
    },
    "Conference League": {
      tipo: "continental",
      mesInicio: 9,
      mesFim: 5,
      fasesMeses: [9, 10, 11, 2, 3, 4, 5],
    },

    // Continentais sul-americanas — fevereiro a novembro
    Libertadores: {
      tipo: "continental",
      mesInicio: 2,
      mesFim: 11,
      fasesMeses: [2, 4, 5, 7, 8, 9, 11],
    },
    "Copa Sul-Americana": {
      tipo: "continental",
      mesInicio: 3,
      mesFim: 11,
      fasesMeses: [3, 4, 6, 7, 9, 10, 11],
    },

    // Outras continentais
    "CONCACAF Champions Cup": {
      tipo: "continental",
      mesInicio: 2,
      mesFim: 6,
      fasesMeses: [2, 3, 4, 5, 6],
    },
    "AFC Champions League": {
      tipo: "continental",
      mesInicio: 2,
      mesFim: 11,
      fasesMeses: [2, 4, 6, 8, 10, 11],
    },
    "AFC Champions League 2": {
      tipo: "continental",
      mesInicio: 2,
      mesFim: 11,
      fasesMeses: [2, 4, 6, 8, 10, 11],
    },
    "CAF Champions League": {
      tipo: "continental",
      mesInicio: 2,
      mesFim: 11,
      fasesMeses: [2, 4, 6, 8, 10, 11],
    },
    "CAF Confederation Cup": {
      tipo: "continental",
      mesInicio: 2,
      mesFim: 11,
      fasesMeses: [2, 4, 6, 8, 10, 11],
    },
  };

  const FASES_GRUPOS_SELECOES = {
    "Copa do Mundo": {
      regioes: [
        "africa",
        "americaNorte",
        "americaSul",
        "asia",
        "europa",
        "oceania",
      ],
      grupos: 12,
      timesPorGrupo: 4,
      classificadosPorGrupo: 2,
      melhoresTerceiros: 8,
      fasesMataMata: 5,
    },
    "Copa América": {
      regioes: ["americaSul", "americaNorte"],
      vagasPorRegiao: { americaSul: 10, americaNorte: 6 },
      grupos: 4,
      timesPorGrupo: 4,
      classificadosPorGrupo: 2,
      melhoresTerceiros: 0,
      fasesMataMata: 3,
    },
    Eurocopa: {
      regioes: ["europa"],
      vagasPorRegiao: { europa: 24 },
      grupos: 6,
      timesPorGrupo: 4,
      classificadosPorGrupo: 2,
      melhoresTerceiros: 4,
      fasesMataMata: 4,
    },
    "Copa Ouro": {
      regioes: ["americaNorte"],
      vagasPorRegiao: { americaNorte: 16 },
      grupos: 4,
      timesPorGrupo: 4,
      classificadosPorGrupo: 2,
      melhoresTerceiros: 0,
      fasesMataMata: 3,
    },
    "Copa das Nações Africanas": {
      regioes: ["africa"],
      vagasPorRegiao: { africa: 24 },
      grupos: 6,
      timesPorGrupo: 4,
      classificadosPorGrupo: 2,
      melhoresTerceiros: 4,
      fasesMataMata: 4,
    },
    "Copa da Ásia": {
      regioes: ["asia"],
      vagasPorRegiao: { asia: 24 },
      grupos: 6,
      timesPorGrupo: 4,
      classificadosPorGrupo: 2,
      melhoresTerceiros: 4,
      fasesMataMata: 4,
    },
    "Copa das Nações da OFC": {
      regioes: ["oceania"],
      vagasPorRegiao: { oceania: 8 },
      grupos: 2,
      timesPorGrupo: 4,
      classificadosPorGrupo: 2,
      melhoresTerceiros: 0,
      fasesMataMata: 2,
    },
    Olimpíadas: {
      regioes: [
        "africa",
        "americaNorte",
        "americaSul",
        "asia",
        "europa",
        "oceania",
      ],
      grupos: 4,
      timesPorGrupo: 4,
      classificadosPorGrupo: 2,
      melhoresTerceiros: 0,
      fasesMataMata: 3,
    },
    "Mundial Sub-20": {
      regioes: [
        "africa",
        "americaNorte",
        "americaSul",
        "asia",
        "europa",
        "oceania",
      ],
      grupos: 6,
      timesPorGrupo: 4,
      classificadosPorGrupo: 2,
      melhoresTerceiros: 4,
      fasesMataMata: 4,
    },
    "Mundial Sub-17": {
      regioes: [
        "africa",
        "americaNorte",
        "americaSul",
        "asia",
        "europa",
        "oceania",
      ],
      grupos: 12,
      timesPorGrupo: 4,
      classificadosPorGrupo: 2,
      melhoresTerceiros: 8,
      fasesMataMata: 5,
    },
  };

  FASES_GRUPOS_SELECOES["Eliminatórias da Copa do Mundo"] = {
    regioes: [
      "africa",
      "americaNorte",
      "americaSul",
      "asia",
      "europa",
      "oceania",
    ],
    grupos: 1,
    timesPorGrupo: 999,
    classificadosPorGrupo: 1,
    melhoresTerceiros: 0,
    fasesMataMata: 0,
    eliminatorias: true,
  };

  /* ============================================================
       LIGAS POR CONTINENTE
       ============================================================ */
  const LIGAS_AMERICA_SUL = [
    "Brasileirão",
    "Argentine Primera División",
    "Colombian Primera A",
    "Chilean Primera División",
    "Uruguayan Primera División",
    "Ecuadorian Serie A",
    "Paraguayan Primera División",
  ];

  const LIGAS_EUROPA = [
    "Premier League",
    "La Liga",
    "Serie A",
    "Bundesliga",
    "Ligue 1",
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

  const LIGAS_ASIA = [
    "Saudi Pro League",
    "J1 League",
    "K League 1",
    "Chinese Super League",
    "Australian A-League",
  ];

  const LIGAS_AFRICA = [
    "Egyptian Premier League",
    "South African Premier Division",
    "Moroccan Botola",
  ];

  const LIGAS_AMERICA_NORTE = ["MLS", "Liga MX"];

  /* ============================================================
       CONFIGURAÇÃO DE CADA COMPETIÇÃO CONTINENTAL
       formato: "grupos" (grupos de 4) | "fase-liga" (tabela única)
       torneioPrefixo: usado para gerar o torneioId único
       ============================================================ */
  const CONTINENTAL_CONFS = {
    // ===== AMÉRICA DO SUL =====
    Libertadores: {
      formato: "grupos",
      ligas: LIGAS_AMERICA_SUL,
      vagasPorLiga: {
        Brasileirão: 6,
        "Argentine Primera División": 6,
        "Colombian Primera A": 4,
        "Chilean Primera División": 4,
        "Uruguayan Primera División": 4,
        "Ecuadorian Serie A": 4,
        "Paraguayan Primera División": 4,
      },
      totalTimes: 32,
      grupos: 8,
      timesPorGrupo: 4,
      jogosGrupo: 6,
      classificadosPorGrupo: 2,
      totalFasesMataMata: 4,
      torneioPrefixo: "sa",
    },
    "Copa Sul-Americana": {
      formato: "grupos",
      ligas: LIGAS_AMERICA_SUL,
      vagasPorLiga: {
        Brasileirão: 6,
        "Argentine Primera División": 6,
        "Colombian Primera A": 4,
        "Chilean Primera División": 4,
        "Uruguayan Primera División": 4,
        "Ecuadorian Serie A": 4,
        "Paraguayan Primera División": 4,
      },
      totalTimes: 32,
      grupos: 8,
      timesPorGrupo: 4,
      jogosGrupo: 6,
      classificadosPorGrupo: 2,
      totalFasesMataMata: 4,
      torneioPrefixo: "sa",
    },

    // ===== EUROPA =====
    "Champions League": {
      formato: "fase-liga",
      ligas: LIGAS_EUROPA,
      vagasPorLiga: {
        "Premier League": 4,
        "La Liga": 4,
        "Serie A": 4,
        Bundesliga: 4,
        "Ligue 1": 4,
        "Primeira Liga": 3,
        Eredivisie: 3,
        "Süper Lig": 2,
        "Belgian Pro League": 2,
        "Scottish Premiership": 1,
        "Swiss Super League": 1,
        "Austrian Bundesliga": 1,
        "Russian Premier League": 1,
        "Ukrainian Premier League": 1,
        "Greek Super League": 1,
      },
      totalTimes: 36,
      jogosFaseLiga: 8,
      classificadosParaKnockout: 16,
      totalFasesMataMata: 4,
      torneioPrefixo: "cl",
    },
    "Europa League": {
      formato: "grupos",
      ligas: LIGAS_EUROPA,
      vagasPorLiga: {
        "Premier League": 4,
        "La Liga": 4,
        "Serie A": 3,
        Bundesliga: 3,
        "Ligue 1": 3,
        "Primeira Liga": 2,
        Eredivisie: 2,
        "Süper Lig": 2,
        "Belgian Pro League": 2,
        "Scottish Premiership": 2,
        "Swiss Super League": 1,
        "Austrian Bundesliga": 1,
        "Russian Premier League": 1,
        "Ukrainian Premier League": 1,
        "Greek Super League": 1,
      },
      totalTimes: 32,
      grupos: 8,
      timesPorGrupo: 4,
      jogosGrupo: 6,
      classificadosPorGrupo: 2,
      totalFasesMataMata: 4,
      torneioPrefixo: "el",
    },
    "Conference League": {
      formato: "grupos",
      ligas: LIGAS_EUROPA,
      vagasPorLiga: {
        "Premier League": 4,
        "La Liga": 4,
        "Serie A": 3,
        Bundesliga: 3,
        "Ligue 1": 3,
        "Primeira Liga": 2,
        Eredivisie: 2,
        "Süper Lig": 2,
        "Belgian Pro League": 2,
        "Scottish Premiership": 2,
        "Swiss Super League": 1,
        "Austrian Bundesliga": 1,
        "Russian Premier League": 1,
        "Ukrainian Premier League": 1,
        "Greek Super League": 1,
      },
      totalTimes: 32,
      grupos: 8,
      timesPorGrupo: 4,
      jogosGrupo: 6,
      classificadosPorGrupo: 2,
      totalFasesMataMata: 4,
      torneioPrefixo: "conf",
    },

    // ===== ÁSIA =====
    "AFC Champions League": {
      formato: "grupos",
      ligas: LIGAS_ASIA,
      vagasPorLiga: {
        "Saudi Pro League": 8,
        "J1 League": 8,
        "K League 1": 6,
        "Chinese Super League": 6,
        "Australian A-League": 4,
      },
      totalTimes: 32,
      grupos: 8,
      timesPorGrupo: 4,
      jogosGrupo: 6,
      classificadosPorGrupo: 2,
      totalFasesMataMata: 4,
      torneioPrefixo: "afc1",
    },
    "AFC Champions League 2": {
      formato: "grupos",
      ligas: LIGAS_ASIA,
      vagasPorLiga: {
        "Saudi Pro League": 7,
        "J1 League": 7,
        "K League 1": 6,
        "Chinese Super League": 6,
        "Australian A-League": 6,
      },
      totalTimes: 32,
      grupos: 8,
      timesPorGrupo: 4,
      jogosGrupo: 6,
      classificadosPorGrupo: 2,
      totalFasesMataMata: 4,
      torneioPrefixo: "afc2",
    },

    // ===== ÁFRICA (16 times → 4 grupos de 4) =====
    "CAF Champions League": {
      formato: "grupos",
      ligas: LIGAS_AFRICA,
      vagasPorLiga: {
        "Egyptian Premier League": 6,
        "South African Premier Division": 5,
        "Moroccan Botola": 5,
      },
      totalTimes: 16,
      grupos: 4,
      timesPorGrupo: 4,
      jogosGrupo: 6,
      classificadosPorGrupo: 2,
      totalFasesMataMata: 3,
      torneioPrefixo: "caf1",
    },
    "CAF Confederation Cup": {
      formato: "grupos",
      ligas: LIGAS_AFRICA,
      vagasPorLiga: {
        "Egyptian Premier League": 6,
        "South African Premier Division": 5,
        "Moroccan Botola": 5,
      },
      totalTimes: 16,
      grupos: 4,
      timesPorGrupo: 4,
      jogosGrupo: 6,
      classificadosPorGrupo: 2,
      totalFasesMataMata: 3,
      torneioPrefixo: "caf2",
    },

    // ===== AMÉRICA DO NORTE (16 times → 4 grupos de 4) =====
    "CONCACAF Champions Cup": {
      formato: "grupos",
      ligas: LIGAS_AMERICA_NORTE,
      vagasPorLiga: { MLS: 8, "Liga MX": 8 },
      totalTimes: 16,
      grupos: 4,
      timesPorGrupo: 4,
      jogosGrupo: 6,
      classificadosPorGrupo: 2,
      totalFasesMataMata: 3,
      torneioPrefixo: "concacaf",
    },
  };

  /* Ordem hierárquica para cálculo de offset entre competições do mesmo continente.
       Ex.: EL começa depois das vagas de CL; Conference depois das vagas de EL. */
  const ORDEM_CONTINENTAL = {
    "Champions League": [],
    "Europa League": ["Champions League"],
    "Conference League": ["Champions League", "Europa League"],
    Libertadores: [],
    "Copa Sul-Americana": ["Libertadores"],
    "AFC Champions League": [],
    "AFC Champions League 2": ["AFC Champions League"],
    "CAF Champions League": [],
    "CAF Confederation Cup": ["CAF Champions League"],
    "CONCACAF Champions Cup": [],
  };

  /* Janelas FIFA — usadas para eliminatórias, amistosos e torneios curtos de seleção. */
  const JANELAS_FIFA = [
    { mes: 6, dia: 5, tipo: "Amistoso" },
    { mes: 11, dia: 14, tipo: "Amistoso" },
  ];

  /* Cria timestamp UTC ao meio-dia. Meses podem passar de 12 e virar o ano. */
  function criarDataUTC(ano, mes, dia) {
    return Date.UTC(ano, mes - 1, dia, 12);
  }

  /* Retorna quantos dias há entre dois meses (considerando virada de ano). */
  function mesesParaDias(mesInicio, mesFim) {
    return mesFim >= mesInicio
      ? (mesFim - mesInicio) * 30
      : (12 - mesInicio + mesFim) * 30;
  }

  /* Datas das fases de uma competição, com base no calendário central. */
  function calcularDatasFases(
    competicao,
    ano,
    quantidadeFases,
    mesInicialFallback = 2,
  ) {
    const calComp = CALENDARIO_COMPETICOES[competicao];
    const calCopa = CALENDARIO_COPAS[competicao];
    const calLiga = CALENDARIO_LIGAS[competicao];
    const cal = calComp || calCopa || calLiga;

    // Sem calendário específico → fallback antigo, mas sem estourar o ano.
    if (!cal) {
      return Array.from({ length: quantidadeFases }, (_, i) =>
        criarDataUTC(ano, Math.min(11, mesInicialFallback + i * 2), 8),
      );
    }

    // Torneio concentrado: dias consecutivos dentro do período.
    if (cal.tipo === "concentrado") {
      const inicio = criarDataUTC(ano, cal.mesInicio, cal.diaInicio || 10);
      return Array.from(
        { length: quantidadeFases },
        (_, i) => inicio + i * (cal.intervaloDias || 4) * 86400000,
      );
    }

    // Continental: distribui fases entre os meses listados.
    if (cal.tipo === "continental" && Array.isArray(cal.fasesMeses)) {
      const meses = cal.fasesMeses;
      return Array.from({ length: quantidadeFases }, (_, i) => {
        const idx =
          quantidadeFases === 1
            ? 0
            : Math.floor((i * (meses.length - 1)) / (quantidadeFases - 1));
        const mes = meses[Math.min(idx, meses.length - 1)];
        const anoFase = mes < cal.mesInicio ? ano + 1 : ano;
        return criarDataUTC(anoFase, mes, 10 + (i % 3) * 5);
      });
    }

    // Copa/liga nacional: distribui fases ao longo dos meses do período.
    const totalMeses = mesesParaDias(cal.mesInicio, cal.mesFim) / 30;
    return Array.from({ length: quantidadeFases }, (_, i) => {
      const offset =
        quantidadeFases === 1
          ? 0
          : Math.round((i * totalMeses) / (quantidadeFases - 1));
      let mes = cal.mesInicio + offset;
      let anoFase = ano;
      while (mes > 12) {
        mes -= 12;
        anoFase++;
      }
      return criarDataUTC(anoFase, mes, 10 + (i % 3) * 5);
    });
  }

  const KEY = "footmain_jogo_a_jogo_carreira_v2";
  const FAST_SIMULATION_KEY = "footmain-fast-simulation";
  const ANO_BASE_COPA_DO_MUNDO_SELECOES = 2002;
  const ANO_BASE_EVENTOS_SELECOES = 2004;
  const CICLO_COPA_DO_MUNDO_SELECOES = 4;
  const $ = (id) => document.getElementById(id);
  function modoRapidoAtivo() {
    try {
      const preferencia = localStorage.getItem(FAST_SIMULATION_KEY);
      if (preferencia !== null) return preferencia === "true";
    } catch (erro) {
      console.warn("Não foi possível ler a preferência de simulação rápida:", erro);
    }
    return !!estado?.simulacaoRapida;
  }

  let estado = null;
  let avisoArmazenamentoExibido = false;
  let simulandoCarreira = false;
  let bloqueioAcoesPartida = false;
  let decisaoEmAndamento = false;
  let fluxoDecisao = null;
  let loadingEl = null;
  let carregamentoAtivo = false;
  let filaModaisPartida = [];
  let simulandoTemporada = false;
  let adiarPromocaoBaseAteFim = false;
  let promocaoBasePendente = null;
  let clubesDisponiveisCache = null;
  const forcasClubesCache = new Map();
  let versaoResultados = 0;
  let cacheTabelasContinentais = new Map();
  let cacheEstatisticasBolaDeOuro = null;
  let rankingOutrasLigasPendente = null;

  function invalidarCachesDerivados() {
    versaoResultados++;
    cacheTabelasContinentais.clear();
    cacheEstatisticasBolaDeOuro = null;
  }

  function mostrarCarregamento(texto = "Simulando...") {
    if (!loadingEl) {
      loadingEl = document.createElement("div");
      loadingEl.className = "footmain-loading-overlay";
      loadingEl.hidden = true;
      loadingEl.setAttribute("role", "status");
      loadingEl.setAttribute("aria-live", "polite");
      loadingEl.setAttribute("aria-busy", "true");
      loadingEl.innerHTML = `
                <div class="footmain-loading-spinner" aria-hidden="true"></div>
                <p class="footmain-loading-texto"></p>
                <div class="footmain-loading-progresso-linha" hidden>
                  <progress class="footmain-loading-progresso" max="100" value="0" aria-label="Progresso"></progress>
                  <span class="footmain-loading-percentual" aria-hidden="true">0%</span>
                </div>`;
      document.body.append(loadingEl);
    }
    carregamentoAtivo = true;
    loadingEl.querySelector(".footmain-loading-texto").textContent = texto;
    const progresso = loadingEl.querySelector(".footmain-loading-progresso");
    const progressoLinha = loadingEl.querySelector(
      ".footmain-loading-progresso-linha",
    );
    const percentual = loadingEl.querySelector(".footmain-loading-percentual");
    const spinner = loadingEl.querySelector(".footmain-loading-spinner");
    const progressoVisivel =
      texto.startsWith("Simulando o restante da temporada") ||
      texto.startsWith("Simulando a temporada") ||
      texto.startsWith("Simulação rápida");
    if (progresso) {
      progresso.value = 0;
      progresso.hidden = !progressoVisivel;
    }
    if (progressoLinha) progressoLinha.hidden = !progressoVisivel;
    if (percentual) percentual.textContent = "0%";
    if (spinner) spinner.hidden = !progresso?.hidden;
    loadingEl.hidden = false;
    // Libera o frame para o navegador pintar o overlay antes da simulação bloquear a thread.
    return new Promise((resolve) => setTimeout(resolve, 30));
  }

  function atualizarProgressoCarregamento(valor, texto) {
    if (!loadingEl) return;
    const progresso = loadingEl.querySelector(".footmain-loading-progresso");
    const percentual = loadingEl.querySelector(".footmain-loading-percentual");
    const valorLimitado = Math.max(0, Math.min(100, Number(valor) || 0));
    if (progresso) {
      progresso.hidden = false;
      progresso.value = valorLimitado;
    }
    const progressoLinha = loadingEl.querySelector(
      ".footmain-loading-progresso-linha",
    );
    if (progressoLinha) progressoLinha.hidden = false;
    if (percentual) percentual.textContent = `${Math.round(valorLimitado)}%`;
    const rotulo = loadingEl.querySelector(".footmain-loading-texto");
    if (rotulo && texto) rotulo.textContent = texto;
  }

  function ocultarCarregamento() {
    carregamentoAtivo = false;
    if (loadingEl) loadingEl.hidden = true;
  }

  async function aguardarCarregamentoLiberado() {
    while (carregamentoAtivo) {
      await new Promise((resolve) => setTimeout(resolve, 25));
    }
  }

  function bloquearAcoesPartida() {
    bloqueioAcoesPartida = true;
    window.setTimeout(() => {
      bloqueioAcoesPartida = false;
      renderizar();
    }, 400);
  }

  /* ============================================================
       Fila de modais de evento / troféu
       ============================================================ */
  function ehPartidaFinal(partida) {
    if (!partida) return false;
    return (
      Number(partida.fase) > 0 &&
      Number(partida.totalFases) > 0 &&
      Number(partida.fase) === Number(partida.totalFases)
    );
  }

  function enfileirarTrofeu(competicao, tipoTrofeu) {
    filaModaisPartida.push({ tipo: "trofeu", competicao, tipoTrofeu });
  }

  function enfileirarPremioIndividual(titulo) {
    filaModaisPartida.push({ tipo: "premio-individual", titulo });
  }

  function enfileirarEvento(tipoEvento, mensagem, icone) {
    filaModaisPartida.push({ tipo: "evento", tipoEvento, mensagem, icone });
  }

  const RESPOSTAS_JORNAL_PADRAO = [
    {
      id: "humilde",
      rotulo: "Humilde",
      texto:
        '"É o coletivo, o treinador e os companheiros que me colocam nessa posição."',
      moral: 6,
      confianca: 5,
    },
    {
      id: "confiante",
      rotulo: "Confiante",
      texto: '"Trabalho duro todos os dias e estou pronto para o que vier."',
      moral: 10,
      confianca: 2,
    },
    {
      id: "provocador",
      rotulo: "Provocador",
      texto:
        '"Se o adversário tem medo, é sinal que estamos fazendo o nosso trabalho."',
      moral: 14,
      confianca: -6,
    },
  ];

  const RESPOSTAS_JORNAL_POR_TEMA = {
    "hat-trick": [
      {
        id: "merito",
        rotulo: "Compartilhar mérito",
        texto: '"Os gols são do time inteiro; só finalizei o trabalho de todos."',
        moral: 5,
        confianca: 6,
      },
      {
        id: "titularidade",
        rotulo: "Pedir titularidade",
        texto: '"Três gols são uma resposta concreta: quero começar o próximo jogo."',
        moral: 12,
        confianca: 1,
      },
      {
        id: "voar",
        rotulo: "Alçar voo",
        texto: '"A torcida tem razão: com esse futebol, o lugar é entre os onze."',
        moral: 16,
        confianca: -5,
      },
    ],
    "em-alta": [
      {
        id: "foco",
        rotulo: "Manter o foco",
        texto: '"Sequência boa é só o começo; o próximo gol é o que importa."',
        moral: 6,
        confianca: 5,
      },
      {
        id: "metas",
        rotulo: "Falar de metas",
        texto: '"Quero seguir marcando e ajudar o clube a disputar títulos."',
        moral: 11,
        confianca: 1,
      },
      {
        id: "rumores",
        rotulo: "Alimentar rumores",
        texto: '"Clubes grandes acompanham, sim — e eu também estou de olho neles."',
        moral: 15,
        confianca: -6,
      },
    ],
    seca: [
      {
        id: "treino",
        rotulo: "Prometer trabalho",
        texto: '"Sei da cobrança, estou treinando mais e o gol vai chegar."',
        moral: 4,
        confianca: 6,
      },
      {
        id: "paciencia",
        rotulo: "Pedir paciência",
        texto: '"Continuo confiando no meu trabalho e peço tempo ao técnico."',
        moral: 10,
        confianca: 0,
      },
      {
        id: "rebater",
        rotulo: "Rebater a torcida",
        texto: '"A torcida cobra rápido, mas quem decide dentro de campo somos nós."',
        moral: 14,
        confianca: -7,
      },
    ],
    "continental-vitoria": [
      {
        id: "coletivo",
        rotulo: "Exaltar o grupo",
        texto: '"Passamos juntos; essa vitória é de todo o elenco."',
        moral: 5,
        confianca: 5,
      },
      {
        id: "mais-longe",
        rotulo: "Mirar a próxima fase",
        texto: '"Avançamos, mas o sonho ainda não acabou: queremos ir mais longe."',
        moral: 11,
        confianca: 1,
      },
      {
        id: "avisar",
        rotulo: "Avisar rivais",
        texto: '"Os próximos adversários já sabem o que nos espera."',
        moral: 15,
        confianca: -5,
      },
    ],
    "continental-eliminacao": [
      {
        id: "assumir",
        rotulo: "Assumir a responsa",
        texto: '"Não converti as chances decisivas; a culpa também é minha."',
        moral: 4,
        confianca: 6,
      },
      {
        id: "projeto",
        rotulo: "Defender o projeto",
        texto: '"Foi uma eliminação dura, mas o trabalho segue e a liga é prioridade."',
        moral: 9,
        confianca: 2,
      },
      {
        id: "culpar",
        rotulo: "Cobrar o elenco",
        texto: '"Um jogo não define o ano, mas faltou comprometimento de alguns."',
        moral: 13,
        confianca: -7,
      },
    ],
    "time-em-alta": [
      {
        id: "disciplina",
        rotulo: "Não relaxar",
        texto: '"O técnico tem razão: sequência boa se mantém com humildade."',
        moral: 5,
        confianca: 6,
      },
      {
        id: "lideranca",
        rotulo: "Puxar o grupo",
        texto: '"Quero ajudar a manter esse ritmo e puxar o vestiário."',
        moral: 10,
        confianca: 2,
      },
      {
        id: "titulo",
        rotulo: "Falar em título",
        texto: '"Se seguirmos assim, dá para brigar pelo título de verdade."',
        moral: 14,
        confianca: -4,
      },
    ],
    "time-em-queda": [
      {
        id: "uniao",
        rotulo: "Pedir união",
        texto: '"Momento difícil pede calma e união; vamos virar essa página."',
        moral: 4,
        confianca: 6,
      },
      {
        id: "reacao",
        rotulo: "Prometer reação",
        texto: '"A próxima partida é para os três pontos, sem desculpas."',
        moral: 10,
        confianca: 1,
      },
      {
        id: "diretoria",
        rotulo: "Cobrar a diretoria",
        texto: '"O elenco dá o máximo, mas a diretoria também precisa corresponder."',
        moral: 14,
        confianca: -7,
      },
    ],
    "jogo-grande": [
      {
        id: "respeito",
        rotulo: "Respeitar o rival",
        texto: '"É um confronto duro, vamos respeitar o adversário e jogar o nosso."',
        moral: 5,
        confianca: 5,
      },
      {
        id: "coragem",
        rotulo: "Ir para cima",
        texto: '"Jogo grande é oportunidade: entrar sem medo e mostrar nosso nível."',
        moral: 11,
        confianca: 1,
      },
      {
        id: "provocar",
        rotulo: "Provocar o rival",
        texto: '"Favorito no papel não ganha jogo; vamos fazer barulho lá."',
        moral: 15,
        confianca: -5,
      },
    ],
  };

  function normalizarEstadoJornal(jornal) {
    const valor = jornal && typeof jornal === "object" ? jornal : {};
    const moral = Number(valor.moral);
    return {
      moral: Number.isFinite(moral) ? Math.max(0, Math.min(100, moral)) : 60,
      ultimoJogo: Number.isFinite(Number(valor.ultimoJogo))
        ? Number(valor.ultimoJogo)
        : -99,
      ultimoTema: typeof valor.ultimoTema === "string" ? valor.ultimoTema : null,
    };
  }

  function fatorMoralJornal() {
    const moral = normalizarEstadoJornal(estado?.jornal).moral;
    return 1 + (moral - 60) / 400;
  }

  function obterSequenciasJornal() {
    const concluidas = (estado.partidas || []).filter(
      (p) => p.status === "concluida" && !ehPartidaDeIA(p) && p.participou !== false,
    );
    const doUsuario = concluidas.filter(
      (p) => Number.isFinite(Number(p.golsJogador)),
    );
    const resultadoDoClube = (p) => {
      const meusGols = p.casa ? Number(p.golsCasa) || 0 : Number(p.golsFora) || 0;
      const golsAdversario = p.casa
        ? Number(p.golsFora) || 0
        : Number(p.golsCasa) || 0;
      return meusGols > golsAdversario
        ? "V"
        : meusGols === golsAdversario
          ? "E"
          : "D";
    };
    let sequenciaGols = 0;
    let sequenciaSemGol = 0;
    for (let i = doUsuario.length - 1; i >= 0; i--) {
      if ((Number(doUsuario[i].golsJogador) || 0) > 0) {
        if (sequenciaSemGol === 0) sequenciaGols++;
        else break;
      } else {
        if (sequenciaGols === 0) sequenciaSemGol++;
        else break;
      }
    }
    let sequenciaVitorias = 0;
    let sequenciaSemVencer = 0;
    for (let i = concluidas.length - 1; i >= 0; i--) {
      const r = resultadoDoClube(concluidas[i]);
      if (r === "V") {
        if (sequenciaSemVencer === 0) sequenciaVitorias++;
        else break;
      } else {
        if (sequenciaVitorias === 0) sequenciaSemVencer++;
        else break;
      }
    }
    return { sequenciaGols, sequenciaSemGol, sequenciaVitorias, sequenciaSemVencer };
  }

  function obterPosicaoTabelaJornal() {
    const ordenada = (estado.tabela || [])
      .filter((t) => !String(t.id).startsWith("__rodada__"))
      .slice()
      .sort(
        (a, b) =>
          (Number(b.pts) || 0) - (Number(a.pts) || 0) ||
          (Number(b.gp) || 0) - (Number(b.gc) || 0) - ((Number(a.gp) || 0) - (Number(a.gc) || 0)) ||
          (Number(b.gp) || 0) - (Number(a.gp) || 0),
      );
    const indice = ordenada.findIndex((t) => t.id === estado.clubeId);
    return indice >= 0
      ? { posicao: indice + 1, total: ordenada.length }
      : null;
  }

  function avaliarEdicaoJornal(partida, dados) {
    const jornal = normalizarEstadoJornal(estado.jornal);
    const jogos = Number(estado.estatisticas?.jogos) || 0;
    if (jogos - jornal.ultimoJogo < 2) return null;

    const nome = estado.nome || "O jogador";
    const clube = clubesDisponiveis().find((c) => c.id === estado.clubeId);
    const nomeClube = clube?.nome || "seu clube";
    const pos = String(estado.posicao || "CA").toUpperCase();
    const ehDefensivo = ["GOL", "ZCE", "ZCD", "LE", "LD"].includes(pos);
    const seq = obterSequenciasJornal();
    const tabela = obterPosicaoTabelaJornal();
    const golsTemporada = Number(estado.estatisticas?.gols) || 0;
    const assistTemporada = Number(estado.estatisticas?.assistencias) || 0;
    const candidatos = [];

    if (dados.golsJogador >= 3) {
      candidatos.push({
        tema: "hat-trick",
        prioridade: 100,
        selo: "EDIÇÃO EXTRA",
        opcoes: RESPOSTAS_JORNAL_POR_TEMA["hat-trick"],
        manchete: `${nome} faz ${dados.golsJogador} gols e incendeia a rodada!`,
        linha: `Atuação memorável leva ${nomeClube} a uma vitória de impacto`,
        corpo: `A imprensa não economiza elogios após o show de ${nome} contra o ${dados.adversarioNome || "adversário"}. Com ${dados.golsJogador} gols em uma única partida, o atleta chega a ${golsTemporada} gols na temporada e vira assunto nacional. A torcida já pede titularidade fixa e o técnico terá que se pronunciar.`,
      });
    }
    if (seq.sequenciaGols >= 3) {
      candidatos.push({
        tema: "em-alta",
        prioridade: 85,
        selo: "BOA FASE",
        opcoes: RESPOSTAS_JORNAL_POR_TEMA["em-alta"],
        manchete: `${nome} está em chamas: ${seq.sequenciaGols} jogos seguidos marcando`,
        linha: `Sequência dispara produção ofensiva de ${nomeClube}`,
        corpo: `Pela ${seq.sequenciaGols}ª partida consecutiva, ${nome} encontrou o caminho do gol. Somando ${golsTemporada} gols e ${assistTemporada} assistências no ano, o jogador vive o melhor momento da carreira e atrai olhares de clubes maiores. A expectativa agora é se a fase pode sustentar a disputa por prêmios individuais.`,
      });
    }
    if (!ehDefensivo && seq.sequenciaSemGol >= 4) {
      candidatos.push({
        tema: "seca",
        prioridade: 80,
        selo: "PRESSÃO",
        opcoes: RESPOSTAS_JORNAL_POR_TEMA.seca,
        manchete: `Seca de gols: ${nome} há ${seq.sequenciaSemGol} jogos sem balançar a rede`,
        linha: `Torcida e comentaristas cobram resposta ofensiva de ${nomeClube}`,
        corpo: `A falta de gols começa a virar pauta. Em ${seq.sequenciaSemGol} partidas seguidas sem marcar, ${nome} soma ${golsTemporada} gols na temporada e vê a pressão aumentar a cada rodada. A comissão técnica defende o trabalho, mas questionamentos sobre a titularidade já circulam nos bastidores.`,
      });
    }
    if (ehCompeticaoComFaseContinental(partida.competicao)) {
      const meuGol = partida.casa
        ? Number(partida.golsCasa) || 0
        : Number(partida.golsFora) || 0;
      const adversarioGol = partida.casa
        ? Number(partida.golsFora) || 0
        : Number(partida.golsCasa) || 0;
      const venceu =
        (meuGol > adversarioGol) ||
        (meuGol === adversarioGol && partida.penaltis?.vencedor === "casa"
          ? partida.casa
          : meuGol === adversarioGol && partida.penaltis?.vencedor === "fora"
            ? !partida.casa
            : false);
      if (venceu) {
        candidatos.push({
          tema: "continental-vitoria",
          prioridade: 75,
          selo: "CONTINENTAL",
          opcoes: RESPOSTAS_JORNAL_POR_TEMA["continental-vitoria"],
          manchete: `${nomeClube} avança na ${partida.competicao}!`,
          linha: `${nome} brilha e mantém o sonho europeu/americano vivo`,
          corpo: `Com a vitória sobre o ${dados.adversarioNome || "adversário"}, ${nomeClube} segue firme na ${partida.competicao}. ${nome} participou do resultado e agora a equipe prepara a próxima fase, que promete confrontos ainda mais difíceis. A campanha continental ganha contornos de campanha histórica.`,
        });
      } else {
        candidatos.push({
          tema: "continental-eliminacao",
          prioridade: 72,
          selo: "CONTINENTAL",
          opcoes: RESPOSTAS_JORNAL_POR_TEMA["continental-eliminacao"],
          manchete: `Adeus à ${partida.competicao}: ${nomeClube} cai na competição`,
          linha: `Resultado encerra campanha e abre debate sobre o projeto do clube`,
          corpo: `A eliminação diante do ${dados.adversarioNome || "adversário"} encerra a participação de ${nomeClube} na ${partida.competicao}. Após o jogo, a imprensa questiona o planejamento e o papel de ${nome} na campanha. O foco agora se volta integralmente para a liga e as próximas rodadas.`,
        });
      }
    }
    if (seq.sequenciaVitorias >= 3) {
      candidatos.push({
        tema: "time-em-alta",
        prioridade: 60,
        selo: "MOMENTO DO TIME",
        opcoes: RESPOSTAS_JORNAL_POR_TEMA["time-em-alta"],
        manchete: `${nomeClube} soma ${seq.sequenciaVitorias} vitórias seguidas e sobe na tabela`,
        linha: tabela
          ? `Clube ocupa a ${tabela.posicao}ª posição com ${tabela.total} equipes`
          : "Sequência anima a torcida",
        corpo: `O bom momento de ${nomeClube} contagia o vestiário. Com ${seq.sequenciaVitorias} triunfos consecutivos, a equipe ${tabela ? `alcança a ${tabela.posicao}ª posição da tabela` : "sobe na classificação"} e ${nome} é apontado como peça importante da virada. O técnico elogia a serenidade do grupo, mas alerta para não relaxar.`,
      });
    }
    if (seq.sequenciaSemVencer >= 3) {
      candidatos.push({
        tema: "time-em-queda",
        prioridade: 55,
        selo: "ALERTA",
        opcoes: RESPOSTAS_JORNAL_POR_TEMA["time-em-queda"],
        manchete: `Sem vencer há ${seq.sequenciaSemVencer} jogos, ${nomeClube} acende o alerta`,
        linha: tabela
          ? `Clube aparece na ${tabela.posicao}ª posição e precisa reagir`
          : "Pressão cresce sobre o elenco",
        corpo: `A sequência sem vitórias preocupa a diretoria e a torcida de ${nomeClube}. Em ${seq.sequenciaSemVencer} partidas sem somar os três pontos, a equipe ${tabela ? `está na ${tabela.posicao}ª posição` : "desce na tabela"} e a cobrança por uma reação recai sobre o elenco, inclusive sobre ${nome}. O próximo compromisso é tratado como decisivo.`,
      });
    }
    const proxima = (estado.partidas || []).find(
      (p) => p.status === "agendada" && !ehPartidaDeIA(p),
    );
    if (proxima?.adversarioId && clube) {
      const adversario = clubesDisponiveis().find(
        (c) => c.id === proxima.adversarioId,
      );
      if (adversario) {
        const diferenca = forcaClube(adversario) - forcaClube(clube);
        if (diferenca >= 12) {
          candidatos.push({
            tema: "jogo-grande",
            prioridade: 45,
            selo: "PRÓXIMO CONFRONTO",
            opcoes: RESPOSTAS_JORNAL_POR_TEMA["jogo-grande"],
            manchete: `Pesado: ${nomeClube} encara o ${adversario.nome} na próxima rodada`,
            linha: `Clube rival chega como favorito e promete testar a força do elenco`,
            corpo: `O calendário reserva um dos jogos mais difíceis da temporada. Na próxima partida, ${nomeClube} visita/enfrenta o ${adversario.nome}, equipe de maior força no papel. A imprensa já destaca a oportunidade para ${nome} se destacar em um confronto de grande porte e medir seu nível contra um adversário de peso.`,
          });
        }
      }
    }

    candidatos.sort((a, b) => b.prioridade - a.prioridade);
    const escolhida = candidatos.find((c) => c.tema !== jornal.ultimoTema);
    if (!escolhida) return null;
    escolhida.data = `Temporada ${estado.ano} · Rodada ${estado.rodada}`;
    return escolhida;
  }

  async function exibirModalJornal(edicao) {
    await aguardarCarregamentoLiberado();
    return new Promise((resolve) => {
      const modal = $("jja-modal-jornal");
      const dialogo = modal?.querySelector('[role="dialog"]');
      if (!modal || !edicao) {
        resolve();
        return;
      }
      const selo = $("jja-jornal-selo");
      const data = $("jja-jornal-data");
      const manchete = $("jja-jornal-manchete");
      const linha = $("jja-jornal-linha");
      const corpo = $("jja-jornal-corpo");
      const opcoes = $("jja-jornal-opcoes");
      const feedback = $("jja-jornal-feedback");
      const continuar = $("jja-jornal-continuar");
      if (!opcoes || !continuar) {
        resolve();
        return;
      }
      const respostas =
        Array.isArray(edicao.opcoes) && edicao.opcoes.length
          ? edicao.opcoes
          : RESPOSTAS_JORNAL_PADRAO;

      if (selo) selo.textContent = edicao.selo || "EDIÇÃO EXTRA";
      if (data) data.textContent = edicao.data || "";
      if (manchete) manchete.textContent = edicao.manchete || "";
      if (linha) linha.textContent = edicao.linha || "";
      if (corpo) corpo.textContent = edicao.corpo || "";
      opcoes.innerHTML = "";
      if (feedback) {
        feedback.hidden = true;
        feedback.textContent = "";
      }
      continuar.hidden = true;
      let elementoAnterior = document.activeElement;
      modal.hidden = false;

      const fechar = () => {
        modal.hidden = true;
        opcoes.removeEventListener("click", aoEscolher);
        continuar.removeEventListener("click", fechar);
        document.removeEventListener("keydown", aoTeclar);
        modal.removeEventListener("click", aoClicarFora);
        elementoAnterior?.focus?.();
        resolve();
      };
      const aoTeclar = (e) => {
        if (e.key === "Escape" && continuar.hidden) fechar();
      };
      const aoClicarFora = (e) => {
        if (e.target === modal && continuar.hidden) fechar();
      };
      const aoEscolher = (e) => {
        const botao = e.target.closest("button[data-resposta]");
        if (!botao) return;
        const resposta = respostas.find(
          (r) => r.id === botao.dataset.resposta,
        );
        if (!resposta) return;
        const jornal = normalizarEstadoJornal(estado.jornal);
        const moralAntes = jornal.moral;
        const confiancaAntes = Number(estado.relacaoTreinador ?? 60);
        jornal.moral = Math.max(0, Math.min(100, moralAntes + resposta.moral));
        jornal.ultimoJogo = Number(estado.estatisticas?.jogos) || 0;
        jornal.ultimoTema = edicao.tema;
        estado.jornal = jornal;
        estado.relacaoTreinador = Math.max(
          0,
          Math.min(100, confiancaAntes + resposta.confianca),
        );
        estado.feed = estado.feed || [];
        estado.feed.unshift({
          titulo: `Jornal · ${edicao.selo || "Edição"}`,
          texto: `${edicao.manchete} · Você respondeu ${resposta.rotulo.toLowerCase()}: ${resposta.texto}`,
        });
        estado.feed = estado.feed.slice(0, 12);
        salvar();
        renderizar();
        if (feedback) {
          const sinal = (n) => (n >= 0 ? `+${n}` : `${n}`);
          feedback.textContent = `${resposta.texto} · Moral ${sinal(resposta.moral)} (${jornal.moral}/100) · Confiança do técnico ${sinal(resposta.confianca)} (${estado.relacaoTreinador}/100)`;
          feedback.hidden = false;
        }
        opcoes.querySelectorAll("button").forEach((b) => (b.disabled = true));
        continuar.hidden = false;
        continuar.focus();
      };

      respostas.forEach((resposta) => {
        const botao = document.createElement("button");
        botao.type = "button";
        botao.className = "jja-jornal-opcao";
        botao.dataset.resposta = resposta.id;
        botao.innerHTML = `<strong>${escapar(resposta.rotulo)}</strong><span>${escapar(resposta.texto)}</span>`;
        opcoes.appendChild(botao);
      });

      opcoes.addEventListener("click", aoEscolher);
      continuar.addEventListener("click", fechar);
      document.addEventListener("keydown", aoTeclar);
      modal.addEventListener("click", aoClicarFora);
      (dialogo || opcoes.querySelector("button"))?.focus?.();
    });
  }

  async function processarFilaModais() {
    const prioridadeModal = (item) => {
      if (item.tipo === "rompimento") return 3;
      if (item.tipo === "resumo-temporada" || item.tipo === "trofeu") return 2;
      if (item.tipo === "bola-de-ouro" || item.tipo === "ultima-partida")
        return 1;
      return 0;
    };
    filaModaisPartida.sort(
      (a, b) => prioridadeModal(a) - prioridadeModal(b),
    );
    while (filaModaisPartida.length > 0) {
      await aguardarCarregamentoLiberado();
      const item = filaModaisPartida.shift();
      if (item.tipo === "trofeu") {
        await exibirModalTrofeu(item.competicao, item.tipoTrofeu);
      } else if (item.tipo === "premio-individual") {
        await exibirModalTrofeu(item.titulo, "individual");
      } else if (item.tipo === "bola-de-ouro") {
        await exibirModalBolaDeOuro(item.ranking);
      } else if (item.tipo === "evento") {
        await exibirModalEvento(item.tipoEvento, item.mensagem, item.icone);
      } else if (item.tipo === "jornal") {
        await exibirModalJornal(item.edicao);
      } else if (item.tipo === "camisa-disputa") {
        await exibirModalDisputaCamisa(item.nome, item.numero);
      } else if (item.tipo === "ultima-partida") {
        await exibirModalUltimaPartida();
      } else if (item.tipo === "resumo-temporada") {
        await exibirModalResumoTemporada(item.temporada);
      } else if (item.tipo === "rompimento") {
        await exibirModalRompimento(item.temporada);
      }
    }
  }

  async function exibirModalRompimento(temporada) {
    await aguardarCarregamentoLiberado();
    const adaptacao = normalizarAdaptacaoTreinador();
    const gols = Number(temporada.golsClube ?? temporada.gols) || 0;
    const assistencias =
      Number(temporada.assistenciasClube ?? temporada.assistencias) || 0;
    const jogos = Number(temporada.jogosClube ?? temporada.jogos) || 0;
    const proposta =
      estado.relacaoTreinador >= 28 &&
      jogos >= 8 &&
      gols + assistencias >= 5;
    const modal = $("jja-modal-rompimento");
    const detalhes = $("jja-rompimento-detalhes");
    const botaoFicar = $("jja-rompimento-ficar");
    const botaoSair = $("jja-rompimento-sair");
    if (!modal || !botaoFicar || !botaoSair) return;

    $("jja-rompimento-contexto").textContent = proposta
      ? "A diretoria considera uma nova proposta, apesar da avaliação do treinador."
      : "A diretoria não oferece proposta de permanência nesta temporada.";
    detalhes.innerHTML =
      `<strong>Avaliação:</strong> ${jogos} jogos pelo clube · ${gols} gols · ${assistencias} assistências<br>` +
      `<strong>Relacionamento:</strong> ${estado.relacaoTreinador}/100 · ${escapar(adaptacao.fase)}`;
    botaoFicar.hidden = !proposta;
    modal.hidden = false;

    return new Promise((resolve) => {
      const concluir = (ficar) => {
        modal.hidden = true;
        botaoFicar.removeEventListener("click", aoFicar);
        botaoSair.removeEventListener("click", aoSair);
        document.removeEventListener("keydown", aoTeclar);
        adaptacao.rompimentoSolicitado = false;
        if (!ficar) {
          adaptacao.fase = "livre";
          estado.relacaoTreinador = Math.max(0, estado.relacaoTreinador - 20);
          const carreiraAtual =
            typeof obterCarreiraAtual === "function"
              ? obterCarreiraAtual()
              : null;
          if (carreiraAtual) {
            carreiraAtual.anosContratoRestantes = 0;
            if (!proposta)
              carreiraAtual.clubeRecusouRenovacao = estado.clubeId;
            if (typeof salvarCarreiraAtual === "function")
              salvarCarreiraAtual(carreiraAtual);
          }
        }
        salvar();
        resolve();
      };
      const aoFicar = () => concluir(true);
      const aoSair = () => concluir(false);
      const aoTeclar = (evento) => {
        if (evento.key === "Escape") {
          evento.preventDefault();
          concluir(false);
        }
      };
      botaoFicar.addEventListener("click", aoFicar);
      botaoSair.addEventListener("click", aoSair);
      document.addEventListener("keydown", aoTeclar);
      (proposta ? botaoFicar : botaoSair).focus();
    });
  }

  async function exibirModalResumoTemporada(temporada) {
    await aguardarCarregamentoLiberado();
    return new Promise((resolve) => {
      const modal = $("jja-modal-resumo-temporada");
      const continuar = $("jja-resumo-temporada-continuar");
      if (!modal || !continuar) {
        resolve();
        return;
      }

      const reputacao = Number(temporada.variacaoReputacao) || 0;
      const reputacaoEl = $("jja-resumo-temporada-reputacao");
      $("jja-resumo-temporada-ano").textContent = String(temporada.ano || "-");
      $("jja-resumo-temporada-gols").textContent = String(
        Number(temporada.gols) || 0,
      );
      $("jja-resumo-temporada-assistencias").textContent = String(
        Number(temporada.assistencias) || 0,
      );
      if (reputacaoEl) {
        reputacaoEl.textContent = `${reputacao > 0 ? "+" : ""}${reputacao} ${
          Math.abs(reputacao) === 1 ? "ponto" : "pontos"
        }`;
        reputacaoEl.classList.toggle("jja-reputacao-positiva", reputacao > 0);
        reputacaoEl.classList.toggle("jja-reputacao-negativa", reputacao < 0);
      }
      $("jja-resumo-temporada-coletivos").textContent = [
        ...new Set([
          ...(temporada.trofeusColetivos || []),
          ...(temporada.trofeusClube || []),
          ...(temporada.trofeusSelecao || []),
        ]),
      ].join(", ") || "Nenhum";
      $("jja-resumo-temporada-individuais").textContent = [
        ...new Set(temporada.trofeusIndividuais || []),
      ].join(", ") || "Nenhum";

      // Empilhar estado do modal na pilha global
      const stack = window.stackModais || (window.stackModais = []);
      stack.push({ tipo: "resumo-temporada", modal: modal, continuar: continuar });

      modal.hidden = false;
      continuar.focus();

      const fechar = () => {
        const modalAnterior = stack.pop();
        modal.hidden = true;
        continuar.removeEventListener("click", fechar);
        document.removeEventListener("keydown", aoTeclar);
        modal.removeEventListener("click", aoClicarFora);
        if (modalAnterior && modalAnterior.modal && modalAnterior.modal !== modal) {
          modalAnterior.modal.hidden = false;
          modalAnterior.continuar?.focus?.();
        }
        resolve();
      };
      const aoTeclar = (evento) => {
        if (evento.key === "Escape" || evento.key === "Enter") {
          evento.preventDefault();
          fechar();
        }
      };
      const aoClicarFora = (evento) => {
        if (evento.target === modal) fechar();
      };
      continuar.addEventListener("click", fechar);
      document.addEventListener("keydown", aoTeclar);
      modal.addEventListener("click", aoClicarFora);
    });
  }

  async function exibirModalTrofeu(competicao, tipoTrofeu) {
    await aguardarCarregamentoLiberado();
    return new Promise((resolve) => {
      const modal = $("jja-modal-trofeu");
      const titulo = $("jja-trofeu-titulo");
      const msg = $("jja-trofeu-mensagem");
      const continuar = $("jja-trofeu-continuar");
      if (!modal || !continuar) {
        resolve();
        return;
      }

      titulo.textContent = competicao;
      const chamada = modal.querySelector(".jja-trofeu-chamada");
      if (chamada)
        chamada.textContent =
          tipoTrofeu === "individual" ? "PRÊMIO INDIVIDUAL" : "CAMPEÃO";
      msg.textContent =
        tipoTrofeu === "individual"
          ? "Parabéns! Seu desempenho na temporada garantiu este prêmio individual."
          : tipoTrofeu === "selecao"
            ? "Parabéns! Você defendeu sua seleção e trouxe mais esse título para casa!"
            : "Parabéns! Mais uma conquista inesquecível na sua carreira!";

      // Empilhar estado do modal na pilha global
      const stack = window.stackModais || (window.stackModais = []);
      stack.push({ tipo: "resumo-temporada", modal: modal, continuar: continuar });

      modal.hidden = false;
      continuar.focus();

      const fechar = () => {
        const modalAnterior = stack.pop();
        modal.hidden = true;
        continuar.removeEventListener("click", fechar);
        document.removeEventListener("keydown", aoTeclar);
        if (modalAnterior && modalAnterior.modal && modalAnterior.modal !== modal) {
          modalAnterior.modal.hidden = false;
          modalAnterior.continuar?.focus?.();
        }
        resolve();
      };
      const aoTeclar = (e) => {
        if (e.key === "Escape" || e.key === "Enter") {
          e.preventDefault();
          fechar();
        }
      };
      continuar.addEventListener("click", fechar);
      document.addEventListener("keydown", aoTeclar);
    });
  }

  async function exibirModalBolaDeOuro(ranking) {
    await aguardarCarregamentoLiberado();
    return new Promise((resolve) => {
      const possuiDados =
        (Array.isArray(ranking?.jogadores) && ranking.jogadores.length > 0) ||
        (Array.isArray(ranking?.chuteira) && ranking.chuteira.length > 0);
      if (!ranking || !possuiDados) {
        resolve();
        return;
      }

      const modal = $("jja-modal-bola-de-ouro");
      const mensagem = $("jja-bola-de-ouro-mensagem");
      const vitorias = $("jja-bola-de-ouro-vitorias");
      const lista = $("jja-bola-de-ouro-lista");
      const abaBola = $("jja-bola-de-ouro-aba-bola");
      const abaChuteira = $("jja-bola-de-ouro-aba-chuteira");
      const colunaPontos = $("jja-bola-de-ouro-coluna-pontos");
      const continuar = $("jja-bola-de-ouro-continuar");
      if (
        !modal ||
        !lista ||
        !abaBola ||
        !abaChuteira ||
        !colunaPontos ||
        !continuar
      ) {
        resolve();
        return;
      }

      let exibindoChuteira = false;
      const renderizarRanking = () => {
        const jogadores = exibindoChuteira
          ? ranking.chuteira || []
          : ranking.jogadores || [];
        const nomeVencedor = exibindoChuteira
          ? ranking.chuteiraVencedor?.nome || jogadores[0]?.nome
          : ranking.vencedor?.nome || jogadores[0]?.nome;

        abaBola.setAttribute("aria-pressed", String(!exibindoChuteira));
        abaChuteira.setAttribute("aria-pressed", String(exibindoChuteira));
        modal.setAttribute(
          "aria-labelledby",
          exibindoChuteira
            ? "jja-chuteira-de-ouro-titulo"
            : "jja-bola-de-ouro-titulo",
        );
        colunaPontos.textContent = exibindoChuteira ? "Gols pond." : "Pontos";

        if (exibindoChuteira) {
          if (!nomeVencedor) {
            mensagem.textContent =
              "A temporada terminou sem jogadores elegíveis à Chuteira de Ouro.";
          } else if (ranking.chuteiraPosicaoUsuario === 1) {
            mensagem.textContent =
              "Você venceu a Chuteira de Ouro nesta temporada.";
          } else if (ranking.chuteiraPosicaoUsuario > 0) {
            mensagem.textContent = `Você terminou em ${ranking.chuteiraPosicaoUsuario}º lugar. ${nomeVencedor} venceu a Chuteira de Ouro nesta temporada.`;
          } else {
            mensagem.textContent = `Você não marcou gols elegíveis à Chuteira de Ouro nesta temporada. ${nomeVencedor} venceu a premiação.`;
          }
          vitorias.hidden = ranking.totalVitoriasChuteira < 1;
          if (ranking.totalVitoriasChuteira > 0) {
            const vezes = ranking.totalVitoriasChuteira === 1 ? "vez" : "vezes";
            vitorias.textContent = `Chuteira de Ouro na carreira: ${ranking.totalVitoriasChuteira} ${vezes}`;
          }
        } else {
          if (ranking.venceuNestaTemporada) {
            mensagem.textContent =
              "Você venceu a Bola de Ouro nesta temporada.";
          } else if (ranking.posicaoUsuario > 0 && nomeVencedor) {
            const foraDoTop10 =
              ranking.posicaoUsuario > jogadores.length
                ? " e ficou fora do TOP 10"
                : "";
            mensagem.textContent = `Você terminou em ${ranking.posicaoUsuario}º lugar${foraDoTop10}. ${nomeVencedor} venceu a Bola de Ouro nesta temporada.`;
          } else if (ranking.posicaoUsuario === 0 && nomeVencedor) {
            mensagem.textContent = `Você não foi elegível à Bola de Ouro nesta temporada. ${nomeVencedor} venceu a premiação.`;
          } else {
            mensagem.textContent =
              "A temporada terminou sem indicações elegíveis à Bola de Ouro.";
          }
          vitorias.hidden = ranking.totalVitorias < 1;
          if (ranking.totalVitorias > 0) {
            const vezes = ranking.totalVitorias === 1 ? "vez" : "vezes";
            vitorias.textContent = `Bola de Ouro na carreira: ${ranking.totalVitorias} ${vezes}`;
          }
        }

        lista.replaceChildren();
        jogadores.forEach((jogador, indice) => {
          const item = document.createElement("li");
          const colocacao = document.createElement("span");
          const identidade = document.createElement("span");
          const nome = document.createElement("strong");
          const clube = document.createElement("small");
          const detalhesBotao = document.createElement("button");
          const pontos = document.createElement("strong");
          const detalhes = document.createElement("div");

          item.className = "jja-bola-de-ouro-linha";
          if (jogador.ehUsuario) item.classList.add("jja-bola-de-ouro-usuario");
          colocacao.className = "jja-bola-de-ouro-colocacao";
          identidade.className = "jja-bola-de-ouro-identidade";
          detalhesBotao.className = "jja-bola-de-ouro-detalhes-botao";
          pontos.className = "jja-bola-de-ouro-pontos";
          detalhes.className = "jja-bola-de-ouro-detalhes";
          detalhes.hidden = true;
          const posicaoRanking = Number(jogador.posicaoRanking) || indice + 1;
          colocacao.textContent = `${posicaoRanking}º`;
          colocacao.setAttribute("aria-label", `${posicaoRanking}º lugar`);
          nome.textContent = jogador.nome;
          clube.textContent = `${jogador.clube} · ${jogador.posicao}`;
          detalhesBotao.type = "button";
          detalhesBotao.textContent = "+";
          detalhesBotao.setAttribute("aria-expanded", "false");
          detalhesBotao.setAttribute(
            "aria-label",
            `Exibir detalhes de ${jogador.nome}`,
          );
          pontos.textContent = exibindoChuteira
            ? Math.round(Number(jogador.golsPonderados) || 0).toLocaleString(
                "pt-BR",
              )
            : Number(jogador.pontuacao).toLocaleString("pt-BR", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              });
          const adicionarDetalhe = (rotulo, valores) => {
            const grupo = document.createElement("div");
            const titulo = document.createElement("strong");
            const conteudo = document.createElement("span");
            grupo.className = "jja-bola-de-ouro-detalhes-grupo";
            titulo.textContent = rotulo;
            conteudo.textContent = valores.length
              ? valores.join(" · ")
              : "Nenhum registrado";
            grupo.append(titulo, conteudo);
            detalhes.append(grupo);
          };
          const formatarNota = (nota) =>
            Number(nota || 0).toLocaleString("pt-BR", {
              maximumFractionDigits: 1,
            });
          if (exibindoChuteira) {
            adicionarDetalhe("Gols ponderados (arredondados)", [
              `${Math.round(Number(jogador.golsPonderados) || 0)} gols`,
            ]);
            adicionarDetalhe("Gols reais", [
              `${Number(jogador.gols) || 0} gols`,
            ]);
            adicionarDetalhe("Partidas/Jogos", [
              `${Number(jogador.jogos) || 0} partidas`,
            ]);
          } else {
            adicionarDetalhe("Desempenho", [
              `${Number(jogador.gols) || 0} gols`,
              `${Number(jogador.assistencias) || 0} assistências`,
              `${Number(jogador.jogos) || 0} jogos disputados`,
            ]);
            adicionarDetalhe(
              "Campanha Coletiva",
              jogador.campanhasColetivas || [],
            );
            adicionarDetalhe(
              "Títulos individuais",
              jogador.titulosIndividuais || [],
            );
            adicionarDetalhe("Ações da posição", [
              `${jogador.desarmes || 0} desarmes`,
              `${jogador.defesas || 0} defesas`,
              `${jogador.jogosSemSofrer || 0} jogos sem sofrer gols`,
            ]);
            adicionarDetalhe("Pontuação por Pilar", [
              `Individual (75%): ${formatarNota(jogador.notaIndividual)}`,
              `Coletivo (15%): ${formatarNota(jogador.notaColetiva)}`,
              `Participação (10%): ${formatarNota(jogador.notaParticipacao)}`,
            ]);
          }
          detalhesBotao.addEventListener("click", () => {
            const expandido =
              detalhesBotao.getAttribute("aria-expanded") === "true";
            detalhesBotao.setAttribute("aria-expanded", String(!expandido));
            detalhesBotao.setAttribute(
              "aria-label",
              `${expandido ? "Exibir" : "Ocultar"} detalhes de ${jogador.nome}`,
            );
            detalhesBotao.textContent = expandido ? "+" : "−";
            detalhes.hidden = expandido;
          });

          identidade.append(nome, clube);
          item.append(colocacao, identidade, detalhesBotao, pontos, detalhes);
          lista.append(item);
        });
      };
      renderizarRanking();

      const exibirBolaDeOuro = () => {
        exibindoChuteira = false;
        renderizarRanking();
      };
      const exibirChuteiraDeOuro = () => {
        exibindoChuteira = true;
        renderizarRanking();
      };
      abaBola.addEventListener("click", exibirBolaDeOuro);
      abaChuteira.addEventListener("click", exibirChuteiraDeOuro);

      // Empilhar estado do modal na pilha global
      const stack = window.stackModais || (window.stackModais = []);
      stack.push({ tipo: "resumo-temporada", modal: modal, continuar: continuar });

      modal.hidden = false;
      continuar.focus();

      const fechar = () => {
        const modalAnterior = stack.pop();
        modal.hidden = true;
        abaBola.removeEventListener("click", exibirBolaDeOuro);
        abaChuteira.removeEventListener("click", exibirChuteiraDeOuro);
        continuar.removeEventListener("click", fechar);
        document.removeEventListener("keydown", aoTeclar);
        if (modalAnterior && modalAnterior.modal && modalAnterior.modal !== modal) {
          modalAnterior.modal.hidden = false;
          modalAnterior.continuar?.focus?.();
        }
        resolve();
      };
      const aoTeclar = (evento) => {
        if (
          evento.key === "Escape" ||
          (evento.key === "Enter" && evento.target === continuar)
        ) {
          evento.preventDefault();
          fechar();
        }
      };
      continuar.addEventListener("click", fechar);
      document.addEventListener("keydown", aoTeclar);
    });
  }

  async function exibirModalEvento(tipoEvento, mensagem, icone) {
    await aguardarCarregamentoLiberado();
    return new Promise((resolve) => {
      const modal = $("jja-modal-evento");
      const iconeEl = $("jja-evento-icone");
      const titulo = $("jja-evento-titulo");
      const msg = $("jja-evento-mensagem");
      const continuar = $("jja-evento-continuar");
      if (!modal || !continuar) {
        resolve();
        return;
      }

      const mapa = {
        "hat-trick": { icone: "🎩", titulo: "Hat-trick!", cor: "gol" },
        "cartao-amarelo": {
          icone: "🟨",
          titulo: "Cartão amarelo",
          cor: "amarelo",
        },
        "cartao-vermelho": {
          icone: "🟥",
          titulo: "Cartão vermelho",
          cor: "vermelho",
        },
        "suspensao-amarelos": {
          icone: "🟨",
          titulo: "Suspensão",
          cor: "amarelo",
        },
        lesao: { icone: "🩹", titulo: "Lesão leve", cor: "lesao" },
        "lesao-moderada": {
          icone: "🤕",
          titulo: "Lesão moderada",
          cor: "lesao",
        },
        "lesao-grave": { icone: "🏥", titulo: "Lesão grave", cor: "lesao" },
        "lesao-carreira": {
          icone: "💔",
          titulo: "Lesão gravíssima",
          cor: "lesao",
        },
      }[tipoEvento] || { icone: icone || "⚡", titulo: "Evento", cor: "" };

      if (iconeEl) iconeEl.textContent = mapa.icone;
      titulo.textContent = mapa.titulo;
      msg.textContent = mensagem;
      modal.dataset.cor = mapa.cor;

      // Empilhar estado do modal na pilha global
      const stack = window.stackModais || (window.stackModais = []);
      stack.push({ tipo: "resumo-temporada", modal: modal, continuar: continuar });

      modal.hidden = false;
      continuar.focus();

      const fechar = () => {
        const modalAnterior = stack.pop();
        modal.hidden = true;
        continuar.removeEventListener("click", fechar);
        document.removeEventListener("keydown", aoTeclar);
        modal.removeEventListener("click", aoClicarFora);
        if (modalAnterior && modalAnterior.modal && modalAnterior.modal !== modal) {
          modalAnterior.modal.hidden = false;
          modalAnterior.continuar?.focus?.();
        }
        resolve();
      };
      const aoTeclar = (e) => {
        if (e.key === "Escape" || e.key === "Enter") {
          e.preventDefault();
          fechar();
        }
      };
      const aoClicarFora = (e) => {
        if (e.target === modal) fechar();
      };
      continuar.addEventListener("click", fechar);
      document.addEventListener("keydown", aoTeclar);
      modal.addEventListener("click", aoClicarFora);
    });
  }

  async function exibirModalDisputaCamisa(nomeCompanheiro, numero) {
    await aguardarCarregamentoLiberado();
    if (!estado || !estado.clubeId) return;
    const clube = obterClube(estado.clubeId);
    const clubeNome = clube?.nome || "seu clube";
    const perguntar =
      typeof confirmarAcao === "function"
        ? confirmarAcao
        : (msg) => Promise.resolve(window.confirm(msg));
    const ceder = await perguntar(
      `${nomeCompanheiro}, novo companheiro do ${clubeNome}, pediu para ficar com a camisa ${numero}, que é sua. Deseja cedê-la? Ceder agrada o elenco; recusar pode gerar atrito e custar reputação.`,
      `Disputa pela camisa ${numero}`,
    );
    let carreira = null;
    try {
      carreira =
        typeof obterCarreiraAtual === "function" ? obterCarreiraAtual() : null;
    } catch {}
    const elenco = estado.elencosLiga?.[estado.clubeId] || [];
    const usuario = elenco.find(
      (j) => String(j.id) === String(estado.carreiraId),
    );
    const companheiro = elenco.find(
      (j) =>
        String(j.id) !== String(estado.carreiraId) &&
        j.nome === nomeCompanheiro,
    );

    if (ceder) {
      const novoNumero =
        typeof window.FootMainCamisa?.obterLivre === "function"
          ? window.FootMainCamisa.obterLivre(estado.clubeId, estado.posicao)
          : obterNumeroCamisaPadrao(estado.posicao, [numero]);
      if (companheiro) companheiro.camisa = [numero];
      if (usuario) usuario.camisa = [novoNumero];
      estado.camisa = novoNumero;
      if (carreira) {
        carreira.camisa = novoNumero;
        carreira.confiancaClube = Math.min(
          10,
          Math.max(0, Number(carreira.confiancaClube ?? 5) + 1),
        );
        if (typeof salvarCarreiraAtual === "function")
          salvarCarreiraAtual(carreira);
      }
      if (typeof mostrarAvisoCamisa === "function") {
        await mostrarAvisoCamisa(
          "Camisa cedida",
          `Você cedeu a camisa <span class="modal-numero-camisa">${numero}</span> para <strong>${nomeCompanheiro}</strong> e passou a usar a <span class="modal-numero-camisa">${novoNumero}</span>.<br><br>O elenco aprovou sua atitude (confiança +1).`,
          "🤝",
        );
      } else {
        window.alert(
          `Você cedeu a camisa ${numero} para ${nomeCompanheiro} e passou a usar a ${novoNumero}. O elenco aprovou sua atitude (confiança +1).`,
        );
      }
    } else {
      if (carreira) {
        carreira.confiancaClube = Math.max(
          0,
          Number(carreira.confiancaClube ?? 5) - 1,
        );
        carreira.reputacaoGeral = Math.max(
          0,
          Number(carreira.reputacaoGeral || 0) - 3,
        );
        if (typeof salvarCarreiraAtual === "function")
          salvarCarreiraAtual(carreira);
      }
      if (typeof mostrarAvisoCamisa === "function") {
        await mostrarAvisoCamisa(
          "Camisa mantida",
          `Você manteve a camisa <span class="modal-numero-camisa">${numero}</span>, mas a discussão com <strong>${nomeCompanheiro}</strong> custou reputação no <strong>${clubeNome}</strong>.<br><br>Confiança -1 · Reputação -3`,
          "⚠️",
        );
      } else {
        window.alert(
          `Você manteve a camisa ${numero}, mas a discussão com ${nomeCompanheiro} custou reputação no ${clubeNome} (confiança -1, reputação -3).`,
        );
      }
    }
  }

  function garantirUnicidadeCamisaUsuario() {
    if (!estado || !estado.clubeId || !estado.carreiraId) return;
    const elenco = estado.elencosLiga?.[estado.clubeId] || [];
    const usuario = elenco.find(
      (j) => String(j.id) === String(estado.carreiraId),
    );
    if (!usuario) return;

    const numeroDo = (j) =>
      Number(Array.isArray(j.camisa) ? j.camisa[0] : j.camisa);
    const numeroUsuario = obterCamisaUsuario();
    if (!numeroUsuario) return;

    const ocupados = new Set();
    elenco.forEach((j) => {
      if (String(j.id) === String(estado.carreiraId)) return;
      const n = numeroDo(j);
      if (Number.isInteger(n) && n >= 1 && n <= 99) ocupados.add(n);
    });

    const dono = elenco.find(
      (j) =>
        String(j.id) !== String(estado.carreiraId) &&
        numeroDo(j) === numeroUsuario,
    );
    if (!dono) {
      usuario.camisa = [numeroUsuario];
      return;
    }

    for (let n = 1; n <= 99; n++) {
      if (!ocupados.has(n)) {
        dono.camisa = [n];
        break;
      }
    }
    usuario.camisa = [numeroUsuario];
  }

  function avaliarDisputaCamisaCompanheiro() {
    if (
      !estado ||
      !estado.clubeId ||
      !estado.carreiraId ||
      !titularidadeProfissionalAtiva(estado.clubeId) ||
      estado.camisaDisputaAno === estado.ano
    )
      return;
    const numero = obterCamisaUsuario();
    if (!numero) return;
    const elenco = estado.elencosLiga?.[estado.clubeId] || [];
    const candidatos = elenco.filter(
      (j) =>
        String(j.id) !== String(estado.carreiraId) &&
        !String(j.id).startsWith("real:"),
    );
    if (!candidatos.length) return;
    const companheiro =
      candidatos[Math.floor(Math.random() * candidatos.length)];
    estado.camisaDisputaAno = estado.ano;
    filaModaisPartida.push({
      tipo: "camisa-disputa",
      nome: companheiro.nome || "um novo companheiro",
      numero,
    });
  }

  async function exibirModalUltimaPartida() {
    await aguardarCarregamentoLiberado();
    return new Promise((resolve) => {
      const modal = $("jja-modal-ultima-partida");
      const continuar = $("jja-ultima-partida-continuar");
      if (!modal || !continuar) {
        resolve();
        return;
      }

      // Empilhar estado do modal na pilha global
      const stack = window.stackModais || (window.stackModais = []);
      stack.push({ tipo: "resumo-temporada", modal: modal, continuar: continuar });

      modal.hidden = false;
      continuar.focus();

      const fechar = () => {
        const modalAnterior = stack.pop();
        modal.hidden = true;
        continuar.removeEventListener("click", fechar);
        document.removeEventListener("keydown", aoTeclar);
        modal.removeEventListener("click", aoClicarFora);
        if (modalAnterior && modalAnterior.modal && modalAnterior.modal !== modal) {
          modalAnterior.modal.hidden = false;
          modalAnterior.continuar?.focus?.();
        }
        resolve();
      };
      const aoTeclar = (evento) => {
        if (evento.key === "Escape" || evento.key === "Enter") {
          evento.preventDefault();
          fechar();
        }
      };
      const aoClicarFora = (evento) => {
        if (evento.target === modal) fechar();
      };
      continuar.addEventListener("click", fechar);
      document.addEventListener("keydown", aoTeclar);
      modal.addEventListener("click", aoClicarFora);
    });
  }

  function escapar(texto) {
    return String(texto ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  }

  async function processarFilaModaisTitulos() {
    // Na simulação da temporada completa, as conquistas ficam no resumo final.
    // Os modais individuais de títulos são reservados para a simulação partida a partida.
    if (simulandoCarreira) {
      filaModaisPartida = [];
      return;
    }
    const tiposPermitidos = new Set(["bola-de-ouro", "resumo-temporada"]);
    filaModaisPartida = filaModaisPartida.filter((item) =>
      tiposPermitidos.has(item.tipo),
    );
    if (filaModaisPartida.length > 0) {
      await processarFilaModais();
    }
  }
  function sortearPoisson(lambda) {
    const limite = Math.exp(-Math.max(0, lambda));
    let p = 1,
      k = 0;
    do {
      k++;
      p *= Math.random();
    } while (p > limite && k < 12);
    return k - 1;
  }
  function clubesDisponiveis() {
    if (clubesDisponiveisCache) return clubesDisponiveisCache;
    const clubes = [
      ...(typeof CLUBES !== "undefined" ? CLUBES : []),
      ...(typeof CLUBES_BASE !== "undefined" ? CLUBES_BASE : []),
    ];
    clubesDisponiveisCache = [
      ...new Map(
        clubes
          .filter((c) => c && c.id && c.nome && c.liga)
          .map((c) => [c.id, c]),
      ).values(),
    ];
    return clubesDisponiveisCache;
  }

  function forcaClube(clube) {
    if (!clube?.id) return 65;
    const cfg = typeof getConfig === "function" ? getConfig() : {};
    const forcaConfig = Number(cfg.clubes?.potencias?.[clube.id]);
    const chave = `${clube.id}:${Number.isFinite(forcaConfig) ? forcaConfig : "regional"}`;
    if (forcasClubesCache.has(chave)) return forcasClubesCache.get(chave);
    let forca;
    if (Number.isFinite(forcaConfig) && forcaConfig > 0) {
      forca = Math.max(35, Math.min(99, forcaConfig));
    } else if (
      typeof FORCAS_CLUBES_REGIONAIS !== "undefined" &&
      FORCAS_CLUBES_REGIONAIS[clube.id]
    ) {
      forca = Math.max(35, Math.min(99, FORCAS_CLUBES_REGIONAIS[clube.id]));
    } else {
      forca = 65;
    }
    forcasClubesCache.set(chave, forca);
    return forca;
  }

  /**
   * Gera N rodadas de uma fase liga usando o método do círculo (round-robin).
   * n = 36 → 35 rodadas possíveis, pegamos apenas as 8 primeiras.
   * Cada time enfrenta 8 adversários diferentes.
   */
  function gerarAgendaFaseLiga(teamIds, numRounds) {
    const ids = [...teamIds];
    if (ids.length % 2 !== 0) ids.push(null); // bye
    const n = ids.length;
    if (n < 2) return [];

    const agenda = [];
    const fixed = ids[0];
    const rotation = ids.slice(1);

    for (let r = 0; r < numRounds; r++) {
      const current = [fixed, ...rotation];
      const roundGames = [];
      for (let i = 0; i < n / 2; i++) {
        const casaId = current[i];
        const foraId = current[n - 1 - i];
        if (casaId == null || foraId == null) continue;
        if ((r + i) % 2 === 0) roundGames.push({ casaId, foraId });
        else roundGames.push({ casaId: foraId, foraId: casaId });
      }
      agenda.push(roundGames);
      rotation.unshift(rotation.pop());
    }
    return agenda;
  }

  function calcularTabelaContinental(torneioId, timeIds) {
    const chaveCache = JSON.stringify([torneioId, timeIds]);
    const tabelaEmCache = cacheTabelasContinentais.get(chaveCache);
    if (tabelaEmCache?.versao === versaoResultados) {
      return tabelaEmCache.tabela.map((time) => ({ ...time }));
    }

    const tabela = timeIds.map((id) => ({
      id,
      nome: obterClube(id)?.nome || "Clube",
      pts: 0,
      pj: 0,
      v: 0,
      e: 0,
      d: 0,
      gm: 0,
      gc: 0,
      sg: 0,
    }));

    const tabelaPorId = new Map(tabela.map((time) => [time.id, time]));
    for (const jogo of estado.partidas) {
      if (
        jogo.torneioId !== torneioId ||
        (jogo.tipo !== "grupo" && jogo.tipo !== "grupo-ia") ||
        jogo.status !== "concluida"
      )
        continue;
      const casaId =
        jogo.tipo === "grupo"
          ? jogo.casa
            ? estado.clubeId
            : jogo.adversarioId
          : jogo.casaId;
      const foraId =
        jogo.tipo === "grupo"
          ? jogo.casa
            ? jogo.adversarioId
            : estado.clubeId
          : jogo.foraId;
      const golsCasa = jogo.golsCasa || 0;
      const golsFora = jogo.golsFora || 0;
      const casa = tabelaPorId.get(casaId);
      const fora = tabelaPorId.get(foraId);
      if (!casa || !fora) continue;

      casa.pj++;
      fora.pj++;
      casa.gm += golsCasa;
      casa.gc += golsFora;
      fora.gm += golsFora;
      fora.gc += golsCasa;

      if (golsCasa > golsFora) {
        casa.pts += 3;
        casa.v++;
        fora.d++;
      } else if (golsFora > golsCasa) {
        fora.pts += 3;
        fora.v++;
        casa.d++;
      } else {
        casa.pts += 1;
        fora.pts += 1;
        casa.e++;
        fora.e++;
      }
    }

    tabela.forEach((t) => (t.sg = t.gm - t.gc));
    tabela.sort((a, b) => b.pts - a.pts || b.sg - a.sg || b.gm - a.gm);
    cacheTabelasContinentais.set(chaveCache, {
      versao: versaoResultados,
      tabela,
    });
    return tabela.map((time) => ({ ...time }));
  }

  function renderizarTabelaContinental(torneioId, timeIds) {
    const tabela = calcularTabelaContinental(torneioId, timeIds);
    const ehCopinha = estado.partidas.some(
      (partida) =>
        partida.torneioId === torneioId && partida.competicao === "Copinha",
    );
    const nomeGrupoCopinha = ehCopinha
      ? Object.entries(estado.copinha?.grupos || {}).find(
          ([, ids]) =>
            ids.length === timeIds.length &&
            ids.every((id) => timeIds.includes(id)),
        )?.[0]
      : "";
    const conf =
      CONTINENTAL_CONFS[
        Object.keys(CONTINENTAL_CONFS).find((c) =>
          estado.partidas.some(
            (p) => p.torneioId === torneioId && p.competicao === c,
          ),
        )
      ] || {};
    const cutoff = ehCopinha
      ? 2
      : conf.formato === "fase-liga"
        ? conf.classificadosParaKnockout
        : conf.classificadosPorGrupo;

    return `${ehCopinha ? `<p class="jja-grupo-resumo"><strong>Grupo ${escapar(nomeGrupoCopinha || "")}</strong> · Os dois primeiros avançam às quartas de final.</p>` : ""}
        <div class="jja-tabela-grupo-container">
            <table class="jja-tabela jja-tabela-grupo">
                <thead><tr>
                    <th>#</th><th>Clube</th><th>Pts</th><th>J</th>
                    <th class="hide-mobile">VIT</th><th class="hide-mobile">E</th>
                    <th class="hide-mobile">DER</th><th class="hide-mobile">GM</th>
                    <th class="hide-mobile">GC</th><th>SG</th>
                </tr></thead>
                <tbody>
                    ${tabela
                      .map((t, i) => {
                        const qualificado = cutoff && i < cutoff;
                        return `<tr class="${t.id === estado.clubeId ? "meu-clube" : ""} ${qualificado ? "qualificado" : ""}">
                            <td>${i + 1}</td>
                            <td class="jja-clube-celula">${htmlEscudoClube(clubesDisponiveis().find((clube) => clube.id === t.id) || { id: t.id, nome: t.nome, liga: estado.liga }, "pequeno")}${escapar(t.nome)}</td>
                            <td><strong>${t.pts}</strong></td>
                            <td>${t.pj}</td>
                            <td class="hide-mobile">${t.v}</td>
                            <td class="hide-mobile">${t.e}</td>
                            <td class="hide-mobile">${t.d}</td>
                            <td class="hide-mobile">${t.gm}</td>
                            <td class="hide-mobile">${t.gc}</td>
                            <td>${t.sg > 0 ? "+" : ""}${t.sg}</td>
                        </tr>`;
                      })
                      .join("")}
                </tbody>
            </table>
        </div>`;
  }

  function disponibilidadeInicial(jogosLesao = 0) {
    return {
      jogosLesao: Math.max(0, Math.floor(Number(jogosLesao) || 0)),
      suspensoes: { clube: 0, selecao: 0 },
      amarelos: { clube: 0, selecao: 0 },
      lesaoCarreira: false,
    };
  }
  function desempenhoPosicionalInicial() {
    return {
      jogos: 0,
      vitorias: 0,
      jogosSemSofrer: 0,
      gols: 0,
      assistencias: 0,
      acoes: {},
    };
  }
  function registrarAcaoPosicional(opcao, sucesso) {
    const desempenho = (estado.desempenhoPosicional ||=
      desempenhoPosicionalInicial());
    const acao = (desempenho.acoes[opcao.tipo] ||= {
      tentativas: 0,
      sucessos: 0,
    });
    acao.tentativas++;
    if (sucesso) acao.sucessos++;
  }
  function calcularDesempenhoPosicional(
    posicao,
    desempenho,
    estatisticas = {},
  ) {
    const jogos = Math.max(1, Number(desempenho.jogos) || 0);
    const porJogo = (tipo) =>
      (Number(desempenho.acoes?.[tipo]?.sucessos) || 0) / jogos;
    const gols = (Number(desempenho.gols) || 0) / jogos;
    const assistencias = (Number(desempenho.assistencias) || 0) / jogos;
    const desarmes = (Number(estatisticas.desarmes) || 0) / jogos;
    const defesas = (Number(estatisticas.defesas) || 0) / jogos;
    const vitorias = (Number(desempenho.vitorias) || 0) / jogos;
    const jogosSemSofrer = (Number(desempenho.jogosSemSofrer) || 0) / jogos;
    const categoria = ["PE", "CA", "PD"].includes(posicao)
      ? "ata"
      : ["ME", "MC", "MD"].includes(posicao)
        ? "me"
        : posicao === "GOL"
          ? "go"
          : "zag";
    const pontuacao =
      typeof calcularPontuacaoDesempenho === "function"
        ? calcularPontuacaoDesempenho(categoria, {
            gols,
            assistencias,
            desarmes,
            defesas,
            jogosSemSofrer,
            passe: porJogo("passe"),
            drible: porJogo("drible"),
            reposicao: porJogo("reposicao"),
            vitorias,
          })
        : 0;
    return { categoria, pontuacao };
  }
  function aplicarDesempenhoPosicional(temporada) {
    const desempenho =
      estado.desempenhoPosicional || desempenhoPosicionalInicial();
    const { categoria, pontuacao } = calcularDesempenhoPosicional(
      estado.posicao,
      desempenho,
      estado.estatisticas,
    );
    const carreira =
      typeof obterCarreiraAtual === "function" ? obterCarreiraAtual() : {};
    const aumentoDesempenho = pontuacao >= 1.2 ? 2 : pontuacao >= 0.45 ? 1 : 0;
    const aumentoTreino = servicoPatrimonioAtivo(
      carreira,
      "preparadorFisico",
    )
      ? 2
      : 0;
    const atributosPrincipais =
      (typeof ATRIBUTOS_PRINCIPAIS_POSICAO === "object"
        ? ATRIBUTOS_PRINCIPAIS_POSICAO[categoria]
        : null) || [];
    const baseAtributos =
      typeof normalizarAtributos === "function"
        ? normalizarAtributos(
            estado.atributos || temporada.atributos,
            categoria,
            estado.idade,
          )
        : { ...(estado.atributos || temporada.atributos || {}) };
    const aplicarVariacoes =
      typeof aplicarVariacoesAtributos === "function"
        ? aplicarVariacoesAtributos
        : (atributos) => atributos;
    const registrar =
      typeof registrarEvolucaoAtributos === "function"
        ? registrarEvolucaoAtributos
        : () => {};
    const diferenca =
      typeof diferencaAtributos === "function"
        ? diferencaAtributos
        : () => ({});

    const variacoesDesempenho = Object.fromEntries(
      atributosPrincipais.map((chave) => [chave, aumentoDesempenho]),
    );
    const comDesempenho = aplicarVariacoes(
      baseAtributos,
      categoria,
      carreira.potencial,
      variacoesDesempenho,
    );
    registrar(
      temporada,
      "desempenho",
      diferenca(baseAtributos, comDesempenho),
    );

    const variacoesTreino = Object.fromEntries(
      atributosPrincipais.map((chave) => [chave, aumentoTreino]),
    );
    const chaveTreino =
      typeof ATRIBUTOS_NOMES === "object" &&
      ATRIBUTOS_NOMES[carreira.treinoFocado]
        ? carreira.treinoFocado
        : "";
    if (
      chaveTreino &&
      servicoPatrimonioAtivo(carreira, "treinoFocado")
    ) {
      variacoesTreino[chaveTreino] = (variacoesTreino[chaveTreino] || 0) + 1;
    }
    const atributos = aplicarVariacoes(
      comDesempenho,
      categoria,
      carreira.potencial,
      variacoesTreino,
    );
    registrar(temporada, "treino", diferenca(comDesempenho, atributos));

    const familiaridade =
      typeof obterFamiliaridadePosicao === "function"
        ? obterFamiliaridadePosicao(carreira, estado.posicao || categoria)
        : 100;
    const overallBase =
      typeof calcularOverall === "function" && estado.atributos
        ? calcularOverall(categoria, estado.atributos)
        : Number(estado.overall) || Number(temporada.overall) || 0;
    const overall =
      typeof calcularOverallComFamiliaridade === "function"
        ? calcularOverallComFamiliaridade(categoria, atributos, familiaridade)
        : overallBase;
    estado.atributos = atributos;
    estado.overall = overall;
    estado.desempenhoPosicional = desempenho;
    temporada.atributos = atributos;
    temporada.overall = overall;
    return { pontuacao, overallBase, overall };
  }
  function obterHistoricoCarreira(carreira) {
    const historico = typeof lerHistorico === "function" ? lerHistorico() : [];
    return historico.filter(
      (t) => String(t.carreiraId) === String(carreira.id),
    );
  }

  function atualizarResumoCarreira(carreira, historico, temporada) {
    const resumo = {
      ...(carreira.resumoEstatisticas ||
        (typeof somarTotaisHistorico === "function"
          ? somarTotaisHistorico(historico)
          : {})),
    };
    const valoresTemporada = {
      jogos: temporada.jogos,
      gols: temporada.gols,
      assistencias: temporada.assistencias,
      jogosClube: temporada.jogosClube ?? temporada.jogos,
      golsClube: temporada.golsClube ?? temporada.gols,
      assistenciasClube: temporada.assistenciasClube ?? temporada.assistencias,
      jogosSelecao: temporada.jogosSelecao,
      golsSelecao: temporada.golsSelecao,
      assistenciasSelecao: temporada.assistenciasSelecao,
      caps: temporada.jogosSelecao,
      motm: temporada.motm,
      cartaoAmarelo: temporada.cartaoAmarelo,
      cartaoVermelho: temporada.cartaoVermelho,
      cleanSheets: temporada.cleanSheets,
      penaltisDefendidos: temporada.penaltisDefendidos,
      penaltisCometidos: temporada.penaltisCometidos,
      minutosJogados: temporada.minutosJogados,
      driblesCompletos: temporada.driblesCompletos,
      desarmes: temporada.desarmes,
      defesas: temporada.defesas,
      jogadasCriadas: temporada.jogadasCriadas,
      premios:
        typeof contarPremios === "function"
          ? contarPremios(temporada)
          : (temporada.trofeusColetivos || []).length +
            (temporada.trofeusIndividuais || []).length,
    };
    Object.entries(valoresTemporada).forEach(([campo, valor]) => {
      resumo[campo] = (Number(resumo[campo]) || 0) + (Number(valor) || 0);
    });
    carreira.resumoEstatisticas = resumo;

    const porClube = carreira.estatisticasPorClube || {};
    if (!carreira.estatisticasPorClube) {
      historico.forEach((item) => {
        if (!item.clube) return;
        const dados = (porClube[item.clube] ||= {
          jogos: 0,
          gols: 0,
          assistencias: 0,
        });
        dados.jogos += Number(item.jogosClube ?? item.jogos) || 0;
        dados.gols += Number(item.golsClube ?? item.gols) || 0;
        dados.assistencias +=
          Number(item.assistenciasClube ?? item.assistencias) || 0;
      });
    }
    if (temporada.clube) {
      const dados = (porClube[temporada.clube] ||= {
        jogos: 0,
        gols: 0,
        assistencias: 0,
      });
      dados.jogos += Number(temporada.jogosClube ?? temporada.jogos) || 0;
      dados.gols += Number(temporada.golsClube ?? temporada.gols) || 0;
      dados.assistencias +=
        Number(temporada.assistenciasClube ?? temporada.assistencias) || 0;
    }
    carreira.estatisticasPorClube = porClube;
  }

  function carreiraEncerrada(carreira, historico) {
    if (!historico.length) return false;
    const ultimaTemporada = historico[historico.length - 1];
    const idadeLimite = Math.min(
      50,
      Number(carreira.idadeLimite) || Number(ultimaTemporada.idadeLimite) || 40,
    );
    const constaNoRanking =
      typeof lerRanking === "function" &&
      lerRanking().some(
        (registro) => String(registro.id) === String(carreira.id),
      );
    return (
      !!carreira.aposentadoriaVoluntaria ||
      !!ultimaTemporada.lesaoCarreira ||
      Number(ultimaTemporada.idade) >= idadeLimite ||
      constaNoRanking
    );
  }

  function limitarAnoInicial(ano, fallback = 2026) {
    const numero = Number(ano);
    const anoValido =
      Number.isFinite(numero) && numero !== 0 ? numero : fallback;
    return Math.min(2050, Math.max(2000, Math.floor(anoValido)));
  }

  function atualizarCampoAnoInicial(carreira, historico) {
    const campo = $("ano-inicial-carreira");
    if (!campo) return;
    const temporadas = Array.isArray(historico) ? historico : [];
    const progressoAtivo =
      estado && String(estado.carreiraId) === String(carreira?.id);
    const carreiraAtiva =
      !carreiraEncerrada(carreira || {}, temporadas) &&
      (temporadas.length > 0 || progressoAtivo);
    if (carreiraAtiva) {
      const anoSalvo =
        Number(carreira?.anoInicial) ||
        Number(temporadas[0]?.ano) ||
        Number(estado?.ano);
      const anoJogadorReal = Math.floor(
        Number(carreira?.realPlayer?.anoInicio),
      );
      if (Number.isFinite(anoJogadorReal) && anoJogadorReal > 0) {
        campo.value = String(anoJogadorReal);
      } else if (anoSalvo) campo.value = String(limitarAnoInicial(anoSalvo));
    }
    campo.disabled = carreiraAtiva;
  }

  function temporadaEmAndamento(carreira) {
    return (
      !!estado &&
      String(estado.carreiraId) === String(carreira.id) &&
      !estado.salvaOficialmente &&
      estado.partidas.some(
        (partida) => partida.status === "agendada" && !ehPartidaDeIA(partida),
      )
    );
  }

  function ehPartidaDeIA(partida) {
    return partida?.tipo === "grupo-ia" || partida?.tipo === "selecao-grupo-ia";
  }

  function adaptacaoTreinadorInicial() {
    return {
      clubeId: "",
      fase: "avaliacao",
      partidasClube: 0,
      partidasDecisivas: 0,
      jogosSemUso: 0,
      desempenhoInicial: 0,
      rompimentoSolicitado: false,
    };
  }

  function normalizarAdaptacaoTreinador() {
    const adaptacaoTreinadorSalva = estado.adaptacaoTreinador || {};
    estado.adaptacaoTreinador = {
      ...adaptacaoTreinadorInicial(),
      ...adaptacaoTreinadorSalva,
      clubeId: adaptacaoTreinadorSalva.clubeId || estado.clubeId || "",
    };
    if (estado.adaptacaoTreinador.clubeId !== estado.clubeId) {
      estado.adaptacaoTreinador = {
        ...adaptacaoTreinadorInicial(),
        clubeId: estado.clubeId,
      };
      estado.relacaoTreinador = 60;
    }
    estado.adaptacaoTreinador.partidasClube =
      Math.max(0, Number(estado.adaptacaoTreinador.partidasClube) || 0);
    estado.adaptacaoTreinador.jogosSemUso =
      Math.max(0, Number(estado.adaptacaoTreinador.jogosSemUso) || 0);
    estado.adaptacaoTreinador.desempenhoInicial =
      Number(estado.adaptacaoTreinador.desempenhoInicial) || 0;
    return estado.adaptacaoTreinador;
  }

  function obterChanceJogarComAdaptacao(chanceBase) {
    normalizarAdaptacaoTreinador();
    const adaptacao = estado.adaptacaoTreinador;
    if (
      adaptacao.fase === "afastado" &&
      adaptacao.desempenhoInicial >= 8 &&
      Number(estado.relacaoTreinador) >= 70
    ) {
      adaptacao.fase = "confirmado";
    }
    // A avaliação inicial não deve impedir o jogador de entrar em campo:
    // ele precisa de oportunidades reais para conquistar a titularidade.
    if (adaptacao.partidasClube < 5 && adaptacao.fase === "avaliacao") {
      return Math.max(0.58, Math.min(0.92, chanceBase * 0.9));
    }
    if (adaptacao.fase === "afastado") {
      return Math.max(0.62, Math.min(0.86, chanceBase * 0.82));
    }
    return chanceBase;
  }

  function estimarOverallElenco(jogador) {
    if (String(jogador.id) === String(estado.carreiraId))
      return Math.max(
        1,
        Math.min(
          99,
          (Number(estado.overall) || 50) +
            Math.max(0, Number(jogador.bonusTitularidade) || 0),
        ),
      );
    const pesoRanking = Math.max(0.5, Number(jogador.pesoRanking) || 1);
    return Math.max(
      35,
      Math.min(90, 48 + Math.log2(pesoRanking) * 10),
    );
  }

  function obterOverallExibidoElenco(jogador) {
    const id = String(jogador?.id || "");
    const idCarreira = String(estado?.carreiraId || "");
    const jogadorUsuario =
      jogador?.usuario === true ||
      id === idCarreira ||
      id === `usuario:${idCarreira}`;
    const overallBase = jogadorUsuario
      ? Number(estado?.overall)
      : Number(jogador?.overall);
    if (Number.isFinite(overallBase) && overallBase > 0) {
      return Math.max(1, Math.min(99, Math.round(overallBase)));
    }
    return Math.round(estimarOverallElenco(jogador) || 0);
  }

  function obterAtributosParaModal(jogador, posicao, overall) {
    const id = String(jogador?.id || "");
    const idCarreira = String(estado?.carreiraId || "");
    const usuario =
      jogador?.usuario === true ||
      id === idCarreira ||
      id === `usuario:${idCarreira}`;
    const atributosCadastrados =
      (usuario ? estado?.atributos : null) ||
      jogador?.atributos ||
      null;
    const chaves = typeof ATRIBUTOS_NOMES === "object"
      ? Object.keys(ATRIBUTOS_NOMES)
      : [];
    if (
      chaves.length &&
      atributosCadastrados &&
      chaves.every((chave) => Number.isFinite(Number(atributosCadastrados[chave])))
    ) {
      return {
        atributos: Object.fromEntries(
          chaves.map((chave) => [
            chave,
            Math.max(1, Math.min(99, Math.round(Number(atributosCadastrados[chave])))),
          ]),
        ),
        estimado: false,
      };
    }

    const categoria =
      typeof normalizarPosicao === "function"
        ? normalizarPosicao(posicao) || "ata"
        : "ata";
    const idade = Number(jogador?.idade) || Number(estado?.idade) || 25;
    const base =
      typeof normalizarAtributos === "function"
        ? normalizarAtributos(null, categoria, idade)
        : Object.fromEntries(chaves.map((chave) => [chave, overall]));
    const overallBase =
      typeof calcularOverall === "function"
        ? calcularOverall(categoria, base)
        : overall;
    const diferenca = Math.round(overall - overallBase);
    return {
      atributos: Object.fromEntries(
        chaves.map((chave) => [
          chave,
          Math.max(1, Math.min(99, Math.round(Number(base[chave]) + diferenca))),
        ]),
      ),
      estimado: true,
    };
  }

  function ehPartidaImportanteParaEscalacao(partida) {
    return (
      partida?.tipo === "mata-mata" ||
      ehPartidaFinal(partida)
    );
  }

  function titularidadeProfissionalAtiva(clubeId = estado?.clubeId) {
    if (!estado || !clubeId) return false;
    const clube = obterClube(clubeId);
    if (!clube || clube.tipo === "base") return false;
    return !(typeof ehClubeBase === "function" && ehClubeBase(clubeId));
  }

  function obterChanceJogarComDisputaPosicao(
    chanceBase,
    partida,
    clubeId,
  ) {
    if (
      !estado ||
      partida?.tipo === "selecao" ||
      !titularidadeProfissionalAtiva(clubeId)
    ) return chanceBase;

    normalizarAdaptacaoTreinador();
    const chanceComAdaptacao = obterChanceJogarComAdaptacao(chanceBase);
    prepararElencosLiga([clubeId]);

    const elenco = estado.elencosLiga?.[clubeId] || [];
    const posicao = String(estado.posicao || "CA").toUpperCase();
    const { formacao, escalacao } = obterEscalacaoTatica(elenco, clubeId);
    const vagaUsuario = escalacao.find(
      (vaga) => String(vaga.jogador?.id) === String(estado.carreiraId),
    );
    const posicaoTatica =
      vagaUsuario?.posicaoTatica ||
      formacao.posicoes.reduce((melhor, candidata) =>
        obterCompatibilidadeTatica(posicao, candidata) >
        obterCompatibilidadeTatica(posicao, melhor)
          ? candidata
          : melhor,
      posicao);
    const compatibilidadeUsuario = obterCompatibilidadeTatica(
      posicao,
      posicaoTatica,
    );
    const overallUsuario = estimarOverallElenco({
      id: estado.carreiraId,
      pesoRanking: 1,
    });
    const confiancaTreinador =
      (Number(estado.relacaoTreinador ?? 60) - 60) * 0.75;
    const pesoUsuario = Math.exp(
      Math.max(
        -3,
        Math.min(
          3,
          (overallUsuario * compatibilidadeUsuario -
            60 +
            confiancaTreinador) /
            16,
        ),
      ),
    );
    const pesoConcorrentes = elenco.reduce((total, jogador) => {
      if (String(jogador.id) === String(estado.carreiraId)) return total;
      const compatibilidade = obterCompatibilidadeTatica(
        String(jogador.posicao || "").toUpperCase(),
        posicaoTatica,
      );
      if (!compatibilidade) return total;
      return (
        total +
        Math.exp(
          Math.max(
            -3,
            Math.min(
              3,
              (estimarOverallElenco(jogador) * compatibilidade - 60) / 16,
            ),
          ),
        )
      );
    }, 0);
    const chanceSerTitular =
      pesoUsuario / (pesoUsuario + pesoConcorrentes);
    if (partida && typeof partida === "object")
      partida.chanceTitularJogador = chanceSerTitular;

    const jogoImportante = ehPartidaImportanteParaEscalacao(partida);
    const chanceEntrarComoReserva = jogoImportante ? 0.18 : 0.42;
    const chanceParticipar =
      chanceSerTitular +
      (1 - chanceSerTitular) * chanceEntrarComoReserva;
    const confiancaParaJogoImportante = jogoImportante
      ? Math.max(
          0.18,
          Math.min(1, (Number(estado.relacaoTreinador ?? 60) + 10) / 85),
        )
      : 1;
    return Math.max(
      0.65,
      Math.min(
        0.99,
        chanceComAdaptacao *
          chanceParticipar *
          confiancaParaJogoImportante,
      ),
    );
  }

  function formatarMinutoPartida(minuto) {
    const m = Math.max(0, Math.min(90, Math.floor(Number(minuto) || 0)));
    return m <= 45 ? `1T ${m}'` : `2T ${m - 45}'`;
  }

  function minutosPorConfianca(relacaoTreinador) {
    const relacao = Math.max(0, Math.min(100, Number(relacaoTreinador) || 0));
    if (relacao < 20) return 10;
    if (relacao < 35) return 30;
    if (relacao < 50) return 45;
    if (relacao < 65) return 60;
    if (relacao < 80) return 75;
    return 90;
  }

  function calcularJanelaMinutosJogador(relacaoTreinador, titular = true) {
    const minutosBase = minutosPorConfianca(relacaoTreinador);
    const minutos = titular ? minutosBase : Math.min(45, minutosBase);
    return {
      inicio: titular ? 0 : 90 - minutos,
      fim: titular ? minutos : 90,
      minutos,
      titular,
    };
  }

  function atualizarRelacaoComPartida(
    participou,
    gols,
    assistencias,
    pelaSelecao,
    motm = false,
  ) {
    if (pelaSelecao || !titularidadeProfissionalAtiva(estado?.clubeId)) return;
    normalizarAdaptacaoTreinador();
    const adaptacao = estado.adaptacaoTreinador;
    adaptacao.partidasClube++;
    const relacaoAtual = Number(estado.relacaoTreinador ?? 60);
    if (!participou) {
      adaptacao.jogosSemUso++;
      estado.relacaoTreinador = Math.max(0, relacaoAtual - 2);
    } else {
      adaptacao.jogosSemUso = 0;
      const impacto = gols * 5 + assistencias * 3 + (motm ? 5 : 0);
      adaptacao.desempenhoInicial += impacto;
      estado.relacaoTreinador = Math.max(
        0,
        Math.min(100, relacaoAtual + Math.max(-3, Math.min(5, impacto))),
      );
    }

    if (adaptacao.partidasClube >= 5 && adaptacao.fase === "avaliacao") {
      if (adaptacao.desempenhoInicial >= 8 && estado.relacaoTreinador >= 55) {
        adaptacao.fase = "confirmado";
        estado.relacaoTreinador = Math.max(55, estado.relacaoTreinador);
      } else {
        adaptacao.fase = "afastado";
        estado.relacaoTreinador = Math.min(35, estado.relacaoTreinador);
      }
    }
    if (
      adaptacao.fase === "afastado" &&
      adaptacao.jogosSemUso >= 6 &&
      estado.relacaoTreinador <= 25
    ) {
      adaptacao.rompimentoSolicitado = true;
    }
  }

  function atualizarTitularidadePorDesempenho(participou, gols, assistencias, motm) {
    if (!participou || !titularidadeProfissionalAtiva(estado?.clubeId)) return;
    prepararElencosLiga([estado.clubeId]);
    const elenco = estado.elencosLiga?.[estado.clubeId] || [];
    const camisaUsuario = obterCamisaUsuario();
    const jogador = elenco.find(
      (item) => String(item.id) === String(estado.carreiraId),
    );
    if (!jogador) return;

    jogador.aparicoesTitularidade = (Number(jogador.aparicoesTitularidade) || 0) + 1;
    const pontosPartida = 0.7 +
      Math.max(0, Number(gols) || 0) * 2.4 +
      Math.max(0, Number(assistencias) || 0) * 1.6 +
      (motm ? 2.2 : 0);
    jogador.bonusTitularidade = Math.min(
      18,
      (Number(jogador.bonusTitularidade) || 0) + pontosPartida,
    );

    const posicao = String(jogador.posicao || estado.posicao || "CA").toUpperCase();
    const concorrentes = elenco.filter(
      (item) => String(item.id) !== String(jogador.id) &&
        String(item.posicao || "").toUpperCase() === posicao,
    );
    const melhorConcorrente = concorrentes.reduce(
      (melhor, item) => Math.max(melhor, estimarOverallElenco(item)),
      0,
    );
    const overallEfetivo = estimarOverallElenco(jogador);

    // Uma titularidade conquistada não é perdida por um sorteio isolado.
    // A promoção exige superar o concorrente direto; o desempenho acumulado
    // ajuda o jogador a ultrapassar atletas com overall maior.
    if (jogador.statusElenco !== "titular" && overallEfetivo >= melhorConcorrente + 0.5) {
      definirStatusElencoJogador(estado.clubeId, estado.carreiraId, "titular");
    } else if (
      jogador.statusElenco === "titular" &&
      melhorConcorrente > overallEfetivo + 8 &&
      jogador.aparicoesTitularidade >= 8
    ) {
      definirStatusElencoJogador(estado.clubeId, estado.carreiraId, "reserva");
    }
    atribuirNumerosCamisa(elenco, camisaUsuario ? [camisaUsuario] : []);
  }

  function sortearEstatisticasJogador(
    partida,
    meuClube,
    golsCasa,
    golsFora,
    participacaoForcada = null,
    minutosForcados = null,
  ) {
    const pos = String(estado.posicao || "CA").toUpperCase();
    const forcaTime = forcaClube(meuClube);
    // O titular depende do nível do jogador em relação ao clube, não só do overall isolado.
    const relacaoTreinador = Number(estado.relacaoTreinador ?? 60);
    const fatorRelacaoTreinador = !titularidadeProfissionalAtiva(meuClube?.id)
      ? 1
      : relacaoTreinador < 20
        ? 0.78
        : relacaoTreinador < 35
          ? 0.86
          : relacaoTreinador < 50
            ? 0.93
            : 1;
    const chanceJogarBase = Math.max(
      0.68,
      Math.min(0.99, (0.9 + (estado.overall - forcaTime) * 0.006) * fatorRelacaoTreinador),
    );
    const chanceJogar = obterChanceJogarComDisputaPosicao(
      chanceJogarBase,
      partida,
      meuClube.id,
    );
    const participou =
      participacaoForcada === null
        ? Math.random() < chanceJogar
        : participacaoForcada;
    if (!participou)
      return {
        participou: false,
        minutos: 0,
        gols: 0,
        assistencias: 0,
        amarelo: 0,
        vermelho: 0,
      };
    const chanceTitular = Number(partida?.chanceTitularJogador);
    const janelaMinutos = minutosForcados
      ? {
          minutos: Math.max(
            1,
            Math.min(90, Math.floor(Number(minutosForcados)) || 90),
          ),
        }
      : calcularJanelaMinutosJogador(
          relacaoTreinador,
          Math.random() <
            (Number.isFinite(chanceTitular) ? chanceTitular : 0.5),
        );
    const fatorMinutos = janelaMinutos.minutos / 90;
    const golsEquipe = partida.casa ? golsCasa : golsFora;
    const rel =
      Math.max(
        0.65,
        Math.min(1.55, 0.82 + (estado.overall - forcaTime) * 0.018),
      ) * fatorMoralJornal();
    const atacante = ["PE", "CA", "PD"].includes(pos);
    const meia = ["ME", "MC", "MD"].includes(pos);
    // A taxa por partida mantém a produção compatível com o calendário de cada competição.
    const baseGol =
      pos === "CA"
        ? 1.08
        : ["PE", "PD"].includes(pos)
          ? 0.78
          : ["ME", "MC", "MD"].includes(pos)
            ? 0.32
            : pos === "GOL"
              ? 0.001
              : 0.09;
    const gols = sortearPoisson(baseGol * rel * fatorMinutos);
    const baseAssist = ["ME", "MC", "MD"].includes(pos)
      ? 0.58
      : ["PE", "PD"].includes(pos)
        ? 0.48
        : pos === "CA"
          ? 0.32
          : pos === "GOL"
            ? 0.001
            : 0.2;
    const assistencias = sortearPoisson(baseAssist * rel * fatorMinutos);
    const cfg = typeof getConfig === "function" ? getConfig() : {};
    const cartoes = cfg.cartoes || {};
    const categoria = ["PE", "CA", "PD"].includes(pos)
      ? "Atacante"
      : ["ME", "MC", "MD"].includes(pos)
        ? "Meia"
        : ["GOL"].includes(pos)
          ? "Goleiro"
          : "Zagueiro";
    const fatorPosicao = Math.max(0, Number(cartoes[`fator${categoria}`] ?? 1));
    const amareloBase = Math.max(0, Number(cartoes.chanceAmareloBase ?? 0.08));
    const vermelhoBase = Math.max(
      0,
      Number(cartoes.chanceVermelhoBase ?? 0.004),
    );
    const segundoAmarelo = Math.max(
      0,
      Math.min(1, Number(cartoes.chanceDoisAmarelosMesmoJogo ?? 0.02)),
    );
    const fatorTempoCartao = Math.max(0.2, fatorMinutos);
    const recebeuAmarelo =
      Math.random() < amareloBase * fatorPosicao * fatorTempoCartao;
    const segundo = recebeuAmarelo && Math.random() < segundoAmarelo;
    const amarelo = (recebeuAmarelo ? 1 : 0) + (segundo ? 1 : 0);
    const vermelhoDireto =
      !segundo && Math.random() < vermelhoBase * fatorTempoCartao;
    const vermelho = segundo || vermelhoDireto ? 1 : 0;
    const motmChance = Math.min(
      0.78,
      0.025 +
        gols * 0.22 +
        assistencias * 0.14 +
        (pos === "GOL" && golsEquipe === 0 ? 0.14 : 0),
    );
    const motm = Math.random() < motmChance;
    return {
      participou: true,
      minutos: janelaMinutos.minutos,
      gols,
      assistencias,
      amarelo,
      vermelho,
      vermelhoDireto,
      motm,
    };
  }

  /* ============================================================
       DISPUTA DE PÊNALTIS
       ------------------------------------------------------------
       - Resolve empates em mata-mata (substitui o sorteio aleatório).
       - Cada cobrança é simulada individualmente e pode ser reproduzida
         pela animação em animations.css.
       - O jogador participa da primeira cobrança quando está em campo
         (ou da primeira defesa, se for goleiro).
       - Pênaltis NÃO entram nas estatísticas normais (gols, assist.).
       ============================================================ */

  function obterChancePenaltiAproveitamento(forcaTime) {
    // 72% base, ajusta ±10% pela força do time (força 35..99).
    const forca = Math.max(35, Math.min(99, Number(forcaTime) || 65));
    return Math.max(0.58, Math.min(0.86, 0.72 + (forca - 65) * 0.0035));
  }

  function simularCobrancaPenalti(timeForca) {
    return Math.random() < obterChancePenaltiAproveitamento(timeForca);
  }

  function obterLancePenaltiInicial(ehGoleiro) {
    if (ehGoleiro) {
      return {
        titulo: "Pênalti defendido",
        contexto:
          "O árbitro marca pênalti. Você precisa escolher o lado e a forma de defender.",
        opcoes: [
          {
            texto: "Defender para a esquerda",
            chance: 0.66,
            direcao: "esquerda",
            tipo: "penalti-defesa",
            atributo: "reflexos",
          },
          {
            texto: "Defender para a direita",
            chance: 0.66,
            direcao: "direita",
            tipo: "penalti-defesa",
            atributo: "reflexos",
          },
          {
            texto: "Esperar o chute e fechar o ângulo",
            chance: 0.62,
            direcao: "centro",
            tipo: "penalti-defesa",
            atributo: "reflexos",
          },
        ],
      };
    }
    const ladoChute = ["esquerda", "direita", "meio"][
      Math.floor(Math.random() * 3)
    ];
    const ladoOposto = ladoChute === "esquerda" ? "direita" : "esquerda";
    return {
      titulo: "Pênalti para decidir",
      contexto: "Você é chamado para cobrar um pênalti. Qual escolha faz?",
      opcoes: [
        {
          texto: `Chutar para a ${ladoChute}`,
          chance: 0.72,
          direcao: ladoChute,
          tipo: "penalti",
          atributo: "finalizacao",
        },
        {
          texto: "Mandar no centro do gol",
          chance: 0.68,
          direcao: "meio",
          tipo: "penalti",
          atributo: "finalizacao",
        },
        {
          texto: `Tentar um chute rasteiro para a ${ladoOposto}`,
          chance: 0.62,
          direcao: ladoOposto,
          tipo: "penalti",
          atributo: "finalizacao",
        },
      ],
    };
  }

  function calcularResultadoCobrancaJogador(opcao) {
    const atributo =
      Number(estado.atributos?.[opcao.atributo]) ||
      Number(estado.overall) ||
      50;
    const chance = Math.max(
      0.2,
      Math.min(
        0.92,
        opcao.chance +
          (Number(estado.overall) - 70) * 0.003 +
          (atributo - 60) * 0.004,
      ),
    );

    if (opcao.tipo === "penalti") {
      const lado = String(opcao.direcao || "meio").toLowerCase();
      const variacao = { esquerda: 0.08, meio: 0.0, direita: -0.08 }[lado] || 0;
      const chancePenalti = Math.max(0.42, Math.min(0.9, chance + variacao));
      const converteu = Math.random() < chancePenalti;
      return {
        gol: converteu,
        mensagem: converteu
          ? lado === "meio"
            ? "Pênalti convertido no meio do gol! Você marcou com categoria."
            : `Pênalti convertido para o ${lado}! O goleiro não conseguiu chegar.`
          : lado === "meio"
            ? "O goleiro adivinhou e defendeu o pênalti no centro."
            : `O goleiro chegou no lado ${lado} e falhou a sua escolha.`,
      };
    }

    if (opcao.tipo === "penalti-defesa") {
      const lado = ["esquerdo", "direito", "centro"][
        Math.floor(Math.random() * 3)
      ];
      const defesa =
        Math.random() < Math.max(0.46, Math.min(0.88, chance + 0.12));
      return {
        gol: !defesa,
        defendeu: defesa,
        mensagem: defesa
          ? `Defesa! Você antecipou a direção ${lado} e segurou o pênalti.`
          : `O atacante marcou para o ${lado}. Você não conseguiu impedir a cobrança.`,
      };
    }

    return { gol: false, mensagem: "Cobrança não realizada." };
  }

  function montarPlacarCobrancas(cobrancas) {
    let golsCasa = 0,
      golsFora = 0;
    cobrancas.forEach((cobranca) => {
      if (!cobranca.gol) return;
      if (cobranca.time === "casa") golsCasa++;
      else golsFora++;
    });
    return { golsCasa, golsFora };
  }

  /**
   * Simula a disputa de pênaltis.
   * - partida.casa define quem é "meu" time (casa ou fora).
   * - Cobranças alternam; começa pelo time do jogador se for de linha,
   *   ou pelo adversário se o jogador for goleiro (assim o jogador participa
   *   da primeira defesa).
   * - "primeiroGolJogador" pode ser pré-computado (via modal).
   * - Se "primeiroGolJogador" for undefined, a cobrança do jogador é auto.
   */
  function simularDisputaPenaltis(partida, meuTime, adversario, opcoes = {}) {
    const euSouCasa = !!partida.casa;
    const meuLado = euSouCasa ? "casa" : "fora";
    const advLado = euSouCasa ? "fora" : "casa";
    const forcaMeu = forcaClube(meuTime);
    const forcaAdv = forcaClube(adversario);

    const ehGoleiro =
      String(estado.posicao || "").toUpperCase() === "GOL" ||
      (typeof chavePosicaoCampo === "function" &&
        chavePosicaoCampo(estado.posicao) === "GOL");
    const jogadorParticipa = opcoes.jogadorParticipa !== false;
    const primeiroGol =
      typeof opcoes.primeiroGolJogador === "boolean"
        ? opcoes.primeiroGolJogador
        : null;

    const cobrancas = [];
    let golsCasa = 0,
      golsFora = 0;
    let playerShotFeito = false;

    // Decide quem começa:
    // - jogador de linha: meu time bate primeiro.
    // - goleiro: adversário bate primeiro (jogador defende a 1ª).
    let vezDoMeuLado = !ehGoleiro;

    const registrar = (time, gol, jogador = false) => {
      cobrancas.push({ time, gol, jogador });
      if (gol) {
        if (time === "casa") golsCasa++;
        else golsFora++;
      }
    };

    const simularCobranca = (time) => {
      const ladoMeu = time === meuLado;
      // Se for a vez do jogador (batedor de linha) e é a primeira cobrança dele:
      if (
        !ehGoleiro &&
        ladoMeu &&
        !playerShotFeito &&
        jogadorParticipa &&
        primeiroGol !== null
      ) {
        playerShotFeito = true;
        registrar(time, primeiroGol, true);
        return;
      }
      // Se for a vez do adversário e o jogador é goleiro (defende a 1ª):
      if (
        ehGoleiro &&
        !ladoMeu &&
        !playerShotFeito &&
        jogadorParticipa &&
        primeiroGol !== null
      ) {
        playerShotFeito = true;
        // Para goleiro, "primeiroGol = true" significa que o jogador SOFREU o gol.
        registrar(time, primeiroGol, true);
        return;
      }
      registrar(
        time,
        simularCobrancaPenalti(ladoMeu ? forcaMeu : forcaAdv),
        false,
      );
    };

    // 5 rodadas padrão
    for (let rodada = 0; rodada < 5; rodada++) {
      // Cobrança 1 da rodada
      simularCobranca(vezDoMeuLado ? meuLado : advLado);
      // Verifica encerramento antecipado após cada cobrança (a partir da 3ª rodada)
      if (rodada >= 2) {
        const cobrancasRestantesMeu = 5 - rodada - (vezDoMeuLado ? 0 : 1);
        const cobrancasRestantesAdv = 5 - rodada - (vezDoMeuLado ? 1 : 0);
        const golsMeu = meuLado === "casa" ? golsCasa : golsFora;
        const golsAdv = meuLado === "casa" ? golsFora : golsCasa;
        if (golsMeu > golsAdv + cobrancasRestantesAdv) {
          return finalizarDisputa(cobrancas, golsCasa, golsFora, meuLado);
        }
        if (golsAdv > golsMeu + cobrancasRestantesMeu) {
          return finalizarDisputa(cobrancas, golsCasa, golsFora, meuLado);
        }
      }
      vezDoMeuLado = !vezDoMeuLado;

      // Cobrança 2 da rodada
      simularCobranca(vezDoMeuLado ? meuLado : advLado);
      if (rodada >= 2) {
        const cobrancasRestantesMeu = 5 - rodada - (vezDoMeuLado ? 1 : 0);
        const cobrancasRestantesAdv = 5 - rodada - (vezDoMeuLado ? 0 : 1);
        const golsMeu = meuLado === "casa" ? golsCasa : golsFora;
        const golsAdv = meuLado === "casa" ? golsFora : golsCasa;
        if (golsMeu > golsAdv + cobrancasRestantesAdv) {
          return finalizarDisputa(cobrancas, golsCasa, golsFora, meuLado);
        }
        if (golsAdv > golsMeu + cobrancasRestantesMeu) {
          return finalizarDisputa(cobrancas, golsCasa, golsFora, meuLado);
        }
      }
      vezDoMeuLado = !vezDoMeuLado;
    }

    // Morte súbita
    let seguranca = 20;
    while (golsCasa === golsFora && seguranca-- > 0) {
      simularCobranca(meuLado);
      simularCobranca(advLado);
    }
    return finalizarDisputa(cobrancas, golsCasa, golsFora, meuLado);
  }

  function finalizarDisputa(cobrancas, golsCasa, golsFora, meuLado) {
    const vencedor =
      golsCasa === golsFora
        ? Math.random() < 0.5
          ? "casa"
          : "fora" // fallback de segurança
        : golsCasa > golsFora
          ? "casa"
          : "fora";
    return {
      cobrancas,
      golsCasa,
      golsFora,
      vencedor,
      vencedorCasa: vencedor === "casa",
      vencedorEhMeuTime: vencedor === meuLado,
    };
  }

  const CHAVES_CACHE_NAO_PERSISTIDAS = new Set([
    "jogadoresDistribuicaoColetiva",
    "resultadosColetivosTemporada",
  ]);

  function serializarEstadoCompacto() {
    return JSON.stringify(estado, (chave, valor) => {
      if (CHAVES_CACHE_NAO_PERSISTIDAS.has(chave)) return undefined;
      if (
        chave !== "rankingGlobalOutrasLigas" ||
        !valor ||
        !Array.isArray(valor.jogadores)
      ) {
        return valor;
      }
      return {
        ano: valor.ano,
        jogadores: valor.jogadores.map((jogador) => ({
          id: jogador.id,
          titulosIndividuais: jogador.titulosIndividuais,
        })),
      };
    });
  }

  function ehErroDeQuota(erro) {
    return (
      erro?.name === "QuotaExceededError" ||
      erro?.code === 22 ||
      erro?.code === 1014
    );
  }

  function salvar() {
    invalidarCachesDerivados();
    const finalizarMedicao = window.FootMainPerformance?.start(
      "salvamento_jogo_a_jogo",
    );
    try {
      const conteudo = serializarEstadoCompacto();
      if (localStorage.getItem(KEY) !== conteudo) {
        localStorage.setItem(KEY, conteudo);
      }
      avisoArmazenamentoExibido = false;
    } catch (e) {
      console.error("Não foi possível salvar a carreira beta", e);
      if (ehErroDeQuota(e) && !avisoArmazenamentoExibido) {
        informar(
          "O armazenamento do navegador está cheio. A carreira não pôde ser salva; libere espaço nos dados deste site e tente novamente.",
          true,
        );
        avisoArmazenamentoExibido = true;
      }
    }
    finalizarMedicao?.();
  }
  function carregar() {
    try {
      const valor = JSON.parse(localStorage.getItem(KEY) || "null");
      if (
        valor &&
        [1, 2, 3, 4].includes(valor.versao) &&
        Array.isArray(valor.partidas) &&
        Array.isArray(valor.tabela) &&
        Array.isArray(valor.rodadas)
      ) {
        estado = valor;
        estado.versao = 4;
        const posicaoLegada = String(
          estado.posicaoClube ||
          estado.posicao ||
          "CA",
        ).toUpperCase();
        estado.posicaoClube = POSICOES_ELENCO_LIGA.includes(posicaoLegada)
          ? posicaoLegada
          : "CA";
        estado.posicaoSelecao = POSICOES_ELENCO_LIGA.includes(
          String(estado.posicaoSelecao || "").toUpperCase(),
        )
          ? String(estado.posicaoSelecao).toUpperCase()
          : estado.posicaoClube;
        estado.pontosReputacaoTemporada = Number(estado.pontosReputacaoTemporada) || 0;
        estado.coletivasTemporada = Number(estado.coletivasTemporada) || 0;
        estado.relacaoTreinador = Number.isFinite(Number(estado.relacaoTreinador)) ? Math.max(0, Math.min(100, Number(estado.relacaoTreinador))) : 60;
        estado.jornal = normalizarEstadoJornal(estado.jornal);
        estado.adaptacaoTreinador = {
          ...adaptacaoTreinadorInicial(),
          ...(estado.adaptacaoTreinador || {}),
        };
        estado.desempenhoPosicional = {
          ...desempenhoPosicionalInicial(),
          ...(estado.desempenhoPosicional || {}),
          acoes: { ...(estado.desempenhoPosicional?.acoes || {}) },
        };
        estado.estatisticas = {
          jogos: 0,
          minutosJogados: 0,
          partidasCompletas: 0,
          gols: 0,
          assistencias: 0,
          jogosClube: 0,
          golsClube: 0,
          assistenciasClube: 0,
          jogosSelecao: 0,
          golsSelecao: 0,
          assistenciasSelecao: 0,
          jogosSelecaoPorCompeticao: {},
          golsSelecaoPorCompeticao: {},
          amarelos: 0,
          vermelhos: 0,
          motm: 0,
          vitorias: 0,
          empates: 0,
          derrotas: 0,
          driblesCompletos: 0,
          desarmes: 0,
          defesas: 0,
          jogadasCriadas: 0,
          ...estado.estatisticas,
        };
        ["driblesCompletos", "desarmes", "defesas", "jogadasCriadas"].forEach(
          (chave) => {
            estado.estatisticas[chave] = Math.max(
              0,
              Number(estado.estatisticas[chave]) || 0,
            );
          },
        );
        if (!Number.isFinite(Number(valor.estatisticas?.jogosClube)))
          estado.estatisticas.jogosClube =
            Number(estado.estatisticas.jogos) || 0;
        if (!Number.isFinite(Number(valor.estatisticas?.golsClube)))
          estado.estatisticas.golsClube = Number(estado.estatisticas.gols) || 0;
        if (!Number.isFinite(Number(valor.estatisticas?.assistenciasClube)))
          estado.estatisticas.assistenciasClube =
            Number(estado.estatisticas.assistencias) || 0;
        estado.trofeusColetivos = estado.trofeusColetivos || [];
        estado.trofeusIndividuais = estado.trofeusIndividuais || [];
        estado.trofeusClube = estado.trofeusClube || [];
        estado.trofeusSelecao = estado.trofeusSelecao || [];
        const disponibilidade = disponibilidadeInicial();
        estado.disponibilidade = {
          ...disponibilidade,
          ...(estado.disponibilidade || {}),
          suspensoes: {
            ...disponibilidade.suspensoes,
            ...(estado.disponibilidade?.suspensoes || {}),
          },
          amarelos: {
            ...disponibilidade.amarelos,
            ...(estado.disponibilidade?.amarelos || {}),
          },
        };

        estado.partidas.forEach((p, index) => {
          if (!p.tipo) p.tipo = "liga";
          if (!p.numero) p.numero = index + 1;
          if (!Number.isFinite(p.rodadaLiga) && p.tipo === "liga")
            p.rodadaLiga = index;
          if (!Number.isFinite(p.data))
            p.data = Date.UTC(
              Number(estado.ano) || 2026,
              1 +
                Math.floor((index / Math.max(1, estado.partidas.length)) * 10),
              4,
              12,
            );
          // Sanitiza dados de pênaltis antigos/parciais
          if (p.penaltis && typeof p.penaltis === "object") {
            const cobrancas = Array.isArray(p.penaltis.cobrancas)
              ? p.penaltis.cobrancas.filter(
                  (c) => c && (c.time === "casa" || c.time === "fora"),
                )
              : [];
            p.penaltis = {
              cobrancas,
              golsCasa: Math.max(
                0,
                Math.floor(Number(p.penaltis.golsCasa) || 0),
              ),
              golsFora: Math.max(
                0,
                Math.floor(Number(p.penaltis.golsFora) || 0),
              ),
              vencedorCasa: !!p.penaltis.vencedorCasa,
            };
          } else {
            delete p.penaltis;
          }
        });
        if (
          estado.calendarioEstatisticoNpc?.versao !== 3 &&
          estado.integrado &&
          !estado.salvaOficialmente
        ) {
          const clubesTemporada = (estado.tabela || [])
            .filter((time) => !String(time.id).startsWith("__rodada__"))
            .map((time) => obterClube(time.id) || time)
            .filter((clube) => clube.liga === estado.liga);
          estado.calendarioEstatisticoNpc = gerarCalendarioEstatisticoNpc(
            clubesTemporada,
            estado.partidas,
          );
          salvar();
        }
      }
    } catch (e) {
      console.warn("Save beta inválido; aguardando nova carreira.", e);
    }
  }
  function gerarRodadasLiga(times) {
    const finalizarMedicao = window.FootMainPerformance?.start(
      "geracao_calendario_rodadas",
    );
    // Algoritmo de todos-contra-todos (circle method), com returno.
    const lista = [...times];
    if (lista.length % 2) lista.push(null);
    const fixos = lista[0],
      rotativos = lista.slice(1),
      ida = [];
    const totalRodadas = lista.length - 1;
    for (let r = 0; r < totalRodadas; r++) {
      const ordem = [fixos, ...rotativos];
      const confrontos = [];
      for (let i = 0; i < ordem.length / 2; i++) {
        let casa = ordem[i],
          fora = ordem[ordem.length - 1 - i];
        if (!casa || !fora) continue;
        if ((r + i) % 2) [casa, fora] = [fora, casa];
        confrontos.push({
          casaId: casa.id,
          foraId: fora.id,
          status: "agendado",
        });
      }
      ida.push(confrontos);
      rotativos.unshift(rotativos.pop());
    }
    const volta = ida.map((jogos) =>
      jogos.map((j) => ({
        casaId: j.foraId,
        foraId: j.casaId,
        status: "agendado",
      })),
    );
    const rodadas = [...ida, ...volta];
    finalizarMedicao?.();
    return rodadas;
  }

  function gerarCalendario(times, clubeUsuario, rodadas, ano) {
    const finalizarMedicao = window.FootMainPerformance?.start(
      "geracao_calendario_partidas_e_datas",
    );
    const jogos = [];
    const cal =
      clubeUsuario.tipo === "base"
        ? { mesInicio: 1, mesFim: 2 }
        : CALENDARIO_LIGAS[clubeUsuario.liga] || { mesInicio: 2, mesFim: 11 };

    // Datas de início e fim do campeonato (podem atravessar o ano).
    const dataInicio = criarDataUTC(ano, cal.mesInicio, 15);
    const anoFim = cal.mesFim < cal.mesInicio ? ano + 1 : ano;
    const dataFim = criarDataUTC(anoFim, cal.mesFim, 20);
    const intervalo = (dataFim - dataInicio) / Math.max(1, rodadas.length - 1);

    for (let r = 0; r < rodadas.length; r++) {
      let adversarioId;
      let jogaEmCasa;
      for (const confronto of rodadas[r]) {
        if (confronto.casaId === clubeUsuario.id) {
          adversarioId = confronto.foraId;
          jogaEmCasa = true;
          break;
        }
        if (confronto.foraId === clubeUsuario.id) {
          adversarioId = confronto.casaId;
          jogaEmCasa = false;
          break;
        }
      }
      if (adversarioId === undefined) continue;
      jogos.push({
        rodadaLiga: r,
        data: dataInicio + Math.round(r * intervalo),
        adversarioId,
        casa: jogaEmCasa,
        competicao: clubeUsuario.liga,
        tipo: "liga",
        status: "agendada",
      });
    }
    finalizarMedicao?.();
    return jogos;
  }

  function obterFormatoEliminatorias(regiao) {
    // Vagas diretas do ciclo de 48 seleções; vagas adicionais representam
    // as fases internas de classificação de cada confederação.
    const formatos = {
      americaSul: {
        vagas: 7,
        vagasGrupo: 7,
        tamanhoGrupo: 10,
        formato: "liga",
      },
      europa: {
        vagas: 16,
        vagasGrupo: 1,
        vagasAdicionais: 4,
        tamanhoGrupo: 5,
        formato: "grupos",
        grupos: 12,
      },
      africa: { vagas: 9, vagasGrupo: 1, tamanhoGrupo: 6, formato: "grupos" },
      asia: {
        vagas: 8,
        vagasGrupo: 2,
        vagasAdicionais: 2,
        tamanhoGrupo: 6,
        totalFinalistas: 18,
        formato: "grupos",
      },
      americaNorte: {
        vagas: 7,
        vagasGrupo: 2,
        vagasAdicionais: 1,
        tamanhoGrupo: 4,
        totalFinalistas: 12,
        formato: "grupos",
      },
      oceania: {
        vagas: 1,
        vagasGrupo: 0,
        vagasAdicionais: 1,
        tamanhoGrupo: 4,
        totalFinalistas: 8,
        formato: "grupos",
      },
    };
    return (
      formatos[regiao] || {
        vagas: 1,
        vagasGrupo: 1,
        tamanhoGrupo: 4,
        formato: "grupos",
      }
    );
  }

  function distribuirSelecoesEmGrupo(selecaoId, regiao, formato) {
    const elegiveis = SELECOES.filter(
      (s) => s.regiao === regiao && s.fifa !== false,
    ).sort(
      (a, b) =>
        forcaSelecao(b.id) - forcaSelecao(a.id) ||
        a.nome.localeCompare(b.nome, "pt-BR"),
    );
    const participantes = formato.totalFinalistas
      ? elegiveis.slice(0, formato.totalFinalistas)
      : elegiveis;
    const indice = participantes.findIndex((s) => s.id === selecaoId);
    if (indice < 0) return [];
    if (formato.formato === "liga") return participantes;
    if (regiao === "europa") {
      // UEFA: 12 grupos, sete com cinco seleções e cinco com quatro.
      const grupoIndice =
        indice < 35
          ? Math.floor(indice / 5)
          : 7 + Math.floor((indice - 35) / 4);
      const inicio =
        grupoIndice < 7 ? grupoIndice * 5 : 35 + (grupoIndice - 7) * 4;
      const tamanhoGrupo = grupoIndice < 7 ? 5 : 4;
      return participantes.slice(inicio, inicio + tamanhoGrupo);
    }
    const tamanho = formato.tamanhoGrupo;
    const grupoIndice = Math.floor(indice / tamanho);
    return participantes.slice(
      grupoIndice * tamanho,
      (grupoIndice + 1) * tamanho,
    );
  }

  function gerarRodadasTodosContraTodos(ids) {
    const times = [...ids];
    if (times.length % 2) times.push(null);
    const n = times.length;
    const metade = n / 2;
    const rodadas = [];
    for (let rodada = 0; rodada < n - 1; rodada++) {
      const jogos = [];
      for (let i = 0; i < metade; i++) {
        const a = times[i],
          b = times[n - 1 - i];
        if (a && b)
          jogos.push({ casa: rodada % 2 ? b : a, fora: rodada % 2 ? a : b });
      }
      rodadas.push(jogos);
      times.splice(1, 0, times.pop());
    }
    const turnoReturno = rodadas.map((jogos) =>
      jogos.map((j) => ({ casa: j.fora, fora: j.casa })),
    );
    return rodadas.concat(turnoReturno);
  }

  function adicionarEliminatoriasCopa(partidas, selecaoId, ano) {
    const selecao = SELECOES.find((s) => s.id === selecaoId);
    if (!selecao || ano < ANO_BASE_COPA_DO_MUNDO_SELECOES + 1) return;
    const cicloInicio =
      ANO_BASE_COPA_DO_MUNDO_SELECOES +
      1 +
      Math.floor(
        (ano - (ANO_BASE_COPA_DO_MUNDO_SELECOES + 1)) /
          CICLO_COPA_DO_MUNDO_SELECOES,
      ) *
        CICLO_COPA_DO_MUNDO_SELECOES;
    const cicloFim = cicloInicio + 2;
    if (ano < cicloInicio || ano > cicloFim) return;

    const formato = obterFormatoEliminatorias(selecao.regiao);
    const grupo = distribuirSelecoesEmGrupo(selecaoId, selecao.regiao, formato);
    if (grupo.length < 2) return;
    const ids = grupo.map((s) => s.id);
    const anoCopaAlvo = cicloInicio + 3;
    const torneioId = `eliminatorias:${selecao.regiao}:${anoCopaAlvo}`;
    const rodadas = gerarRodadasTodosContraTodos(ids);
    const rodadasPorTemporada = Math.ceil(rodadas.length / 3);
    const indiceTemporada = ano - cicloInicio;
    const inicioRodadas = indiceTemporada * rodadasPorTemporada;
    const fimRodadas = Math.min(
      rodadas.length,
      inicioRodadas + rodadasPorTemporada,
    );
    const datas = [3, 9, 10].flatMap((mes) =>
      [5, 19].map((dia) => criarDataUTC(ano, mes, dia)),
    );

    rodadas.slice(inicioRodadas, fimRodadas).forEach((jogos, indiceLocal) => {
      const indiceRodada = inicioRodadas + indiceLocal;
      const data =
        datas[indiceLocal] || criarDataUTC(ano, 11, 20 + indiceLocal);
      jogos.forEach((jogo) => {
        const ehJogador = jogo.casa === selecaoId || jogo.fora === selecaoId;
        if (ehJogador) {
          const adversarioId = jogo.casa === selecaoId ? jogo.fora : jogo.casa;
          const adversario = SELECOES.find((s) => s.id === adversarioId);
          partidas.push({
            data,
            adversarioId,
            adversarioNome: adversario?.nome || "Seleção adversária",
            casa: jogo.casa === selecaoId,
            competicao: "Eliminatórias da Copa do Mundo",
            tipo: "selecao",
            faseGrupo: true,
            torneioId,
            grupo: ids,
            rodadaGrupo: indiceRodada + 1,
            totalFasesGrupo: rodadas.length,
            vagasDiretas: formato.vagasGrupo ?? formato.vagas,
            vagasAdicionais: formato.vagasAdicionais || 0,
            confederacao: selecao.regiao,
            status: "agendada",
          });
        } else {
          partidas.push({
            data,
            casaId: jogo.casa,
            foraId: jogo.fora,
            competicao: "Eliminatórias da Copa do Mundo",
            tipo: "selecao-grupo-ia",
            torneioId,
            grupo: ids,
            rodadaGrupo: indiceRodada + 1,
            confederacao: selecao.regiao,
            status: "agendada",
          });
        }
      });
    });
  }

  function obterSelecoesAdversarias(competicao, selecaoId) {
    const selecao = (typeof SELECOES !== "undefined" ? SELECOES : []).find(
      (item) => item.id === selecaoId,
    );
    const todas = (typeof SELECOES !== "undefined" ? SELECOES : []).filter(
      (item) => item.id !== selecaoId,
    );
    const regioesPorCompeticao = {
      "Copa América": ["americaSul", "americaNorte"],
      "Copa Ouro": ["americaSul", "americaNorte"],
      Eurocopa: ["europa"],
      "Copa das Nações Africanas": ["africa"],
      "Copa da Ásia": ["asia"],
      "Copa das Nações da OFC": ["oceania"],
    };
    const regioes = regioesPorCompeticao[competicao];
    if (
      regioes === undefined ||
      ["Copa do Mundo", "Olimpíadas", "Amistoso"].includes(competicao)
    )
      return todas;
    const elegiveis = todas.filter((item) => regioes.includes(item.regiao));
    return elegiveis.length ? elegiveis : todas;
  }

  function forcaSelecao(selecaoId) {
    const potencia = Number(getConfig()?.selecao?.potencias?.[selecaoId]);
    return Math.max(
      1,
      Math.min(100, Number.isFinite(potencia) && potencia > 0 ? potencia : 50),
    );
  }

  function embaralharSelecoes(selecoes) {
    for (let indice = selecoes.length - 1; indice > 0; indice--) {
      const outroIndice = Math.floor(Math.random() * (indice + 1));
      [selecoes[indice], selecoes[outroIndice]] = [
        selecoes[outroIndice],
        selecoes[indice],
      ];
    }
    return selecoes;
  }

  function potenciaClassificacaoSelecao(selecaoId) {
    const potencia = Number(getConfig()?.selecao?.potencias?.[selecaoId]);
    return Number.isFinite(potencia) && potencia > 0 ? potencia : 0;
  }

  function sortearGruposCopaContinental(competicao, ano, formato) {
    const quantidadeGrupos = Number(formato.grupos) || 0;
    const grupos = Array.from({ length: quantidadeGrupos }, () => []);
    if (!quantidadeGrupos || !formato.vagasPorRegiao) return [];

    const sorteador = criarSorteadorRanking(
      `copa-continental:${competicao}:${ano}`,
    );
    const prioridadeGrupos = Array.from(
      { length: quantidadeGrupos },
      (_, indice) => indice,
    );
    for (let indice = prioridadeGrupos.length - 1; indice > 0; indice--) {
      const outroIndice = Math.floor(sorteador() * (indice + 1));
      [prioridadeGrupos[indice], prioridadeGrupos[outroIndice]] = [
        prioridadeGrupos[outroIndice],
        prioridadeGrupos[indice],
      ];
    }
    const prioridade = new Map(
      prioridadeGrupos.map((indice, ordem) => [indice, ordem]),
    );
    const potenciaPorGrupo = Array(quantidadeGrupos).fill(0);
    const quantidadePorRegiao = new Map();

    for (const [regiao, vagas] of Object.entries(formato.vagasPorRegiao)) {
      const elegiveis = SELECOES.filter(
        (selecao) =>
          selecao.regiao === regiao &&
          selecao.fifa !== false &&
          potenciaClassificacaoSelecao(selecao.id) > 0,
      ).sort(
        (a, b) =>
          potenciaClassificacaoSelecao(b.id) -
            potenciaClassificacaoSelecao(a.id) ||
          a.nome.localeCompare(b.nome, "pt-BR"),
      );
      if (elegiveis.length < vagas) return [];

      const selecionadas = elegiveis.slice(0, vagas);
      const capacidadeBase = Math.floor(vagas / quantidadeGrupos);
      const capacidadeExtra = vagas % quantidadeGrupos;
      const capacidades = Array(quantidadeGrupos).fill(capacidadeBase);
      const gruposParaVagaExtra = grupos
        .map((_, indice) => indice)
        .sort(
          (a, b) =>
            grupos[a].length - grupos[b].length ||
            prioridade.get(a) - prioridade.get(b),
        );
      gruposParaVagaExtra.slice(0, capacidadeExtra).forEach((indice) => {
        capacidades[indice]++;
      });
      const contagem = Array(quantidadeGrupos).fill(0);
      quantidadePorRegiao.set(regiao, contagem);

      selecionadas.forEach((selecao) => {
        const candidatos = grupos
          .map((_, indice) => indice)
          .filter((indice) => contagem[indice] < capacidades[indice])
          .sort(
            (a, b) =>
              contagem[a] - contagem[b] ||
              potenciaPorGrupo[a] - potenciaPorGrupo[b] ||
              prioridade.get(a) - prioridade.get(b),
          );
        const grupoIndice = candidatos[0];
        if (grupoIndice === undefined) return;
        grupos[grupoIndice].push(selecao.id);
        contagem[grupoIndice]++;
        potenciaPorGrupo[grupoIndice] += potenciaClassificacaoSelecao(
          selecao.id,
        );
      });
    }

    if (grupos.some((grupo) => grupo.length !== formato.timesPorGrupo))
      return [];
    return grupos;
  }

  function obterClassificadosCopaDoMundo() {
    const regioes = [
      "americaSul",
      "europa",
      "africa",
      "asia",
      "americaNorte",
      "oceania",
    ];
    return regioes
      .flatMap((regiao) => {
        const vagas = obterFormatoEliminatorias(regiao).vagas;
        return SELECOES.filter(
          (selecao) => selecao.regiao === regiao && selecao.fifa !== false,
        )
          .sort(
            (a, b) =>
              forcaSelecao(b.id) - forcaSelecao(a.id) ||
              a.nome.localeCompare(b.nome, "pt-BR"),
          )
          .slice(0, vagas);
      })
      .sort(
        (a, b) =>
          forcaSelecao(b.id) - forcaSelecao(a.id) ||
          a.nome.localeCompare(b.nome, "pt-BR"),
      );
  }

  function sortearGruposCopaDoMundo(classificados, selecaoId) {
    if (classificados.length !== 48) return [];
    const potes = Array.from({ length: 4 }, (_, indice) =>
      classificados.slice(indice * 12, (indice + 1) * 12),
    );
    const ordemSorteio = potes.flatMap((pote) => {
      const contagemRegioes = new Map();
      pote.forEach((selecao) =>
        contagemRegioes.set(
          selecao.regiao,
          (contagemRegioes.get(selecao.regiao) || 0) + 1,
        ),
      );
      const sorteado = [...pote];
      for (let indice = sorteado.length - 1; indice > 0; indice--) {
        const outroIndice = Math.floor(Math.random() * (indice + 1));
        [sorteado[indice], sorteado[outroIndice]] = [
          sorteado[outroIndice],
          sorteado[indice],
        ];
      }
      return sorteado.sort((a, b) => {
        if (a.id === selecaoId) return -1;
        if (b.id === selecaoId) return 1;
        return (
          contagemRegioes.get(b.regiao) - contagemRegioes.get(a.regiao) ||
          forcaSelecao(b.id) - forcaSelecao(a.id)
        );
      });
    });
    const grupos = Array.from({ length: 12 }, () => []);

    function distribuirSelecoes(indice) {
      if (indice === ordemSorteio.length) return true;
      const selecao = ordemSorteio[indice];
      const indicePote = Math.floor(indice / 12);
      const gruposPossiveis =
        selecao.id === selecaoId
          ? [0]
          : Array.from({ length: grupos.length }, (_, grupo) => grupo);
      for (let posicao = gruposPossiveis.length - 1; posicao > 0; posicao--) {
        const outroIndice = Math.floor(Math.random() * (posicao + 1));
        [gruposPossiveis[posicao], gruposPossiveis[outroIndice]] = [
          gruposPossiveis[outroIndice],
          gruposPossiveis[posicao],
        ];
      }

      for (const indiceGrupo of gruposPossiveis) {
        const grupo = grupos[indiceGrupo];
        const limiteConfederacao = selecao.regiao === "europa" ? 2 : 1;
        if (
          grupo.length !== indicePote ||
          grupo.filter((item) => item.regiao === selecao.regiao).length >=
            limiteConfederacao
        ) {
          continue;
        }
        grupo.push(selecao);
        if (distribuirSelecoes(indice + 1)) return true;
        grupo.pop();
      }
      return false;
    }

    return distribuirSelecoes(0) ? grupos : [];
  }

  function obterClassificadosMataMataCopa(grupos, selecaoId) {
    const terceiros = [];
    const classificados = [];
    grupos.forEach((grupo) => {
      const ordenado = [...grupo].sort(
        (a, b) =>
          forcaSelecao(b.id) - forcaSelecao(a.id) ||
          a.nome.localeCompare(b.nome, "pt-BR"),
      );
      classificados.push(...ordenado.slice(0, 2));
      if (ordenado[2]) terceiros.push(ordenado[2]);
    });
    classificados.push(
      ...terceiros
        .sort(
          (a, b) =>
            forcaSelecao(b.id) - forcaSelecao(a.id) ||
            a.nome.localeCompare(b.nome, "pt-BR"),
        )
        .slice(0, 8),
    );
    if (!classificados.some((selecao) => selecao.id === selecaoId)) {
      classificados[classificados.length - 1] = SELECOES.find(
        (selecao) => selecao.id === selecaoId,
      );
    }
    return classificados.filter(Boolean);
  }

  function obterClassificadosMataMataContinental(
    grupos,
    selecaoId,
    conf,
  ) {
    const classificados = [];
    const terceiros = [];

    grupos.forEach((ids) => {
      const ordenado = ids
        .map((id) => SELECOES.find((selecao) => selecao.id === id))
        .filter(Boolean)
        .sort(
          (a, b) =>
            forcaSelecao(b.id) - forcaSelecao(a.id) ||
            a.nome.localeCompare(b.nome, "pt-BR"),
        );
      classificados.push(...ordenado.slice(0, 2));
      if (ordenado[2]) terceiros.push(ordenado[2]);
    });

    if (Number(conf.melhoresTerceiros) > 0) {
      classificados.push(
        ...terceiros
          .sort(
            (a, b) =>
              forcaSelecao(b.id) - forcaSelecao(a.id) ||
              a.nome.localeCompare(b.nome, "pt-BR"),
          )
          .slice(0, conf.melhoresTerceiros),
      );
    }

    const porId = new Map(
      classificados
        .filter((selecao) => selecao.fifa !== false)
        .map((selecao) => [selecao.id, selecao]),
    );
    if (!porId.has(selecaoId) && porId.size > 0) {
      porId.set(selecaoId, SELECOES.find((selecao) => selecao.id === selecaoId));
      while (porId.size > grupos.length * 2 + Number(conf.melhoresTerceiros || 0)) {
        const ids = [...porId.keys()].filter((id) => id !== selecaoId);
        porId.delete(ids.at(-1));
      }
    }

    return [...porId.values()].filter(Boolean);
  }

  function corrigirAdversariosMataMataSelecao(partida) {
    if (
      !partida ||
      partida.tipo !== "selecao" ||
      !partida.fase ||
      !partida.torneioId
    ) return;

    const conf = FASES_GRUPOS_SELECOES[partida.competicao];
    if (!conf?.vagasPorRegiao) return;

    const pool = [];
    const vistos = new Set(
      estado.partidas
        .filter((item) =>
          item.torneioId === partida.torneioId &&
          Number(item.fase) > 0 &&
          Number(item.fase) < Number(partida.fase),
        )
        .map((item) => item.adversarioId)
        .filter(Boolean),
    );

    Object.entries(conf.vagasPorRegiao).forEach(([regiao, vagas]) => {
      SELECOES.filter((selecao) =>
        selecao.regiao === regiao &&
        selecao.fifa !== false &&
        potenciaClassificacaoSelecao(selecao.id) > 0,
      )
        .sort(
          (a, b) =>
            potenciaClassificacaoSelecao(b.id) -
              potenciaClassificacaoSelecao(a.id) ||
            a.nome.localeCompare(b.nome, "pt-BR"),
        )
        .slice(0, vagas)
        .forEach((selecao) => pool.push(selecao));
    });

    const fases = estado.partidas
      .filter((item) =>
        item.torneioId === partida.torneioId &&
        Number(item.fase) >= Number(partida.fase),
      )
      .sort((a, b) => Number(a.fase) - Number(b.fase));

    const idsPool = new Set(pool.map((selecao) => selecao.id));
    fases.forEach((item) => {
      if (
        !item.adversarioId ||
        vistos.has(item.adversarioId) ||
        !idsPool.has(item.adversarioId)
      ) {
        const proximo = pool
          .filter((selecao) =>
            selecao.id !== estado.nacionalidade &&
            !vistos.has(selecao.id),
          )
          .sort((a, b) =>
            potenciaClassificacaoSelecao(b.id) -
              potenciaClassificacaoSelecao(a.id) ||
            a.nome.localeCompare(b.nome, "pt-BR"),
          )[0];
        if (proximo) {
          item.adversarioId = proximo.id;
          item.adversarioNome = proximo.nome;
        }
      }
      if (item.adversarioId) vistos.add(item.adversarioId);
    });
  }

  function sortearResultadoSelecao(timeCasaId, timeForaId) {
    const delta = (forcaSelecao(timeCasaId) - forcaSelecao(timeForaId)) / 25;
    return {
      golsCasa: sortearPoisson(Math.max(0.25, 1.3 + delta * 0.48)),
      golsFora: sortearPoisson(Math.max(0.25, 1.2 - delta * 0.42)),
    };
  }

  function adicionarFaseGruposSelecao(partidas, competicao, selecaoId, ano) {
    const conf = FASES_GRUPOS_SELECOES[competicao];
    const selecao = (typeof SELECOES !== "undefined" ? SELECOES : []).find(
      (item) => item.id === selecaoId,
    );
    if (!conf || !selecao) return;

    const copaDoMundo = competicao === "Copa do Mundo";
    const classificadosCopa = copaDoMundo
      ? obterClassificadosCopaDoMundo()
      : [];
    const gruposCopa = copaDoMundo
      ? sortearGruposCopaDoMundo(classificadosCopa, selecaoId)
      : [];
    const gruposContinentais = !copaDoMundo && conf.vagasPorRegiao
      ? sortearGruposCopaContinental(competicao, ano, conf)
      : [];
    const grupo = copaDoMundo
      ? gruposCopa
          .find((itens) => itens.some((item) => item.id === selecaoId))
          ?.map((item) => item.id) || []
      : conf.vagasPorRegiao
        ? gruposContinentais.find((itens) => itens.includes(selecaoId)) || []
        : [
          selecaoId,
          ...embaralharSelecoes(
            SELECOES.filter(
              (item) =>
                conf.regioes.includes(item.regiao) && item.id !== selecaoId,
            ),
          )
            .slice(0, conf.timesPorGrupo - 1)
            .map((item) => item.id),
        ];
    if (grupo.length !== conf.timesPorGrupo) return;
    const torneioId = `selecao:${selecaoId}:${competicao}:${ano}`;
    const jogosGrupo = grupo.length - 1;
    const datas = calcularDatasFases(
      competicao,
      ano,
      jogosGrupo + conf.fasesMataMata,
      5,
    );
    const confrontos = [
      { adversario: grupo[1], casa: true, iaCasa: grupo[2], iaFora: grupo[3] },
      { adversario: grupo[2], casa: false, iaCasa: grupo[1], iaFora: grupo[3] },
      { adversario: grupo[3], casa: true, iaCasa: grupo[1], iaFora: grupo[2] },
    ];

    confrontos.slice(0, jogosGrupo).forEach((confronto, indice) => {
      const adversario = SELECOES.find(
        (item) => item.id === confronto.adversario,
      );
      partidas.push({
        data: datas[indice],
        adversarioId: confronto.adversario,
        adversarioNome: adversario?.nome || "Seleção adversária",
        casa: confronto.casa,
        competicao,
        tipo: "selecao",
        faseGrupo: true,
        torneioId,
        grupo,
        rodadaGrupo: indice + 1,
        totalFasesGrupo: jogosGrupo,
        status: "agendada",
      });
      if (confronto.iaCasa && confronto.iaFora) {
        partidas.push({
          data: datas[indice] - 86400000,
          casaId: confronto.iaCasa,
          foraId: confronto.iaFora,
          competicao,
          tipo: "selecao-grupo-ia",
          torneioId,
          grupo,
          rodadaGrupo: indice + 1,
          status: "agendada",
        });
      }
    });

    const classificadosMataMata = copaDoMundo
      ? obterClassificadosMataMataCopa(gruposCopa, selecaoId)
      : conf.vagasPorRegiao
        ? obterClassificadosMataMataContinental(
            gruposContinentais,
            selecaoId,
            conf,
          )
        : [];
    adicionarEliminatoria(
      partidas,
      classificadosMataMata,
      selecaoId,
      competicao,
      ano,
      5,
      conf.fasesMataMata,
      `selecao:${selecaoId}`,
      competicao,
      "agendada",
      datas.slice(jogosGrupo),
      torneioId,
    );
  }

  function simularPartidaGrupoSelecaoIA(partida) {
    if (!partida || partida.status !== "agendada") return;
    const placar = sortearResultadoSelecao(partida.casaId, partida.foraId);
    invalidarCachesDerivados();
    Object.assign(partida, placar, { status: "concluida" });
    if (estado?.modoSimulacaoTemporada === "coletiva") {
      partida.eventosIndividuais = [];
      partida.jogadoresParticipantes = [];
      partida.estatisticasColetivasPendentes = !estado.simulacaoRapida;
      partida.estatisticasJogadorTemporarias = null;
      partida.estatisticasColetivasProcessadas = !!estado.simulacaoRapida;
    } else {
      partida.eventosIndividuais = gerarEventosIndividuaisLiga(
        `${estado.ano}:${partida.torneioId}:${partida.rodadaGrupo}:${partida.casaId}:${partida.foraId}`,
        partida.casaId,
        partida.foraId,
        placar.golsCasa,
        placar.golsFora,
      );
    }
  }

  function calcularTabelaGrupoSelecao(torneioId, selecoesGrupo) {
    const tabela = selecoesGrupo.map((id) => ({
      id,
      nome: SELECOES.find((item) => item.id === id)?.nome || "Seleção",
      pts: 0,
      pj: 0,
      gm: 0,
      gc: 0,
      sg: 0,
    }));
    const partidasGrupo = [
      ...(Array.isArray(estado.partidasEliminatoriasAnteriores)
        ? estado.partidasEliminatoriasAnteriores
        : []),
      ...estado.partidas,
    ].filter(
      (partida) =>
        partida.torneioId === torneioId &&
        partida.status === "concluida" &&
        (partida.faseGrupo || partida.tipo === "selecao-grupo-ia"),
    );

    partidasGrupo.forEach((partida) => {
      const casaId =
        partida.tipo === "selecao-grupo-ia"
          ? partida.casaId
          : partida.casa
            ? estado.nacionalidade
            : partida.adversarioId;
      const foraId =
        partida.tipo === "selecao-grupo-ia"
          ? partida.foraId
          : partida.casa
            ? partida.adversarioId
            : estado.nacionalidade;
      const casa = tabela.find((time) => time.id === casaId);
      const fora = tabela.find((time) => time.id === foraId);
      if (!casa || !fora) return;
      casa.pj++;
      fora.pj++;
      casa.gm += partida.golsCasa || 0;
      casa.gc += partida.golsFora || 0;
      fora.gm += partida.golsFora || 0;
      fora.gc += partida.golsCasa || 0;
      if (partida.golsCasa > partida.golsFora) casa.pts += 3;
      else if (partida.golsFora > partida.golsCasa) fora.pts += 3;
      else {
        casa.pts++;
        fora.pts++;
      }
    });

    tabela.forEach((time) => {
      time.sg = time.gm - time.gc;
    });
    return tabela.sort((a, b) => b.pts - a.pts || b.sg - a.sg || b.gm - a.gm);
  }

  function renderizarTabelaGrupoSelecao(torneioId, selecoesGrupo, competicao) {
    const tabela = calcularTabelaGrupoSelecao(torneioId, selecoesGrupo);
    const conf = FASES_GRUPOS_SELECOES[competicao];
    const partidaQualificatoria = estado.partidas.find(
      (p) =>
        p.torneioId === torneioId &&
        p.competicao === "Eliminatórias da Copa do Mundo",
    );
    const formatoEliminatorias = partidaQualificatoria
      ? obterFormatoEliminatorias(partidaQualificatoria.confederacao)
      : null;
    // Compatibilidade com temporadas/saves criados antes da gravação das vagas.
    // Na CONMEBOL, as 7 primeiras posições garantem vaga direta.
    const vagasSalvas = Number(partidaQualificatoria?.vagasDiretas);
    const vagasDiretas = partidaQualificatoria
      ? Number.isFinite(vagasSalvas) &&
        partidaQualificatoria.vagasDiretas !== undefined
        ? vagasSalvas
        : Number(
            formatoEliminatorias?.vagasGrupo ??
              formatoEliminatorias?.vagas ??
              0,
          )
      : 0;
    const notaTerceiros = conf?.melhoresTerceiros
      ? `<p class="jja-grupo-resumo">Os melhores terceiros também podem avançar (${conf.melhoresTerceiros} vaga(s) no torneio).</p>`
      : "";

    return `<div class="jja-tabela-grupo-container">
            <table class="jja-tabela jja-tabela-grupo">
                <thead><tr><th>#</th><th>Seleção</th><th>Pts</th><th>J</th><th class="hide-mobile">GF</th><th class="hide-mobile">GA</th><th>SG</th></tr></thead>
                <tbody>${tabela
                  .map((time, indice) => {
                    const vagaDireta = partidaQualificatoria
                      ? indice < vagasDiretas
                      : indice < (conf?.classificadosPorGrupo || 0);
                    const zonaAdicional =
                      partidaQualificatoria &&
                      ((partidaQualificatoria.confederacao === "europa" &&
                        indice === 1) ||
                        (partidaQualificatoria.confederacao === "asia" &&
                          indice === 2) ||
                        (partidaQualificatoria.confederacao ===
                          "americaNorte" &&
                          indice === 2) ||
                        (partidaQualificatoria.confederacao === "oceania" &&
                          indice === 0));
                    return `<tr class="${time.id === estado.nacionalidade ? "meu-clube" : ""} ${vagaDireta ? "qualificado" : ""} ${zonaAdicional ? "playoff" : ""}">
                    <td>${indice + 1}</td><td>${escapar(time.nome)}</td><td><strong>${time.pts}</strong></td><td>${time.pj}</td>
                    <td class="hide-mobile">${time.gm}</td><td class="hide-mobile">${time.gc}</td><td>${time.sg > 0 ? "+" : ""}${time.sg}</td>
                </tr>`;
                  })
                  .join("")}</tbody>
            </table>
            ${partidaQualificatoria ? `<p class="jja-grupo-resumo">Verde: vaga direta. Amarelo: posição que pode avançar para a fase classificatória adicional. Vagas diretas nesta fase: ${vagasDiretas}.</p>` : notaTerceiros}
        </div>`;
  }

  function verificarClassificacaoGrupoSelecao(partida) {
    const jogosGrupo = estado.partidas.filter(
      (item) => item.torneioId === partida.torneioId && item.faseGrupo,
    );
    if (jogosGrupo.some((item) => item.status === "agendada")) return "";
    const jogosAnteriores = (
      Array.isArray(estado.partidasEliminatoriasAnteriores)
        ? estado.partidasEliminatoriasAnteriores
        : []
    ).filter(
      (item) =>
        item.torneioId === partida.torneioId &&
        item.faseGrupo &&
        item.status === "concluida",
    );
    if (
      partida.competicao === "Eliminatórias da Copa do Mundo" &&
      jogosAnteriores.length + jogosGrupo.length <
        Number(partida.totalFasesGrupo || 0)
    ) {
      return `Eliminatórias em andamento: ${jogosAnteriores.length + jogosGrupo.length} de ${partida.totalFasesGrupo} partidas disputadas no ciclo.`;
    }

    const conf = FASES_GRUPOS_SELECOES[partida.competicao];
    const tabela = calcularTabelaGrupoSelecao(partida.torneioId, partida.grupo);
    const posicao =
      tabela.findIndex((time) => time.id === estado.nacionalidade) + 1;
    const meuTime = tabela[posicao - 1];
    if (!conf || !meuTime) return "";

    const vagas =
      partida.competicao === "Eliminatórias da Copa do Mundo"
        ? Number(
            partida.vagasDiretas ??
              obterFormatoEliminatorias(partida.confederacao).vagas,
          )
        : Number(conf.classificadosPorGrupo) || 0;
    const classificadoDireto = posicao <= vagas;
    let classificaViaFaseAdicional = false;
    if (
      partida.competicao === "Eliminatórias da Copa do Mundo" &&
      !classificadoDireto
    ) {
      const regiao = partida.confederacao;
      if (regiao === "europa" && posicao === 2)
        classificaViaFaseAdicional =
          Math.random() < (Number(partida.vagasAdicionais) || 4) / 12;
      if (regiao === "asia" && posicao === 3)
        classificaViaFaseAdicional =
          Math.random() < (Number(partida.vagasAdicionais) || 2) / 3;
      if (regiao === "americaNorte" && posicao === 3)
        classificaViaFaseAdicional =
          Math.random() < (Number(partida.vagasAdicionais) || 1) / 3;
      if (regiao === "oceania" && posicao === 1)
        classificaViaFaseAdicional = Math.random() < 0.5;
    }
    const classificaComoTerceiro =
      partida.competicao !== "Eliminatórias da Copa do Mundo" &&
      posicao === conf.classificadosPorGrupo + 1 &&
      conf.melhoresTerceiros > 0 &&
      Math.random() < conf.melhoresTerceiros / conf.grupos;
    if (
      classificadoDireto ||
      classificaViaFaseAdicional ||
      classificaComoTerceiro
    ) {
      const criterio = classificaComoTerceiro
        ? "melhor terceiro"
        : `${posicao}º lugar`;
      if (partida.competicao === "Eliminatórias da Copa do Mundo") {
        estado.classificadoCopa = true;
        estado.posicaoEliminatorias = posicao;
        const via = classificadoDireto
          ? "vaga direta"
          : "fase classificatória adicional";
        return `${estado.nome} garantiu vaga na Copa do Mundo pela ${via} (${criterio}, ${meuTime.pts} pts).`;
      }
      return `${estado.nome} avançou na ${partida.competicao} (${criterio}, ${meuTime.pts} pts, saldo ${meuTime.sg >= 0 ? "+" : ""}${meuTime.sg}).`;
    }
    if (partida.competicao === "Eliminatórias da Copa do Mundo") {
      estado.classificadoCopa = false;
      estado.posicaoEliminatorias = posicao;
      return `${estado.nome} terminou fora das vagas para a Copa do Mundo (${posicao}º lugar).`;
    }

    estado.partidas
      .filter(
        (item) =>
          item.torneioId === partida.torneioId &&
          item.fase &&
          item.status === "agendada",
      )
      .forEach((item) => {
        item.status = "cancelada";
      });
    return `${estado.nome} foi eliminado na fase de grupos da ${partida.competicao} (${posicao}º lugar, ${meuTime.pts} pts).`;
  }

  function ehCompeticaoComFaseContinental(competicao) {
    return Object.prototype.hasOwnProperty.call(CONTINENTAL_CONFS, competicao);
  }

  function calcularOffset(competicao, liga) {
    const anteriores = ORDEM_CONTINENTAL[competicao] || [];
    return anteriores.reduce(
      (soma, anterior) =>
        soma + (CONTINENTAL_CONFS[anterior]?.vagasPorLiga?.[liga] || 0),
      0,
    );
  }

  function obterClubesPorLiga(ligas) {
    const cfg = typeof getConfig === "function" ? getConfig() : {};
    const resultado = {};
    ligas.forEach((liga) => {
      resultado[liga] = CLUBES.filter((c) => c.liga === liga)
        .map((c) => ({
          id: c.id,
          forca: Number(cfg.clubes?.potencias?.[c.id]) || 60,
        }))
        .sort((a, b) => b.forca - a.forca)
        .map((c) => c.id);
    });
    return resultado;
  }

  function obterParticipantesContinental(competicao, clubeId) {
    const conf = CONTINENTAL_CONFS[competicao];
    if (!conf) return null;

    const clubesPorLiga = obterClubesPorLiga(conf.ligas);
    const participantes = [];

    conf.ligas.forEach((liga) => {
      const vagas = conf.vagasPorLiga[liga] || 0;
      if (vagas === 0) return;
      const lista = clubesPorLiga[liga] || [];
      const offset = calcularOffset(competicao, liga);
      participantes.push(...lista.slice(offset, offset + vagas));
    });

    // Insere o clube do jogador caso ele tenha se classificado por posição,
    // mesmo que a força o deixasse de fora da lista.
    if (clubeId && !participantes.includes(clubeId)) {
      const clubeJogador = obterClube(clubeId);
      const ligaJogador = clubeJogador?.liga;
      const vagasLiga = conf.vagasPorLiga[ligaJogador] || 0;
      if (vagasLiga <= 0) return null;

      const daMesmaLiga = participantes.filter(
        (id) => obterClube(id)?.liga === ligaJogador,
      );
      if (daMesmaLiga.length >= vagasLiga) {
        let alvo = daMesmaLiga[0];
        let menorForca = forcaClube(obterClube(alvo));
        for (const id of daMesmaLiga) {
          const forca = forcaClube(obterClube(id));
          if (forca < menorForca) {
            menorForca = forca;
            alvo = id;
          }
        }
        const idx = participantes.indexOf(alvo);
        if (idx >= 0) participantes[idx] = clubeId;
        else participantes.push(clubeId);
      } else {
        participantes.push(clubeId);
      }
    }

    return participantes;
  }

  function obterDatasFaseContinental(competicao, ano) {
    const calendarios = {
      "Champions League": {
        mesInicio: 9,
        diaInicio: 17,
        mesFim: 1,
        diaFim: 29,
        numJogos: 8,
      },
      "Europa League": {
        mesInicio: 9,
        diaInicio: 21,
        mesFim: 12,
        diaFim: 12,
        numJogos: 6,
      },
      "Conference League": {
        mesInicio: 9,
        diaInicio: 21,
        mesFim: 12,
        diaFim: 12,
        numJogos: 6,
      },
      "AFC Champions League": {
        mesInicio: 2,
        diaInicio: 12,
        mesFim: 5,
        diaFim: 20,
        numJogos: 6,
      },
      "AFC Champions League 2": {
        mesInicio: 2,
        diaInicio: 12,
        mesFim: 5,
        diaFim: 20,
        numJogos: 6,
      },
      "CAF Champions League": {
        mesInicio: 2,
        diaInicio: 14,
        mesFim: 5,
        diaFim: 25,
        numJogos: 6,
      },
      "CAF Confederation Cup": {
        mesInicio: 2,
        diaInicio: 14,
        mesFim: 5,
        diaFim: 25,
        numJogos: 6,
      },
      "CONCACAF Champions Cup": {
        mesInicio: 2,
        diaInicio: 10,
        mesFim: 4,
        diaFim: 25,
        numJogos: 6,
      },
      Libertadores: {
        mesInicio: 2,
        diaInicio: 15,
        mesFim: 5,
        diaFim: 15,
        numJogos: 6,
      },
      "Copa Sul-Americana": {
        mesInicio: 3,
        diaInicio: 15,
        mesFim: 6,
        diaFim: 15,
        numJogos: 6,
      },
    };
    const cal = calendarios[competicao];
    if (!cal) return [];

    const inicio = criarDataUTC(ano, cal.mesInicio, cal.diaInicio);
    const anoFim = cal.mesFim < cal.mesInicio ? ano + 1 : ano;
    const fim = criarDataUTC(anoFim, cal.mesFim, cal.diaFim);
    const intervalo = (fim - inicio) / Math.max(1, cal.numJogos - 1);

    return Array.from(
      { length: cal.numJogos },
      (_, i) => inicio + Math.round(i * intervalo),
    );
  }

  function obterDatasMataMataContinental(competicao, ano, numFases) {
    const calendarios = {
      "Champions League": { inicio: [2, 18], fim: [5, 30], anoOffset: 1 },
      "Europa League": { inicio: [2, 18], fim: [5, 21], anoOffset: 1 },
      "Conference League": { inicio: [2, 18], fim: [5, 21], anoOffset: 1 },
      "AFC Champions League": { inicio: [6, 15], fim: [11, 25], anoOffset: 0 },
      "AFC Champions League 2": {
        inicio: [6, 15],
        fim: [11, 25],
        anoOffset: 0,
      },
      "CAF Champions League": { inicio: [6, 15], fim: [11, 25], anoOffset: 0 },
      "CAF Confederation Cup": { inicio: [6, 15], fim: [11, 25], anoOffset: 0 },
      "CONCACAF Champions Cup": { inicio: [5, 5], fim: [6, 15], anoOffset: 0 },
      Libertadores: { inicio: [7, 20], fim: [11, 25], anoOffset: 0 },
      "Copa Sul-Americana": { inicio: [8, 15], fim: [11, 20], anoOffset: 0 },
    };
    const cal = calendarios[competicao];
    if (!cal) return [];

    const inicio = criarDataUTC(
      ano + cal.anoOffset,
      cal.inicio[0],
      cal.inicio[1],
    );
    const fim = criarDataUTC(ano + cal.anoOffset, cal.fim[0], cal.fim[1]);
    const intervalo = (fim - inicio) / Math.max(1, numFases - 1);

    return Array.from(
      { length: numFases },
      (_, i) => inicio + Math.round(i * intervalo),
    );
  }

  function adicionarFaseGrupos(
    partidas,
    competicao,
    clubeId,
    ano,
    participantes,
  ) {
    const conf = CONTINENTAL_CONFS[competicao];
    const outros = participantes.filter((id) => id !== clubeId);
    const sorteados = [];
    for (let i = 0; i < 3 && outros.length > 0; i++) {
      const idx = Math.floor(Math.random() * outros.length);
      sorteados.push(outros.splice(idx, 1)[0]);
    }
    const grupo = [clubeId, ...sorteados];
    const torneioId = `${conf.torneioPrefixo}:${competicao}:${ano}`;
    const datas = obterDatasFaseContinental(competicao, ano);

    const confrontosUser = [
      { adversario: sorteados[0], casa: true },
      { adversario: sorteados[1], casa: false },
      { adversario: sorteados[2], casa: true },
      { adversario: sorteados[2], casa: false },
      { adversario: sorteados[1], casa: true },
      { adversario: sorteados[0], casa: false },
    ];
    confrontosUser.forEach((conf, i) => {
      const adv = obterClube(conf.adversario);
      partidas.push({
        data: datas[i],
        adversarioId: conf.adversario,
        adversarioNome: adv?.nome || "Adversário",
        casa: conf.casa,
        competicao,
        tipo: "grupo",
        torneioId,
        grupo,
        rodadaGrupo: i + 1,
        status: "agendada",
      });
    });

    const confrontosIA = [
      { casa: sorteados[1], fora: sorteados[2] },
      { casa: sorteados[0], fora: sorteados[2] },
      { casa: sorteados[0], fora: sorteados[1] },
      { casa: sorteados[1], fora: sorteados[0] },
      { casa: sorteados[2], fora: sorteados[0] },
      { casa: sorteados[2], fora: sorteados[1] },
    ];
    confrontosIA.forEach((conf, i) => {
      partidas.push({
        data: datas[i] - 86400000,
        casaId: conf.casa,
        foraId: conf.fora,
        competicao,
        tipo: "grupo-ia",
        torneioId,
        grupo,
        rodadaGrupo: i + 1,
        status: "agendada",
      });
    });

    return { grupo, torneioId, participantes, faseLiga: false };
  }

  function adicionarFaseLiga(
    partidas,
    competicao,
    clubeId,
    ano,
    participantes,
  ) {
    const conf = CONTINENTAL_CONFS[competicao];
    const torneioId = `${conf.torneioPrefixo}:${competicao}:${ano}`;
    const datas = obterDatasFaseContinental(competicao, ano);
    const agenda = gerarAgendaFaseLiga(participantes, conf.jogosFaseLiga);

    agenda.forEach((roundGames, rodada) => {
      roundGames.forEach((pair) => {
        const userInGame = pair.casaId === clubeId || pair.foraId === clubeId;
        if (userInGame) {
          const advId = pair.casaId === clubeId ? pair.foraId : pair.casaId;
          const adv = obterClube(advId);
          partidas.push({
            data: datas[rodada],
            adversarioId: advId,
            adversarioNome: adv?.nome || "Adversário",
            casa: pair.casaId === clubeId,
            competicao,
            tipo: "grupo",
            faseLiga: true,
            torneioId,
            grupo: participantes,
            rodadaGrupo: rodada + 1,
            status: "agendada",
          });
        } else {
          partidas.push({
            data: datas[rodada] - 86400000,
            casaId: pair.casaId,
            foraId: pair.foraId,
            competicao,
            tipo: "grupo-ia",
            faseLiga: true,
            torneioId,
            grupo: participantes,
            rodadaGrupo: rodada + 1,
            status: "agendada",
          });
        }
      });
    });

    return { grupo: participantes, torneioId, participantes, faseLiga: true };
  }

  function adicionarFaseContinental(partidas, competicao, clubeId, ano) {
    const conf = CONTINENTAL_CONFS[competicao];
    if (!conf) return null;
    const participantes = obterParticipantesContinental(competicao, clubeId);
    if (!participantes || !participantes.includes(clubeId)) return null;

    if (conf.formato === "fase-liga") {
      return adicionarFaseLiga(
        partidas,
        competicao,
        clubeId,
        ano,
        participantes,
      );
    }
    return adicionarFaseGrupos(
      partidas,
      competicao,
      clubeId,
      ano,
      participantes,
    );
  }

  function adicionarMataMataContinental(
    partidas,
    competicao,
    clubeId,
    ano,
    grupoInfo,
  ) {
    if (!grupoInfo) return;
    const conf = CONTINENTAL_CONFS[competicao];
    const { participantes, torneioId, grupo, faseLiga } = grupoInfo;

    const pool = faseLiga
      ? participantes.filter((id) => id !== clubeId)
      : participantes.filter((id) => !grupo.includes(id));
    if (!pool.length) return;

    const datas = obterDatasMataMataContinental(
      competicao,
      ano,
      conf.totalFasesMataMata,
    );

    for (let fase = 1; fase <= conf.totalFasesMataMata; fase++) {
      const advId = pool[Math.floor(Math.random() * pool.length)];
      const adv = obterClube(advId);
      partidas.push({
        data: datas[fase - 1],
        adversarioId: advId,
        adversarioNome: adv?.nome || "Adversário",
        casa: Math.random() < 0.5,
        competicao,
        tipo: "mata-mata",
        torneioId,
        fase,
        totalFases: conf.totalFasesMataMata,
        status: "agendada",
      });
    }
  }

  function cancelarMataMataRestante(torneioId) {
    estado.partidas
      .filter(
        (p) =>
          p.torneioId === torneioId &&
          p.status === "agendada" &&
          p.tipo === "mata-mata",
      )
      .forEach((p) => {
        p.status = "cancelada";
      });
  }

  function verificarClassificacaoContinental(partida) {
    const conf = CONTINENTAL_CONFS[partida.competicao];
    if (!conf) return "";

    const torneioId = partida.torneioId;
    const jogosUser = estado.partidas.filter(
      (p) => p.torneioId === torneioId && p.tipo === "grupo",
    );
    if (jogosUser.some((p) => p.status === "agendada")) return "";

    const tabelaFinal = calcularTabelaContinental(torneioId, partida.grupo);
    const posicao = tabelaFinal.findIndex((t) => t.id === estado.clubeId) + 1;
    const meuTime = tabelaFinal[posicao - 1];
    if (!meuTime) return "";

    const cutoff =
      conf.formato === "fase-liga"
        ? conf.classificadosParaKnockout
        : conf.classificadosPorGrupo;

    if (posicao <= cutoff) {
      const descricao =
        conf.formato === "fase-liga"
          ? `${posicao}º na fase liga`
          : `${posicao}º no grupo`;
      return `${estado.nome} avançou (${descricao}, ${meuTime.pts} pts, saldo ${meuTime.sg >= 0 ? "+" : ""}${meuTime.sg}).`;
    }

    cancelarMataMataRestante(torneioId);
    const descricao =
      conf.formato === "fase-liga"
        ? `${posicao}º na fase liga`
        : `${posicao}º no grupo`;
    return `${estado.nome} foi eliminado (${descricao}, ${meuTime.pts} pts).`;
  }

  function embaralharTimesCopinha(times) {
    const resultado = [...times];
    for (let indice = resultado.length - 1; indice > 0; indice--) {
      const sorteado = Math.floor(Math.random() * (indice + 1));
      [resultado[indice], resultado[sorteado]] = [
        resultado[sorteado],
        resultado[indice],
      ];
    }
    return resultado;
  }

  function adicionarFaseCopinha(partidas, times, clube, ano) {
    if (times.length < 8) {
      throw new Error(
        "A Copinha precisa de pelo menos oito clubes de base para formar quatro grupos e as quartas de final.",
      );
    }

    const nomesGrupos = ["A", "B", "C", "D"];
    const grupos = Object.fromEntries(nomesGrupos.map((nome) => [nome, []]));
    embaralharTimesCopinha(times).forEach((time, indice) => {
      grupos[nomesGrupos[indice % nomesGrupos.length]].push(time.id);
    });

    const torneioId = `copinha:${clube.nacionalidade}:${ano}`;

    nomesGrupos.forEach((nomeGrupo) => {
      const grupo = grupos[nomeGrupo];
      const timesGrupo = grupo.map((id) => obterClube(id)).filter(Boolean);
      const rodadas = gerarRodadasLiga(timesGrupo).slice(
        0,
        grupo.length % 2 === 0 ? grupo.length - 1 : grupo.length,
      );
      rodadas.forEach((confrontos, indiceRodada) => {
        confrontos.forEach((confronto) => {
          const data = criarDataUTC(ano, 1, 3 + indiceRodada * 3);
          if (confronto.casaId === clube.id || confronto.foraId === clube.id) {
            const adversarioId =
              confronto.casaId === clube.id
                ? confronto.foraId
                : confronto.casaId;
            const adversario = obterClube(adversarioId);
            partidas.push({
              data,
              adversarioId,
              adversarioNome: adversario?.nome || "Adversário",
              casa: confronto.casaId === clube.id,
              competicao: "Copinha",
              tipo: "grupo",
              torneioId,
              grupo,
              grupoCopinha: nomeGrupo,
              rodadaGrupo: indiceRodada + 1,
              status: "agendada",
            });
          } else {
            partidas.push({
              data,
              casaId: confronto.casaId,
              foraId: confronto.foraId,
              competicao: "Copinha",
              tipo: "grupo-ia",
              torneioId,
              grupo,
              grupoCopinha: nomeGrupo,
              rodadaGrupo: indiceRodada + 1,
              status: "agendada",
            });
          }
        });
      });
    });

    const primeiraPartidaDeGrupo = partidas.find(
      (partida) => partida.torneioId === torneioId && partida.tipo === "grupo",
    );
    if (primeiraPartidaDeGrupo) primeiraPartidaDeGrupo.gruposCopinha = grupos;
    const datasMataMata = [1, 2, 3].map((fase) =>
      criarDataUTC(ano, 1, 25 + (fase - 1) * 3),
    );
    datasMataMata.forEach((fase, indice) => {
      partidas.push({
        data: fase,
        adversarioId: "",
        adversarioNome: "Aguardando classificação",
        casa: true,
        competicao: "Copinha",
        tipo: "mata-mata",
        torneioId,
        fase: indice + 1,
        totalFases: 3,
        status: "bloqueada",
      });
    });
  }

  function simularVencedorCopinha(timeCasaId, timeForaId) {
    const forcaCasa = forcaClube(obterClube(timeCasaId));
    const forcaFora = forcaClube(obterClube(timeForaId));
    const chanceCasa = Math.max(
      0.2,
      Math.min(0.8, 0.5 + (forcaCasa - forcaFora) / 100),
    );
    return Math.random() < chanceCasa ? timeCasaId : timeForaId;
  }

  function inicializarChaveCopinha(torneioId, grupos) {
    const primeiros = Object.keys(grupos).map(
      (nome) => calcularTabelaContinental(torneioId, grupos[nome])[0]?.id,
    );
    const segundos = Object.keys(grupos).map(
      (nome) => calcularTabelaContinental(torneioId, grupos[nome])[1]?.id,
    );
    const quartas = [
      { casaId: primeiros[0], foraId: segundos[1], vencedorId: null },
      { casaId: primeiros[1], foraId: segundos[0], vencedorId: null },
      { casaId: primeiros[2], foraId: segundos[3], vencedorId: null },
      { casaId: primeiros[3], foraId: segundos[2], vencedorId: null },
    ];
    quartas.forEach((partida) => {
      if (
        partida.casaId !== estado.clubeId &&
        partida.foraId !== estado.clubeId
      ) {
        partida.vencedorId = simularVencedorCopinha(
          partida.casaId,
          partida.foraId,
        );
      }
    });

    const semifinais = [0, 1].map((indice) => {
      const partida = { casaId: null, foraId: null, vencedorId: null };
      const qfCasa = quartas[indice * 2];
      const qfFora = quartas[indice * 2 + 1];
      if (qfCasa.vencedorId && qfFora.vencedorId) {
        partida.casaId = qfCasa.vencedorId;
        partida.foraId = qfFora.vencedorId;
        if (
          partida.casaId !== estado.clubeId &&
          partida.foraId !== estado.clubeId
        ) {
          partida.vencedorId = simularVencedorCopinha(
            partida.casaId,
            partida.foraId,
          );
        }
      }
      return partida;
    });
    return {
      quartas,
      semifinais,
      final: { casaId: null, foraId: null, vencedorId: null },
    };
  }

  function verificarClassificacaoCopinha(partida) {
    const jogosDoClube = estado.partidas.filter(
      (item) => item.torneioId === partida.torneioId && item.tipo === "grupo",
    );
    if (jogosDoClube.some((item) => item.status === "agendada")) return "";

    estado.partidas
      .filter(
        (item) =>
          item.torneioId === partida.torneioId &&
          item.tipo === "grupo-ia" &&
          item.status === "agendada",
      )
      .forEach((item) => {
        const vencedorId = simularVencedorCopinha(item.casaId, item.foraId);
        const delta = vencedorId === item.casaId ? 1 : -1;
        const golsCasa = Math.max(
          0,
          Math.round(1.3 + delta * 0.45 + Math.random() * 2),
        );
        const golsFora = Math.max(
          0,
          Math.round(1.2 - delta * 0.45 + Math.random() * 2),
        );
        Object.assign(item, { golsCasa, golsFora, status: "concluida" });
        if (golsCasa === golsFora) item.golsCasa++;
        if (
          (item.golsCasa > item.golsFora ? item.casaId : item.foraId) !==
          vencedorId
        ) {
          [item.golsCasa, item.golsFora] = [item.golsFora, item.golsCasa];
        }
      });

    const grupos = estado.copinha?.grupos;
    if (!grupos)
      throw new Error(
        "Não foi possível recuperar a formação dos grupos da Copinha.",
      );
    const grupoDoClube = Object.entries(grupos).find(([, ids]) =>
      ids.includes(estado.clubeId),
    );
    const tabelaDoClube = grupoDoClube
      ? calcularTabelaContinental(partida.torneioId, grupoDoClube[1])
      : [];
    const posicao = tabelaDoClube.findIndex(
      (time) => time.id === estado.clubeId,
    );
    if (posicao < 0)
      throw new Error(
        "O clube não foi encontrado na classificação do grupo da Copinha.",
      );

    if (posicao > 1) {
      estado.partidas
        .filter(
          (item) =>
            item.torneioId === partida.torneioId &&
            item.fase &&
            item.status === "bloqueada",
        )
        .forEach((item) => {
          item.status = "cancelada";
        });
      return `${estado.nome} foi eliminado na fase de grupos da Copinha (${posicao + 1}º lugar).`;
    }

    const chave = inicializarChaveCopinha(partida.torneioId, grupos);
    estado.copinha.chave = chave;
    const indiceQuartas = chave.quartas.findIndex(
      (item) =>
        item.casaId === estado.clubeId || item.foraId === estado.clubeId,
    );
    const jogoQuartas = estado.partidas.find(
      (item) => item.torneioId === partida.torneioId && item.fase === 1,
    );
    const confrontoQuartas = chave.quartas[indiceQuartas];
    if (!jogoQuartas || !confrontoQuartas)
      throw new Error(
        "Não foi possível montar as quartas de final da Copinha.",
      );
    const adversarioId =
      confrontoQuartas.casaId === estado.clubeId
        ? confrontoQuartas.foraId
        : confrontoQuartas.casaId;
    const adversario = obterClube(adversarioId);
    Object.assign(jogoQuartas, {
      adversarioId,
      adversarioNome: adversario?.nome || "Adversário",
      casa: confrontoQuartas.casaId === estado.clubeId,
      status: "agendada",
    });
    return `${estado.nome} avançou às quartas de final da Copinha (${posicao + 1}º lugar do Grupo ${grupoDoClube[0]}).`;
  }

  function processarEliminatoriaCopinha(partida, golsCasa, golsFora) {
    const venceuCasa = partida.vencedorCasa;
    const vencedorId =
      partida.casa === venceuCasa ? estado.clubeId : partida.adversarioId;
    const clubeVenceu = vencedorId === estado.clubeId;
    const chave = estado.copinha?.chave;
    if (!chave)
      throw new Error("A chave eliminatória da Copinha não foi inicializada.");

    const fixture =
      partida.fase === 1
        ? chave.quartas.find(
            (item) =>
              item.casaId === estado.clubeId || item.foraId === estado.clubeId,
          )
        : partida.fase === 2
          ? chave.semifinais.find(
              (item) =>
                item.casaId === estado.clubeId ||
                item.foraId === estado.clubeId,
            )
          : chave.final;
    if (!fixture)
      throw new Error(
        "Não foi possível localizar o confronto da Copinha na chave.",
      );

    if (!clubeVenceu) {
      estado.partidas
        .filter(
          (item) =>
            item.torneioId === partida.torneioId &&
            item.fase > partida.fase &&
            item.status !== "concluida",
        )
        .forEach((item) => {
          item.status = "cancelada";
        });
      return `${estado.nome} foi eliminado da Copinha.`;
    }

    fixture.vencedorId = estado.clubeId;
    if (partida.fase === 3) {
      const titulos = (estado.trofeusClube ||= []);
      if (!titulos.includes("Copinha")) titulos.push("Copinha");
      return "Campeão: Copinha.";
    }

    const proximaFase = partida.fase + 1;
    let adversarioId;
    if (partida.fase === 1) {
      const indiceQuartas = chave.quartas.indexOf(fixture);
      const semifinalIndice = Math.floor(indiceQuartas / 2);
      const quartasPar =
        chave.quartas[semifinalIndice * 2 + (indiceQuartas % 2 === 0 ? 1 : 0)];
      const semifinal = chave.semifinais[semifinalIndice];
      if (!quartasPar?.vencedorId)
        throw new Error(
          "O adversário da semifinal da Copinha ainda não foi definido.",
        );
      semifinal.casaId = estado.clubeId;
      semifinal.foraId = quartasPar.vencedorId;
      adversarioId = quartasPar.vencedorId;

      const outraSemifinal = chave.semifinais[1 - semifinalIndice];
      if (
        !outraSemifinal.vencedorId &&
        outraSemifinal.casaId &&
        outraSemifinal.foraId
      ) {
        outraSemifinal.vencedorId = simularVencedorCopinha(
          outraSemifinal.casaId,
          outraSemifinal.foraId,
        );
      }
    } else {
      const indiceSemifinal = chave.semifinais.indexOf(fixture);
      const outraSemifinal = chave.semifinais[1 - indiceSemifinal];
      if (!outraSemifinal?.vencedorId)
        throw new Error(
          "O adversário da final da Copinha ainda não foi definido.",
        );
      chave.final.casaId = estado.clubeId;
      chave.final.foraId = outraSemifinal.vencedorId;
      adversarioId = outraSemifinal.vencedorId;
    }

    const proximaPartida = estado.partidas.find(
      (item) =>
        item.torneioId === partida.torneioId && item.fase === proximaFase,
    );
    const adversario = obterClube(adversarioId);
    if (!proximaPartida || !adversario)
      throw new Error("Não foi possível preparar a próxima fase da Copinha.");
    Object.assign(proximaPartida, {
      adversarioId,
      adversarioNome: adversario.nome,
      casa: Math.random() < 0.5,
      status: "agendada",
    });
    return `Classificado para a próxima fase da Copinha.`;
  }

  function adicionarEliminatoria(
    partidas,
    times,
    clubeId,
    competicao,
    ano,
    mesInicial,
    quantidadeRodadas,
    prefixo,
    selecao = null,
    statusInicial = "agendada",
    datasPersonalizadas = null,
    torneioIdPersonalizado = "",
  ) {
    const adversarios =
      selecao && !times.length
        ? obterSelecoesAdversarias(competicao, clubeId)
        : times;
    const oponentes = adversarios.filter((t) => t.id !== clubeId);
    const datas =
      datasPersonalizadas ||
      calcularDatasFases(competicao, ano, quantidadeRodadas, mesInicial);
    const adversariosUsados = new Set();

    for (let fase = 0; fase < quantidadeRodadas; fase++) {
      let adversario;
      if (selecao === "Copa do Mundo") {
        const disponiveis = oponentes
          .filter((time) => !adversariosUsados.has(time.id))
          .sort(
            (a, b) =>
              forcaSelecao(a.id) - forcaSelecao(b.id) ||
              a.nome.localeCompare(b.nome, "pt-BR"),
          );
        const indiceAdversario = Math.min(
          disponiveis.length - 1,
          Math.floor(
            ((fase + 1) * disponiveis.length) / (quantidadeRodadas + 1),
          ),
        );
        adversario = disponiveis[indiceAdversario];
        if (adversario) adversariosUsados.add(adversario.id);
      } else if (selecao) {
        const disponiveis = oponentes
          .filter((time) => !adversariosUsados.has(time.id))
          .sort(
            (a, b) =>
              forcaSelecao(b.id) - forcaSelecao(a.id) ||
              a.nome.localeCompare(b.nome, "pt-BR"),
          );
        if (disponiveis.length > 0) {
          const indice = Math.floor(Math.random() * disponiveis.length);
          adversario = disponiveis[indice];
          adversariosUsados.add(adversario.id);
        }
      } else {
        adversario = oponentes[Math.floor(Math.random() * oponentes.length)];
      }
      partidas.push({
        data: datas[fase],
        adversarioId: adversario?.id || "",
        adversarioNome: adversario?.nome || "Adversário",
        casa: Math.random() < 0.5,
        competicao,
        tipo: selecao ? "selecao" : "mata-mata",
        torneioId: torneioIdPersonalizado || `${prefixo}:${competicao}`,
        fase: fase + 1,
        totalFases: quantidadeRodadas,
        selecao: selecao || null,
        status: statusInicial,
      });
    }
  }

  function obterConvocacao(estadoTemporada, carreira, historico) {
    const selecao = (typeof SELECOES !== "undefined" ? SELECOES : []).find(
      (s) => s.id === estadoTemporada.nacionalidade,
    );
    if (!selecao || carreira.aposentadoriaSelecao === true) return null;

    // Jogadores em clubes de base só podem receber convocação depois da
    // promoção ao profissional. A checagem fica aqui para cobrir qualquer
    // fluxo que reutilize esta decisão de convocação.
    const clubeAtual =
      typeof obterClube === "function" ? obterClube(carreira.clube) : null;
    if (!clubeAtual || clubeAtual.tipo === "base") return null;

    const cfg = typeof getConfig === "function" ? getConfig() : {};
    const potencia = Number(cfg.selecao?.potencias?.[selecao.id]) || 50;
    const temporadas = Array.isArray(historico) ? historico : [];
    const convocacoesAnteriores = temporadas.filter(
      (t) => t.convocado || Number(t.jogosSelecao) > 0,
    ).length;
    const ultimaTemporada = temporadas[temporadas.length - 1];
    const convocadoNaTemporadaAnterior = !!(
      ultimaTemporada &&
      (ultimaTemporada.convocado || Number(ultimaTemporada.jogosSelecao) > 0)
    );

    // Overall alto aumenta bastante a chance; seleções mais fortes têm maior concorrência.
    const overall = Math.max(
      1,
      Math.min(99, Number(estadoTemporada.overall) || 50),
    );
    const notaOverall = Math.max(0, Math.min(1, (overall - 55) / 35));
    let chance = 0.12 + notaOverall * 0.76;
    chance -= Math.max(-20, Math.min(40, potencia - 50)) / 300;

    const clube = clubeAtual;
    const jogaEuropa =
      !!clube?.pais &&
      [
        "Inglaterra",
        "Espanha",
        "Alemanha",
        "Itália",
        "França",
        "Portugal",
        "Holanda",
      ].some((pais) => String(clube.pais).includes(pais));
    chance += jogaEuropa ? 0.04 : 0;
    chance += Math.min(0.2, convocacoesAnteriores * 0.025);
    if (convocadoNaTemporadaAnterior) chance += 0.12;

    const idade = Number(estadoTemporada.idade) || 18;
    if (idade < 18) chance *= 0.35;
    else if (idade > 35) chance *= 0.7;
    if (idade > 38) chance *= 0.6;

    chance = Math.max(0, Math.min(0.97, chance));
    return Math.random() < chance ? selecao : null;
  }
  function montarCalendarioTemporada(
    times,
    clube,
    rodadas,
    ano,
    carreira,
    historico,
    perfil,
  ) {
    const partidas =
      clube.tipo === "base" ? [] : gerarCalendario(times, clube, rodadas, ano);
    if (clube.tipo === "base")
      adicionarFaseCopinha(partidas, times, clube, ano);
    const nomes =
      typeof obterNomesTrofeusClube === "function"
        ? obterNomesTrofeusClube(clube.id)
        : { liga: clube.liga, copa: "Copa Nacional" };

    const estadual =
      typeof ESTADUAIS_BRASIL !== "undefined"
        ? ESTADUAIS_BRASIL[clube.id]
        : null;
    if (clube.tipo !== "base") {
      adicionarEliminatoria(
        partidas,
        times,
        clube.id,
        nomes.copa || "Copa Nacional",
        ano,
        2,
        4,
        "clube",
      );
    }

    if (estadual) {
      const todosClubes = [
        ...(typeof CLUBES !== "undefined" ? CLUBES : []),
        ...(typeof CLUBES_REGIONAIS !== "undefined" ? CLUBES_REGIONAIS : []),
      ];
      const clubesEstaduais = todosClubes.filter(
        (t) => ESTADUAIS_BRASIL[t.id] === estadual,
      );
      const timesEstaduais =
        clubesEstaduais.length >= 2 ? clubesEstaduais : times;
      adicionarEliminatoria(
        partidas,
        timesEstaduais,
        clube.id,
        estadual,
        ano,
        0,
        3,
        "estadual",
      );
    }

    const qualificadas =
      carreira.clubeQualificado === clube.id &&
      Array.isArray(carreira.competicoesQualificadas)
        ? carreira.competicoesQualificadas
        : [];

    qualificadas
      .filter(() => clube.tipo !== "base")
      .forEach((competicao) => {
        if (ehCompeticaoComFaseContinental(competicao)) {
          const grupoInfo = adicionarFaseContinental(
            partidas,
            competicao,
            clube.id,
            ano,
          );
          if (grupoInfo)
            adicionarMataMataContinental(
              partidas,
              competicao,
              clube.id,
              ano,
              grupoInfo,
            );
        } else {
          adicionarEliminatoria(
            partidas,
            times,
            clube.id,
            competicao,
            ano,
            1,
            5,
            "continental",
          );
        }
      });

    const ultimaTemporada = historico[historico.length - 1];
    const trofeusAnteriores =
      ultimaTemporada?.clube === clube.id
        ? ultimaTemporada.trofeusColetivos || []
        : [];
    const ganhouLigaECopa =
      trofeusAnteriores.includes(nomes.liga) &&
      trofeusAnteriores.includes(nomes.copa);
    const ganhouContinental = trofeusAnteriores.includes(nomes.continental);
    if (clube.tipo !== "base" && ganhouLigaECopa)
      adicionarEliminatoria(
        partidas,
        times,
        clube.id,
        "Supercopa Nacional",
        ano,
        1,
        1,
        "supercopa",
      );
    if (clube.tipo !== "base" && ganhouContinental)
      adicionarEliminatoria(
        partidas,
        times,
        clube.id,
        "Supercopa Continental",
        ano,
        1,
        1,
        "supercopa",
      );
    const classificadoContinental = qualificadas.includes(nomes.continental);
    if (clube.tipo !== "base" && classificadoContinental)
      adicionarEliminatoria(
        partidas,
        times,
        clube.id,
        "Intercontinental",
        ano,
        11,
        1,
        "intercontinental",
        null,
        "bloqueada",
      );
    const cfgTitulos =
      typeof getConfig === "function" ? getConfig().titulos : {};
    const ciclo = Math.max(1, Number(cfgTitulos?.cicloCopaDoMundo) || 4);
    const inicioMundial = Number(cfgTitulos?.anoInicioMundialClubes) || 2029;
    if (
      clube.tipo !== "base" &&
      ano >= inicioMundial &&
      (ano - inicioMundial) % ciclo === 0
    ) {
      const inicioCiclo =
        (typeof ANO_INICIAL !== "undefined" ? ANO_INICIAL : 2026) +
        Math.floor(
          (ano - (typeof ANO_INICIAL !== "undefined" ? ANO_INICIAL : 2026)) /
            ciclo,
        ) *
          ciclo;
      const ganhouNoCiclo = historico.some(
        (t) =>
          t.clube === clube.id &&
          Number(t.ano) >= inicioCiclo &&
          Number(t.ano) < ano &&
          (t.trofeusColetivos || []).includes(nomes.continental),
      );
      if (ganhouNoCiclo || classificadoContinental) {
        const status =
          classificadoContinental && !ganhouNoCiclo ? "bloqueada" : "agendada";
        adicionarEliminatoria(
          partidas,
          times,
          clube.id,
          "Copa do Mundo de Clubes",
          ano,
          11,
          3,
          "mundial-clubes",
          null,
          status,
        );
      }
    }

    const anoCopaDoMundo =
      ano >= ANO_BASE_COPA_DO_MUNDO_SELECOES &&
      (ano - ANO_BASE_COPA_DO_MUNDO_SELECOES) % CICLO_COPA_DO_MUNDO_SELECOES ===
        0 &&
      obterClassificacaoCopaPorForca(perfil.nacionalidade).classificado;
    const convocada =
      clube.tipo === "base"
        ? null
        : obterConvocacao({ ...perfil, ano }, carreira, historico);
    const jogosSelecao = [];
    if (convocada) {
      // Eliminatórias oficiais, separadas dos amistosos e com tabela própria.
      adicionarEliminatoriasCopa(partidas, convocada.id, ano);
      const adversariosAmistosos = obterSelecoesAdversarias(
        "Amistoso",
        convocada.id,
      );
      JANELAS_FIFA.forEach((janela, i) => {
        const indice = Math.floor(Math.random() * adversariosAmistosos.length);
        const [adversario] = adversariosAmistosos.splice(indice, 1);
        if (!adversario) return;
        jogosSelecao.push({
          data: criarDataUTC(ano, janela.mes, janela.dia),
          adversarioId: adversario.id,
          adversarioNome: adversario.nome,
          casa: i % 2 === 0,
          competicao: "Amistoso",
          tipo: "selecao",
          selecao: "amistoso",
          status: "agendada",
        });
      });

      const anoInicioContinental = ANO_BASE_EVENTOS_SELECOES;
      const anoTorneioRegional =
        ano >= anoInicioContinental &&
        (ano - anoInicioContinental) % CICLO_COPA_DO_MUNDO_SELECOES === 0;
      if (anoCopaDoMundo || anoTorneioRegional) {
        const competicaoRegional = {
          americaSul: "Copa América",
          europa: "Eurocopa",
          americaNorte: "Copa Ouro",
          africa: "Copa das Nações Africanas",
          asia: "Copa da Ásia",
          oceania: "Copa das Nações da OFC",
        }[convocada.regiao];
        const competicoesSelecao = anoCopaDoMundo
          ? ["Copa do Mundo"]
          : [competicaoRegional, "Olimpíadas"];
        competicoesSelecao.forEach((competicao, indice) => {
          if (competicao === "Olimpíadas" && Number(perfil.idade) > 23) return;
          adicionarFaseGruposSelecao(partidas, competicao, convocada.id, ano);
        });
      }
      const anoBaseSelecoes = ANO_BASE_COPA_DO_MUNDO_SELECOES;
      const anoMundialDeBase =
        ano > anoBaseSelecoes &&
        (ano - (anoBaseSelecoes + 1)) % 2 === 0 &&
        !anoCopaDoMundo;
      if (anoMundialDeBase) {
        if (perfil.idade <= 20)
          adicionarFaseGruposSelecao(
            partidas,
            "Mundial Sub-20",
            convocada.id,
            ano,
          );
        if (perfil.idade <= 17)
          adicionarFaseGruposSelecao(
            partidas,
            "Mundial Sub-17",
            convocada.id,
            ano,
          );
      }
      partidas.push(...jogosSelecao);
    }
    return partidas.sort((a, b) => a.data - b.data);
  }

  function idadeInicialDentroDoLimite(idade, idadeLimite) {
    if (idade <= idadeLimite) return true;
    informar(
      `A idade inicial (${idade}) não pode ser maior que a idade limite (${idadeLimite}).`,
      true,
    );
    return false;
  }

  async function iniciar() {
    const carreira =
      typeof obterCarreiraAtual === "function" ? obterCarreiraAtual() : {};
    if (!simulandoCarreira && temporadaEmAndamento(carreira)) {
      informar(
        "Conclua a temporada atual antes de avançar para a próxima.",
        true,
      );
      return;
    }
    const posRadio = document.querySelector('input[name="posicao"]:checked');
    let posicao = posRadio?.id?.toUpperCase() || "";
    if (!posicao) {
      posicao = posicaoPreferidaCarreira(carreira);
      const radioSalvo = posicao
        ? document.querySelector(`input[name="posicao"]#${posicao}`)
        : null;
      if (radioSalvo) radioSalvo.checked = true;
    }
    if (!posicao) {
      informar("Selecione a posição do jogador no perfil principal.", true);
      return;
    }
    let nome =
      (typeof normalizarNome === "function"
        ? normalizarNome($("nome").value)
        : $("nome").value.trim()) ||
      carreira.nome ||
      "Jogador";
    let nacionalidade =
      $("nacionalidade")?.value || carreira.nacionalidade || "";
    const historicoCompleto =
      typeof lerHistorico === "function" ? lerHistorico() : [];
    let historicoCarreira = historicoCompleto.filter(
      (t) => String(t.carreiraId) === String(carreira.id),
    );
    // Compatibilidade com temporadas antigas que não tinham carreiraId uniforme.
    if (
      !historicoCarreira.length &&
      typeof obterHistoricoDaCarreira === "function"
    ) {
      const nomeNormalizado = String(nome).trim().toLocaleLowerCase("pt-BR");
      historicoCarreira = obterHistoricoDaCarreira(nome, {
        nome:
          (typeof POSICOES_CAMPO !== "undefined" &&
            POSICOES_CAMPO[posicao]?.nome) ||
          posicao,
      }).filter(
        (t) =>
          !t.carreiraId &&
          String(t.nome || "")
            .trim()
            .toLocaleLowerCase("pt-BR") === nomeNormalizado,
      );
    }
    const jogadorReal =
      carreira.realPlayer && typeof carreira.realPlayer === "object"
        ? carreira.realPlayer
        : null;
    const clubeJogadorReal = jogadorReal
      ? obterClube(jogadorReal.clube)?.id || ""
      : "";
    if (!historicoCarreira.length) {
      carreira.jogadoresEspeciais =
        typeof getConfig === "function"
          ? getConfig()?.geral?.jogadoresEspeciais !== false
          : true;
      carreira.clube = "";
      carreira.subiuProfissional = false;
      carreira.posicaoInicial = posicao;
      carreira.posicaoAtual = posicao;
      carreira.posicaoDetalhe = posicao;
      carreira.posicao = POSICOES_CAMPO[posicao]?.nome || posicao;
      carreira.historicoPosicoes = [];
      carreira.familiaridadePosicoes = { [posicao]: 100 };
      carreira.familiaridadePosicao = 100;
      if (typeof reiniciarContratoCarreira === "function")
        reiniciarContratoCarreira(carreira);
      else carreira.anosContratoRestantes = 0;
    }
    if (jogadorReal) {
      nome = jogadorReal.nome || nome;
      nacionalidade = jogadorReal.nacionalidade || "";
      carreira.subiuProfissional = true;
      posicao =
        (typeof mapearPosicaoJogadorReal === "function"
          ? mapearPosicaoJogadorReal(jogadorReal.posicao)
          : "") || posicao;
      if (!historicoCarreira.length) {
        carreira.posicaoInicial = posicao;
        carreira.posicaoAtual = posicao;
        carreira.posicaoDetalhe = posicao;
        carreira.posicao = POSICOES_CAMPO[posicao]?.nome || posicao;
        carreira.familiaridadePosicoes = { [posicao]: 100 };
        carreira.familiaridadePosicao = 100;
      }
    }
    let ultimaTemporada = historicoCarreira[historicoCarreira.length - 1];
    if (ultimaTemporada?.lesaoCarreira) {
      informar(
        "A carreira foi encerrada por uma lesão gravíssima registrada na temporada anterior.",
        true,
      );
      return;
    }
    const idadeInformada = Math.max(16, Number($("idade").value) || 18);
    let idade = ultimaTemporada
      ? Number(ultimaTemporada.idade) + 1
      : idadeInformada;
    const ano = ultimaTemporada
      ? typeof proximoAno === "function"
        ? proximoAno(historicoCarreira)
        : Number(ultimaTemporada.ano) + 1
      : Number(typeof ANO_INICIAL !== "undefined" ? ANO_INICIAL : 2026) || 2026;
    if (jogadorReal && historicoCarreira.length) {
      posicao =
        normalizarPosicaoDetalhada(
          carreira.posicaoAtual || carreira.posicaoDetalhe || carreira.posicao,
        ) || posicao;
      posicao = await resolverMudancaPosicaoJogadorReal(
        carreira,
        jogadorReal,
        ano,
        posicao,
      );
    }
    let overall = Math.max(
      1,
      Math.min(
        99,
        Number(ultimaTemporada?.overall) ||
          Number(typeof OVERALL_PADRAO !== "undefined" ? OVERALL_PADRAO : 50),
      ),
    );
    let idadeLimite = ultimaTemporada
      ? Math.min(50, Number(carreira.idadeLimite) ||
        (typeof obterIdadeLimite === "function" ? obterIdadeLimite() : 40)
      )
      : Math.max(
          1,
          Math.min(50, Math.floor(
            Number($("idade-limite").value) ||
              Number(carreira.idadeLimite) ||
              40,
          )),
        );
    if (jogadorReal && !ultimaTemporada) {
      idade = Math.max(
        16,
        ano - Math.floor(Number(jogadorReal.anoNascimento)),
      );
      idadeLimite = Math.max(
        1,
        Math.min(
          50,
          Math.floor(Number(jogadorReal.idadeLimite)) || idadeLimite,
        ),
      );
    }
    if (!ultimaTemporada && !idadeInicialDentroDoLimite(idade, idadeLimite))
      return;
    if (idade > idadeLimite) {
      informar(
        `A carreira chegou à idade limite (${idadeLimite}). Use a opção de aposentadoria ou inicie outra carreira.`,
        true,
      );
      return;
    }
    if (
      historicoCarreira.length > 0 &&
      window.FootMainPosicoes &&
      !window.FootMainPosicoes.compativel(
        carreira,
        carreira.posicaoAtual || carreira.posicaoDetalhe || carreira.posicao,
        posicao,
        historicoCarreira,
      )
    ) {
      informar("Escolha uma posição compatível com a atual. Goleiros não podem mudar para posições de linha.", true);
      return;
    }

    let clubeId = ultimaTemporada?.clube || carreira.clube || "";
    const temporadaInicial =
      !ultimaTemporada ||
      !clubesDisponiveis().some((c) => c.id === clubeId) ||
      (carreira.subiuProfissional &&
        typeof temporadaDaBase === "function" &&
        temporadaDaBase(ultimaTemporada));
    if (ultimaTemporada && typeof atualizarConfiancaContrato === "function")
      atualizarConfiancaContrato(carreira, ultimaTemporada);
    const contratoAtivo =
      !temporadaInicial && Number(carreira.anosContratoRestantes) > 0;
    let contratoEscolhido = null;
    let carregamentoTemporadaAtivo = false;
    try {
      carreira.nome = nome;
      carreira.nacionalidade = nacionalidade;
      carreira.idadeLimite = idadeLimite;
      const clubeAnteriorContrato = clubeId;
      if (!Number.isFinite(Number(carreira.rompimentosContratoUsados)))
        carreira.rompimentosContratoUsados = 0;

      if (simulandoCarreira && carreira.clubeBaseDestinoPendente) {
        const clubeDestino = obterClube(carreira.clubeBaseDestinoPendente);
        if (!clubeDestino)
          throw new Error(
            "O clube escolhido para sair da base não existe mais.",
          );
        contratoEscolhido = criarOfertaContrato(
          clubeDestino,
          idade,
          idadeLimite,
          ultimaTemporada,
          historicoCarreira,
        );
        contratoEscolhido = {
          ...contratoEscolhido,
          anosContrato: sortearDuracaoPrimeiroContrato(idade, idadeLimite),
          clube: contratoEscolhido.clube || contratoEscolhido.id || "",
        };
        contratoEscolhido.detalheContrato = descreverDuracaoContrato(
          contratoEscolhido.anosContrato,
        );
        clubeId = contratoEscolhido.clube;
        carreira.clube = clubeId;
        carreira.subiuProfissional = true;
        carreira.clubeBaseDestinoPendente = "";
        carreira.anosContratoRestantes = Math.max(
          0,
          Number(contratoEscolhido.anosContrato) || 0,
        );
        carreira.salarioAtual = Number(contratoEscolhido.salarioProposto) || 0;
      } else if (
        temporadaInicial &&
        simulandoCarreira &&
        carreira.subiuProfissional &&
        !jogadorReal
      ) {
        const clubesOfertados = sortearClubesParaCarreira(
          3,
          "",
          carreira.clubeAlvo,
          historicoCarreira,
        );
        const clubePrincipalBase = CLUBES_BASE.find(
          (base) => base.id === carreira.baseClube,
        )?.clubePrincipal;
        const clubeBaseAtual = obterClube(
          ultimaTemporada?.clube || carreira.clube,
        );
        const clubeOfertado =
          clubeBaseAtual?.tipo === "base"
            ? obterClube(clubePrincipalBase) || clubesOfertados[0]
            : clubesOfertados.find(
                (clube) => clube.id === clubePrincipalBase,
              ) || clubesOfertados[0];
        if (!clubeOfertado)
          throw new Error(
            "Não foi possível encontrar um clube profissional para receber o jogador promovido.",
          );
        contratoEscolhido = criarOfertaContrato(
          clubeOfertado,
          idade,
          idadeLimite,
          ultimaTemporada,
          historicoCarreira,
        );
        contratoEscolhido = {
          ...contratoEscolhido,
          anosContrato: sortearDuracaoPrimeiroContrato(idade, idadeLimite),
          clube: contratoEscolhido.clube || contratoEscolhido.id || "",
        };
        contratoEscolhido.detalheContrato = descreverDuracaoContrato(
          contratoEscolhido.anosContrato,
        );
        clubeId = contratoEscolhido.clube;
        carreira.clube = clubeId;
        carreira.anosContratoRestantes = Math.max(
          0,
          Number(contratoEscolhido.anosContrato) || 0,
        );
        carreira.salarioAtual = Number(contratoEscolhido.salarioProposto) || 0;
      } else if (temporadaInicial && jogadorReal && clubeJogadorReal) {
        contratoEscolhido = criarOfertaContrato(
          obterClube(clubeJogadorReal),
          idade,
          idadeLimite,
          ultimaTemporada,
          historicoCarreira,
        );
        const anosPrimeiroContrato = obterDuracaoPrimeiroContratoJogadorReal(
          jogadorReal,
          idade,
          idadeLimite,
        );
        contratoEscolhido = {
          ...contratoEscolhido,
          anosContrato: anosPrimeiroContrato,
          detalheContrato: descreverDuracaoContrato(anosPrimeiroContrato),
          clube:
            contratoEscolhido.clube || contratoEscolhido.id || clubeJogadorReal,
        };
        clubeId = contratoEscolhido.clube;
        carreira.clube = clubeId;
        carreira.subiuProfissional = true;
        carreira.anosContratoRestantes = Math.max(
          0,
          Number(contratoEscolhido.anosContrato) || 1,
        );
        carreira.salarioAtual =
          Number(contratoEscolhido.salarioProposto) || 0;
      } else if (temporadaInicial) {
        contratoEscolhido = await escolherContratoParaTemporada(
          ultimaTemporada?.clube || carreira.clube,
          true,
          idade,
          idadeLimite,
          carreira,
        );
        if (!contratoEscolhido) return;
        clubeId = contratoEscolhido.clube;
        carreira.clube = clubeId;
        carreira.anosContratoRestantes = Math.max(
          0,
          Number(contratoEscolhido.anosContrato) || 0,
        );
        carreira.salarioAtual = Number(contratoEscolhido.salarioProposto) || 0;
      } else if (contratoAtivo && simulandoCarreira) {
        carreira.anosContratoRestantes =
          Number(carreira.anosContratoRestantes) || 0;
      } else if (contratoAtivo) {
        const contratoEmpresario = obterEmpresarioContratado(carreira);
        const agenteVigenteJanela =
          contratoEmpresario && !contratoEmpresario.contrato.vencido
            ? contratoEmpresario
            : null;
        const dicaEmpresario =
          agenteVigenteJanela?.estilo === "ambicioso"
            ? `${agenteVigenteJanela.nome} sugere avaliar o ${obterClube(carreira.empresario?.clubeSugerido || agenteVigenteJanela.clubeAlvo)?.nome || "próximo clube"} nesta janela.`
            : "";
        const acao = await escolherAcaoContrato(
          clubeId,
          carreira.anosContratoRestantes,
          dicaEmpresario,
        );
        if (!acao) return;
        if (acao === "transferencias") {
          contratoEscolhido = await escolherContratoParaTemporada(
            clubeId,
            false,
            idade,
            idadeLimite,
            carreira,
          );
          if (!contratoEscolhido) return;
          if (contratoEscolhido.clube !== clubeId)
            carreira.rompimentosContratoUsados++;
          clubeId = contratoEscolhido.clube;
          carreira.clube = clubeId;
          carreira.anosContratoRestantes = Math.max(
            0,
            Number(contratoEscolhido.anosContrato) || 0,
          );
          carreira.salarioAtual =
            Number(contratoEscolhido.salarioProposto) ||
            carreira.salarioAtual ||
            0;
        }
      } else if (!contratoAtivo && simulandoCarreira) {
        const clubeAtual = clubesDisponiveis().find((c) => c.id === clubeId);
        if (carreira.rescisaoPeloClube && clubeAtual?.tipo !== "base") {
          const clubeDestino = sortearClubesParaCarreira(
            1,
            clubeId,
            carreira.clubeAlvo,
            historicoCarreira,
          )[0];
          if (clubeDestino) clubeId = clubeDestino.id;
        }
        const clubeContrato = clubesDisponiveis().find((c) => c.id === clubeId);
        contratoEscolhido =
          !carreira.subiuProfissional && clubeContrato?.tipo === "base"
            ? obterOfertaBase(clubeContrato, ultimaTemporada)
            : criarOfertaContrato(
                clubeContrato,
                idade,
                idadeLimite,
                ultimaTemporada,
                historicoCarreira,
              );
        carreira.anosContratoRestantes = Math.max(
          0,
          Number(contratoEscolhido.anosContrato) || 0,
        );
        carreira.salarioAtual =
          clubeContrato?.tipo === "base"
            ? 0
            : Number(contratoEscolhido.salarioProposto) ||
              carreira.salarioAtual ||
              0;
      } else {
        contratoEscolhido = await escolherContratoParaTemporada(
          clubeId,
          false,
          idade,
          idadeLimite,
          carreira,
        );
        if (!contratoEscolhido) return;
        clubeId = contratoEscolhido.clube;
        carreira.clube = clubeId;
        carreira.anosContratoRestantes = Math.max(
          0,
          Number(contratoEscolhido.anosContrato) || 0,
        );
        carreira.salarioAtual =
          Number(contratoEscolhido.salarioProposto) ||
          carreira.salarioAtual ||
          0;
      }
      if (Number(contratoEscolhido?.camisa) > 0)
        carreira.camisa = Number(contratoEscolhido.camisa);
      if (contratoEscolhido?.objetivosContrato) {
        carreira.objetivosContrato = normalizarObjetivosContrato(
          contratoEscolhido.objetivosContrato,
        );
      } else if (
        typeof criarObjetivosFixosContrato === "function" &&
        !ehClubeBase(clubeId) &&
        (!contratoAtivo ||
          clubeId !== clubeAnteriorContrato ||
          (!carreira.objetivosContrato?.gols &&
            !carreira.objetivosContrato?.assistencias))
      ) {
        carreira.objetivosContrato = criarObjetivosFixosContrato(
          obterClube(clubeId),
          carreira,
        );
      }
      if (
        carreira.clubeRecusouRenovacao &&
        clubeId !== carreira.clubeRecusouRenovacao
      ) {
        delete carreira.clubeRecusouRenovacao;
      }
      if (clubeId !== clubeAnteriorContrato) carreira.confiancaClube = 5;
      if (carreira.rescisaoPeloClube) {
        if (!simulandoCarreira)
          informar(
            "Seu clube rescindiu o contrato por falta de confiança. Você precisou buscar outro clube.",
          );
        carreira.rescisaoPeloClube = false;
      }
      const clube = clubesDisponiveis().find((c) => c.id === clubeId);
      if (!clube) {
        informar(
          `Não foi possível confirmar o clube escolhido no contrato (${clubeId || "sem clube"}).`,
          true,
        );
        return;
      }
      if (clube.tipo === "base") carreira.baseClube = clube.id;
      const times =
        clube.tipo === "base"
          ? typeof obterClubesCopinhaDaNacionalidade === "function"
            ? obterClubesCopinhaDaNacionalidade(nacionalidade)
            : clubesDisponiveis().filter(
                (c) => c.tipo === "base" && c.nacionalidade === nacionalidade,
              )
          : clubesDisponiveis().filter(
              (c) => c.tipo !== "base" && c.liga === clube.liga,
            );
      if (times.length < 2) {
        informar(
          "Esta liga não tem clubes suficientes para montar o calendário.",
          true,
        );
        return;
      }
      if (
        window.FootMainPosicoes &&
        !window.FootMainPosicoes.atualizar(
          carreira,
          posicao,
          ano,
          historicoCarreira,
        )
      ) {
        informar("Essa mudança de posição não é compatível com a função atual do jogador.", true);
        return;
      }
      await mostrarCarregamento("Montando calendário e temporada...");
      carregamentoTemporadaAtivo = true;
      carreira.ultimaPosicaoEscolhida = posicao;
      if (typeof salvarCarreiraAtual === "function")
        salvarCarreiraAtual(carreira);
      const posicaoDetalhe = posicao;
      const modeloTemporada =
        typeof criarTemporada === "function"
          ? criarTemporada(
              nome,
              idade,
              ano,
              posicaoDetalhe,
              historicoCarreira,
              nacionalidade,
              clubeId,
            )
          : null;
      if (modeloTemporada)
        overall = Math.max(
          1,
          Math.min(99, Number(modeloTemporada.overall) || overall),
        );
      const perfilClube = $("perfil-clube");
      if (perfilClube) perfilClube.textContent = clube.nome;
      const perfilContrato = $("perfil-contrato");
      if (perfilContrato)
        perfilContrato.textContent =
          carreira.anosContratoRestantes > 0
            ? `Contrato ativo · ${carreira.anosContratoRestantes} temporada(s)`
            : "Contrato até o fim da temporada";
      if (perfilContrato)
        perfilContrato.textContent += ` · Confiança ${carreira.confiancaClube}/10`;
      const perfilRompimentos = $("perfil-rompimentos");
      if (perfilRompimentos)
        perfilRompimentos.textContent = `Rompimentos: ${Number(carreira.rompimentosContratoUsados) || 0}/${Number(getConfig()?.geral?.limiteRompimentosContrato) || 3}`;
      const perfilAno = $("perfil-ano");
      if (perfilAno) perfilAno.textContent = String(ano);
      $("nome").value = nome;
      $("idade").value = idade;
      const tabela = times.map((t) => ({
        id: t.id,
        nome: t.nome,
        forca: forcaClube(t),
        j: 0,
        v: 0,
        e: 0,
        d: 0,
        gp: 0,
        gc: 0,
        pts: 0,
      }));
      const rodadas = gerarRodadasLiga(times);
      const perfil = { overall, idade, nacionalidade, posicao };
      const partidas = montarCalendarioTemporada(
        times,
        clube,
        rodadas,
        ano,
        carreira,
        historicoCarreira,
        perfil,
      );
      const gruposCopinha =
        partidas.find((partida) => partida.gruposCopinha)?.gruposCopinha ||
        null;
      partidas.forEach((partida, indice) => {
        partida.numero = indice + 1;
      });
      const classificacaoCopa = obterClassificacaoCopaNaTemporada(
        nacionalidade,
        ano,
      );
      const jogosLesaoAnterior =
        Number(ultimaTemporada?.jogosForaProximaTemporada) || 0;
      estado = {
        versao: 4,
        integrado: true,
        carreiraId: carreira.id,
        nome,
        posicao,
        posicaoClube: posicao,
        posicaoSelecao: String(carreira.posicaoSelecao || posicao).toUpperCase(),
        nacionalidade,
        overall,
        camisa: Number(carreira.camisa) || 0,
        atributos: modeloTemporada?.atributos || null,
        idade,
        idadeLimite,
        ano,
        classificadoCopa: classificacaoCopa.classificado,
        posicaoEliminatorias: classificacaoCopa.posicao,
        clubeId,
        liga: clube.liga,
        rodada: 0,
        rodadas,
        partidas,
        partidasEliminatoriasAnteriores: historicoCarreira.flatMap((t) =>
          Array.isArray(t.partidasEliminatorias) ? t.partidasEliminatorias : [],
        ),
        tabela,
        copinha: gruposCopinha
          ? {
              torneioId: `copinha:${nacionalidade}:${ano}`,
              grupos: gruposCopinha,
              chave: null,
            }
          : null,
        disponibilidade: disponibilidadeInicial(jogosLesaoAnterior),
        desempenhoPosicional: desempenhoPosicionalInicial(),
        estatisticas: {
          jogos: 0,
          partidasCompletas: 0,
          minutosJogados: 0,
          gols: 0,
          assistencias: 0,
          jogosClube: 0,
          golsClube: 0,
          assistenciasClube: 0,
          jogosSelecao: 0,
          golsSelecao: 0,
          assistenciasSelecao: 0,
          jogosSelecaoPorCompeticao: {},
          golsSelecaoPorCompeticao: {},
          convocado: partidas.some((p) => p.tipo === "selecao"),
          amarelos: 0,
          vermelhos: 0,
          motm: 0,
          vitorias: 0,
          empates: 0,
          derrotas: 0,
          driblesCompletos: 0,
          desarmes: 0,
          defesas: 0,
          jogadasCriadas: 0,
        },
        eventos: [],
        pontosReputacaoTemporada: 0,
        coletivasTemporada: 0,
        relacaoTreinador: 60,
        jornal: normalizarEstadoJornal(),
        adaptacaoTreinador: {
          ...adaptacaoTreinadorInicial(),
          clubeId,
        },
        competicoes: {},
        trofeusClube: [],
        trofeusSelecao: [],
        trofeusColetivos: [],
        trofeusIndividuais: [],
        ultima: null,
        feed: [],
        salvaOficialmente: false,
      };
      prepararElencosLiga();
      avaliarDisputaCamisaCompanheiro();
      estado.calendarioEstatisticoNpc = gerarCalendarioEstatisticoNpc(
        times,
        partidas,
      );
      if (modoRapidoAtivo()) gerarCandidatosBolaDeOuroRapida();
      garantirUnicidadeCamisaUsuario();
      salvar();
      renderizar();
      ocultarCarregamento();
      carregamentoTemporadaAtivo = false;
      const convocado = estado.estatisticas.convocado
        ? ` Convocado para ${SELECOES.find((s) => s.id === nacionalidade)?.nome || "a seleção"}; partidas internacionais adicionadas ao calendário.`
        : "";
      informar(
        `Temporada ${ano} iniciada por contrato com ${clube.nome}.${convocado}`,
      );
    } catch (erro) {
      if (carregamentoTemporadaAtivo) ocultarCarregamento();
      console.error("Falha ao preparar temporada jogo a jogo:", erro);
      informar(
        `Não foi possível iniciar a temporada: ${erro.message || erro}`,
        true,
      );
    }
  }
  async function iniciarOuAvancar() {
    if (decisaoEmAndamento) return;
    const carreira =
      typeof obterCarreiraAtual === "function" ? obterCarreiraAtual() : {};
    const historico = obterHistoricoCarreira(carreira);
    const novaCarreira =
      carreiraEncerrada(carreira, historico) || !historico.length;
    const campoAnoInicial = $("ano-inicial-carreira");
    if (novaCarreira) {
      const configAno =
        typeof getConfig === "function"
          ? Number(getConfig()?.geral?.anoInicial)
          : Number(typeof ANO_INICIAL !== "undefined" ? ANO_INICIAL : 2026);
      const anoJogadorReal = Math.floor(Number(carreira.realPlayer?.anoInicio));
      if (Number.isFinite(anoJogadorReal) && anoJogadorReal > 0) {
        ANO_INICIAL = anoJogadorReal;
      } else {
        const anoInformado = campoAnoInicial?.value || configAno;
        ANO_INICIAL = limitarAnoInicial(anoInformado, configAno || 2026);
      }
      carreira.anoInicial = ANO_INICIAL;
    } else {
      const anoSalvo =
        Number(carreira.anoInicial) || Number(historico[0]?.ano) || 2026;
      ANO_INICIAL = limitarAnoInicial(anoSalvo);
      carreira.anoInicial = ANO_INICIAL;
    }
    if (campoAnoInicial) {
      campoAnoInicial.value = String(ANO_INICIAL);
      campoAnoInicial.disabled = !novaCarreira;
    }
    if (carreiraEncerrada(carreira, historico)) {
      const idadeInicial = Math.max(16, Number($("idade").value) || 18);
      const idadeLimite = Math.min(50, Math.max(
        1,
        Math.floor(
          Number($("idade-limite").value) || Number(carreira.idadeLimite) || 40,
        ),
      ));
      if (!idadeInicialDentroDoLimite(idadeInicial, idadeLimite)) return;
      carreira.id =
        typeof gerarIdRanking === "function"
          ? gerarIdRanking()
          : `carreira-${Date.now()}`;
      const posicaoNovaCarreira = String(
        document.querySelector('input[name="posicao"]:checked')?.id ||
          carreira.posicaoAtual ||
          carreira.posicaoDetalhe ||
          "CA",
      ).toUpperCase();
      carreira.posicaoInicial = posicaoNovaCarreira;
      carreira.posicaoAtual = posicaoNovaCarreira;
      carreira.posicaoDetalhe = posicaoNovaCarreira;
      carreira.posicao = POSICOES_CAMPO[posicaoNovaCarreira]?.nome || posicaoNovaCarreira;
      carreira.historicoPosicoes = [];
      carreira.familiaridadePosicoes = { [posicaoNovaCarreira]: 100 };
      carreira.familiaridadePosicao = 100;
      carreira.clube = "";
      carreira.clubeAlvo = "";
      carreira.clubeBaseDestinoPendente = "";
      carreira.anosContratoRestantes = 0;
      carreira.rompimentosContratoUsados = 0;
      carreira.salarioAtual = 0;
      carreira.saldo = 0;
      carreira.patrimonio = normalizarPatrimonioCarreira(null);
      carreira.ofertasExtras = 0;
      carreira.clubeQualificado = "";
      carreira.competicoesQualificadas = [];
      carreira.realPlayer = null;
      carreira.aposentadoriaSelecao = false;
      carreira.aposentadoriaVoluntaria = false;
      estado = null;
      try {
        localStorage.removeItem(KEY);
      } catch (erro) {
        console.error(
          "Não foi possível limpar o progresso da carreira encerrada:",
          erro,
        );
        informar(
          "Não foi possível iniciar uma nova carreira porque o progresso anterior não pôde ser limpo.",
          true,
        );
        return;
      }
      if (
        typeof salvarCarreiraAtual !== "function" ||
        !salvarCarreiraAtual(carreira)
      ) {
        informar(
          "Não foi possível salvar a nova carreira. Verifique o armazenamento do navegador e tente novamente.",
          true,
        );
        return;
      }
      const resumoFinal = $("resumo-final");
      if (resumoFinal) resumoFinal.hidden = true;
      const resultados = $("resultados");
      if (resultados) resultados.hidden = false;
      renderizar();
    }
    if (campoAnoInicial) campoAnoInicial.disabled = true;
    await iniciar();
    atualizarCampoAnoInicial(
      typeof obterCarreiraAtual === "function"
        ? obterCarreiraAtual()
        : carreira,
      obterHistoricoCarreira(
        typeof obterCarreiraAtual === "function"
          ? obterCarreiraAtual()
          : carreira,
      ),
    );
  }
  async function aposentarJogador() {
    if (decisaoEmAndamento) return;
    if (typeof aposentarVoluntariamente !== "function") {
      informar(
        "A opção de aposentadoria não está disponível nesta página.",
        true,
      );
      return;
    }
    if (typeof confirmarAcao !== "function") {
      informar(
        "O modal de confirmação não está disponível nesta página.",
        true,
      );
      return;
    }

    const carreira =
      typeof obterCarreiraAtual === "function" ? obterCarreiraAtual() : {};
    const emAndamento = temporadaEmAndamento(carreira);

    const mensagem = emAndamento
      ? "A temporada atual será concluída automaticamente antes da aposentadoria.\n\nTem certeza que deseja aposentar o jogador agora?"
      : "Tem certeza que deseja aposentar o jogador agora?\n\nA carreira será registrada no ranking e não poderá ser retomada.";

    const confirmado = await confirmarAcao(mensagem, "Confirmar aposentadoria");
    if (!confirmado) return;

    if (emAndamento) {
      await mostrarCarregamento(
        "Concluindo a temporada atual antes da aposentadoria...",
      );
      try {
        simularRestantes();
      } finally {
        ocultarCarregamento();
      }
      if (!estado?.salvaOficialmente) return;
    }

    // Já confirmamos acima; evita a segunda confirmação dentro de aposentarVoluntariamente().
    await aposentarVoluntariamente(true);
    atualizarCampoAnoInicial(
      typeof obterCarreiraAtual === "function"
        ? obterCarreiraAtual()
        : carreira,
      obterHistoricoCarreira(
        typeof obterCarreiraAtual === "function"
          ? obterCarreiraAtual()
          : carreira,
      ),
    );
    renderizar();
  }

  function registrarResultado(timeCasa, timeFora, golsCasa, golsFora) {
    const casa = estado.tabela.find((t) => t.id === timeCasa.id),
      fora = estado.tabela.find((t) => t.id === timeFora.id);
    if (!casa || !fora) return;
    casa.j++;
    fora.j++;
    casa.gp += golsCasa;
    casa.gc += golsFora;
    fora.gp += golsFora;
    fora.gc += golsCasa;
    if (golsCasa > golsFora) {
      casa.v++;
      casa.pts += 3;
      fora.d++;
    } else if (golsFora > golsCasa) {
      fora.v++;
      fora.pts += 3;
      casa.d++;
    } else {
      casa.e++;
      fora.e++;
      casa.pts++;
      fora.pts++;
    }
  }

  const POSICOES_ELENCO_LIGA = [
    "GOL",
    "ZCE",
    "ZCD",
    "LE",
    "LD",
    "ME",
    "MC",
    "MD",
    "PE",
    "CA",
    "PD",
  ];
  const POSICOES_RESERVAS_ELENCO = [
    "GOL",
    "ZCD",
    "LE",
    "MC",
    "MD",
    "PE",
    "CA",
  ];
  const NOMES_JOGADORES_LIGA = [
    "Rafael",
    "Lucas",
    "Mateus",
    "Caio",
    "Bruno",
    "Daniel",
    "Enzo",
    "Felipe",
    "Gabriel",
    "Igor",
    "Joao",
    "Leandro",
    "Marcos",
    "Nicolas",
    "Otavio",
    "Pedro",
    "Renan",
    "Samuel",
    "Thiago",
    "Vitor",
    "Andre",
    "Davi",
    "Eduardo",
    "Gustavo",
    "Heitor",
    "Murilo",
    "Ruan",
    "Yuri",
    "Alisson",
    "Anderson",
    "Arthur",
    "Bernardo",
    "Breno",
    "Carlos",
    "Cristian",
    "Diego",
    "Douglas",
    "Everton",
    "Fabio",
    "Fernando",
    "Francisco",
    "Guilherme",
    "Hugo",
    "Jackson",
    "Jefferson",
    "Jorge",
    "Julio",
    "Kaua",
    "Kevin",
    "Leonardo",
    "Lorenzo",
    "Luis",
    "Marcelo",
    "Miguel",
    "Nathan",
    "Paulo",
    "Raul",
    "Ricardo",
    "Robson",
    "Rodrigo",
    "Ronaldo",
    "Romulo",
    "Sergio",
    "Tadeu",
    "Vinicius",
    "Wallace",
    "Wesley",
    "William",
    "Abel",
    "Adriano",
    "Alessandro",
    "Alex",
    "Alexandre",
    "Afonso",
    "Amadou",
    "André",
    "Antoine",
    "Bastien",
    "Benjamin",
    "Boubacar",
    "Cédric",
    "Demba",
    "Denis",
    "Emmanuel",
    "Enrique",
    "Esteban",
    "Fabian",
    "Farid",
    "Gerson",
    "Hakim",
    "Hassan",
    "Ibrahim",
    "Ismael",
    "Jean",
    "Jonathan",
    "Josué",
    "Karim",
    "Lamine",
    "Manuel",
    "Mehdi",
    "Nabil",
    "Omar",
    "Pablo",
    "Rayan",
    "Santiago",
    "Sergio",
    "Souleymane",
    "Tiago",
    "Youssef",
    "Zinedine",
  ];
  const SOBRENOMES_JOGADORES_LIGA = [
    "Almeida",
    "Barbosa",
    "Cardoso",
    "Dias",
    "Esteves",
    "Ferreira",
    "Gomes",
    "Lopes",
    "Martins",
    "Mendes",
    "Nogueira",
    "Oliveira",
    "Pereira",
    "Ramos",
    "Ribeiro",
    "Rocha",
    "Santana",
    "Silva",
    "Teixeira",
    "Vieira",
    "Azevedo",
    "Castro",
    "Freitas",
    "Monteiro",
    "Moreira",
    "Rezende",
    "Santos",
    "Tavares",
    "Abreu",
    "Aguiar",
    "Andrade",
    "Antunes",
    "Assis",
    "Batista",
    "Brito",
    "Bueno",
    "Cabral",
    "Camargo",
    "Campos",
    "Cavalcante",
    "Chagas",
    "Coelho",
    "Correia",
    "Cunha",
    "Dantas",
    "Duarte",
    "Farias",
    "Figueiredo",
    "Fonseca",
    "Franco",
    "Garcia",
    "Guimaraes",
    "Leite",
    "Macedo",
    "Machado",
    "Marques",
    "Melo",
    "Miranda",
    "Moraes",
    "Neves",
    "Pacheco",
    "Paiva",
    "Peixoto",
    "Pinheiro",
    "Queiroz",
    "Reis",
    "Sales",
    "Sampaio",
    "Saraiva",
    "Soares",
    "Souza",
    "Torres",
    "Valente",
    "Abdallah",
    "Alves",
    "Benali",
    "Borges",
    "Camara",
    "Carvalho",
    "Costa",
    "Diallo",
    "Fernandes",
    "Ferreira Lima",
    "Gonçalves",
    "Haddad",
    "Ibrahim",
    "Jallow",
    "Kaboré",
    "Kone",
    "Lima",
    "Machado Silva",
    "Mendes Costa",
    "Morel",
    "Nascimento",
    "Ndiaye",
    "Pinto",
    "Quevedo",
    "Rodrigues",
    "Sanchez",
    "Sow",
    "Traoré",
    "Varela",
    "Vieira Costa",
    "Williams",
    "Yilmaz",
    "Zouma",
  ];

  // JOGADORES_REAIS ? definido em js/dados/jogadores-reais.js.

  function hashIdentificador(texto) {
    return Array.from(String(texto)).reduce(
      (hash, caractere) => (hash * 31 + caractere.charCodeAt(0)) >>> 0,
      7,
    );
  }

  const cacheNomesElencoPorAno = new Map();
  const cacheAuxNomesElencoPorAno = new Map();

  function normalizarNomeElenco(nome) {
    return String(nome || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLocaleLowerCase("pt-BR")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  }

  function primeiroNomeElenco(nome) {
    return normalizarNomeElenco(nome).split(" ")[0] || "";
  }

  function obterNomeFicticio(clubeId, indiceJogador, ano = estado?.ano) {
    const anoTemporada = Number(ano) || 0;
    let aux = cacheAuxNomesElencoPorAno.get(anoTemporada);
    if (!cacheNomesElencoPorAno.has(anoTemporada)) {
      const combinacoes = NOMES_JOGADORES_LIGA.flatMap((nome) =>
        SOBRENOMES_JOGADORES_LIGA.map((sobrenome) => `${nome} ${sobrenome}`),
      );
      const combinacoesNorm = combinacoes.map((nome) =>
        normalizarNomeElenco(nome),
      );
      const combinacoesPrimeiro = combinacoesNorm.map(
        (nome) => nome.split(" ")[0] || "",
      );
      const usados = new Set([
        ...JOGADORES_REAIS.map((jogador) => normalizarNomeElenco(jogador.nome)),
        normalizarNomeElenco(estado?.nome),
      ]);
      const primeirosPorClube = new Map();
      const nomes = new Map();
      const clubes = clubesDisponiveis()
        .filter((clube) => clube.tipo !== "base")
        .sort((a, b) => a.id.localeCompare(b.id));

      clubes.forEach((clube) => {
        const base = hashIdentificador(`${anoTemporada}:${clube.id}`);
        const primeirosNomesUsados = new Set();
        if (clube.id === estado?.clubeId) {
          const primeiroNomeUsuario = primeiroNomeElenco(estado?.nome);
          if (primeiroNomeUsuario) primeirosNomesUsados.add(primeiroNomeUsuario);
        }
        POSICOES_ELENCO_LIGA.forEach((_, indice) => {
          let tentativa = (base + indice * 977) % combinacoes.length;
          while (
            usados.has(combinacoesNorm[tentativa]) ||
            primeirosNomesUsados.has(combinacoesPrimeiro[tentativa])
          ) {
            tentativa = (tentativa + 1) % combinacoes.length;
          }
          usados.add(combinacoesNorm[tentativa]);
          primeirosNomesUsados.add(combinacoesPrimeiro[tentativa]);
          nomes.set(`${clube.id}:${indice}`, combinacoes[tentativa]);
        });
        primeirosPorClube.set(clube.id, primeirosNomesUsados);
      });

      aux = {
        combinacoes,
        combinacoesNorm,
        combinacoesPrimeiro,
        usados,
        primeirosPorClube,
      };
      cacheAuxNomesElencoPorAno.set(anoTemporada, aux);
      cacheNomesElencoPorAno.set(anoTemporada, nomes);
      while (cacheNomesElencoPorAno.size > 4) {
        const chaveAntiga = cacheNomesElencoPorAno.keys().next().value;
        cacheNomesElencoPorAno.delete(chaveAntiga);
        cacheAuxNomesElencoPorAno.delete(chaveAntiga);
      }
    }

    const nomes = cacheNomesElencoPorAno.get(anoTemporada);
    const chave = `${clubeId}:${indiceJogador}`;
    if (nomes.has(chave)) return nomes.get(chave);

    const {
      combinacoes,
      combinacoesNorm,
      combinacoesPrimeiro,
      usados,
      primeirosPorClube,
    } = aux;
    let primeirosNomesEquipe = primeirosPorClube.get(clubeId);
    if (!primeirosNomesEquipe) {
      primeirosNomesEquipe = new Set();
      primeirosPorClube.set(clubeId, primeirosNomesEquipe);
    }
    if (clubeId === estado?.clubeId) {
      const primeiroNomeUsuario = primeiroNomeElenco(estado?.nome);
      if (primeiroNomeUsuario) primeirosNomesEquipe.add(primeiroNomeUsuario);
    }
    let tentativa =
      hashIdentificador(`${anoTemporada}:${chave}`) % combinacoes.length;
    for (let indice = 0; indice < combinacoes.length; indice++) {
      if (
        !usados.has(combinacoesNorm[tentativa]) &&
        !primeirosNomesEquipe.has(combinacoesPrimeiro[tentativa])
      ) {
        nomes.set(chave, combinacoes[tentativa]);
        usados.add(combinacoesNorm[tentativa]);
        primeirosNomesEquipe.add(combinacoesPrimeiro[tentativa]);
        return combinacoes[tentativa];
      }
      tentativa = (tentativa + 1) % combinacoes.length;
    }
    return `${combinacoes[0]} ${hashIdentificador(chave)}`;
  }

  const FORMACOES_PROFISSIONAIS = [
    {
      nome: "4-3-3",
      posicoes: ["GOL", "LE", "ZCE", "ZCD", "LD", "ME", "MC", "MD", "PE", "CA", "PD"],
    },
    {
      nome: "4-4-2",
      posicoes: ["GOL", "LE", "ZCE", "ZCD", "LD", "ME", "MC", "MC", "MD", "CA", "CA"],
    },
    {
      nome: "4-2-4",
      posicoes: ["GOL", "LE", "ZCE", "ZCD", "LD", "MC", "MC", "PE", "CA", "CA", "PD"],
    },
    {
      nome: "5-4-1",
      posicoes: ["GOL", "LE", "ZCE", "ZCD", "ZCE", "LD", "ME", "MC", "MC", "MD", "CA"],
    },
    {
      nome: "5-3-2",
      posicoes: ["GOL", "LE", "ZCE", "ZCD", "ZCE", "LD", "ME", "MC", "MD", "CA", "CA"],
    },
    {
      nome: "4-2-3-1",
      posicoes: ["GOL", "LE", "ZCE", "ZCD", "LD", "MC", "MC", "ME", "MC", "MD", "CA"],
    },
    {
      nome: "3-5-2",
      posicoes: ["GOL", "ZCE", "ZCD", "ZCE", "LE", "LD", "ME", "MC", "MD", "CA", "CA"],
    },
  ];
  const COMPATIBILIDADE_TATICA = {
    PE: { PD: 0.9, ME: 0.82, MD: 0.82, CA: 0.76 },
    PD: { PE: 0.9, ME: 0.82, MD: 0.82, CA: 0.76 },
    CA: { PE: 0.7, PD: 0.7 },
    ME: { MC: 0.9 },
    MD: { MC: 0.9 },
    MC: { ME: 0.84, MD: 0.84 },
    LE: { LD: 0.9, ZCE: 0.78, ZCD: 0.75 },
    LD: { LE: 0.9, ZCD: 0.78, ZCE: 0.75 },
    ZCE: { ZCD: 0.96, LE: 0.73, LD: 0.7 },
    ZCD: { ZCE: 0.96, LD: 0.73, LE: 0.7 },
    GOL: {},
  };
  const cacheEscalacoesTaticas = new WeakMap();

  function obterCompatibilidadeTatica(posicaoOriginal, posicaoTatica) {
    if (posicaoOriginal === posicaoTatica) return 1;
    return COMPATIBILIDADE_TATICA[posicaoOriginal]?.[posicaoTatica] || 0;
  }

  function obterAssinaturaElencoTatico(elenco) {
    return elenco
      .map((jogador) => [
        String(jogador.id),
        String(jogador.posicao || "").toUpperCase(),
        estimarOverallElenco(jogador),
        Number(jogador.pesoRanking) || 0,
        Number(jogador.bonusTitularidade) || 0,
      ].join(":"))
      .sort()
      .join("|");
  }

  function resolverAtribuicaoTatica(matrizPontuacoes, quantidadeJogadores) {
    const quantidadePosicoes = matrizPontuacoes.length;
    const quantidadeColunas = quantidadeJogadores + quantidadePosicoes;
    const custos = matrizPontuacoes.map((linha) => [
      ...linha.map((pontuacao) => -pontuacao),
      ...Array(Math.max(0, quantidadeColunas - quantidadeJogadores)).fill(0),
    ]);
    const potenciaisPosicoes = Array(quantidadePosicoes + 1).fill(0);
    const potenciaisJogadores = Array(quantidadeColunas + 1).fill(0);
    const atribuicoes = Array(quantidadeColunas + 1).fill(0);
    const anteriores = Array(quantidadeColunas + 1).fill(0);

    for (let posicao = 1; posicao <= quantidadePosicoes; posicao++) {
      atribuicoes[0] = posicao;
      let colunaAtual = 0;
      const menoresCustos = Array(quantidadeColunas + 1).fill(Infinity);
      const visitadas = Array(quantidadeColunas + 1).fill(false);
      do {
        visitadas[colunaAtual] = true;
        const posicaoAtual = atribuicoes[colunaAtual];
        let delta = Infinity;
        let proximaColuna = 0;
        for (let coluna = 1; coluna <= quantidadeColunas; coluna++) {
          if (visitadas[coluna]) continue;
          const custo =
            coluna <= quantidadeJogadores
              ? custos[posicaoAtual - 1][coluna - 1]
              : 0;
          const custoReduzido =
            custo -
            potenciaisPosicoes[posicaoAtual] -
            potenciaisJogadores[coluna];
          if (custoReduzido < menoresCustos[coluna]) {
            menoresCustos[coluna] = custoReduzido;
            anteriores[coluna] = colunaAtual;
          }
          if (menoresCustos[coluna] < delta) {
            delta = menoresCustos[coluna];
            proximaColuna = coluna;
          }
        }
        for (let coluna = 0; coluna <= quantidadeColunas; coluna++) {
          if (visitadas[coluna]) {
            potenciaisPosicoes[atribuicoes[coluna]] += delta;
            potenciaisJogadores[coluna] -= delta;
          } else {
            menoresCustos[coluna] -= delta;
          }
        }
        colunaAtual = proximaColuna;
      } while (atribuicoes[colunaAtual] !== 0);

      do {
        const proximaColuna = anteriores[colunaAtual];
        atribuicoes[colunaAtual] = atribuicoes[proximaColuna];
        colunaAtual = proximaColuna;
      } while (colunaAtual !== 0);
    }

    const indicesPorPosicao = Array(quantidadePosicoes).fill(-1);
    for (let coluna = 1; coluna <= quantidadeColunas; coluna++) {
      if (atribuicoes[coluna] > 0 && coluna <= quantidadeJogadores)
        indicesPorPosicao[atribuicoes[coluna] - 1] = coluna - 1;
    }
    return indicesPorPosicao;
  }

  function calcularEscalacaoTatica(elenco) {
    const jogadores = elenco.filter((jogador) =>
      POSICOES_ELENCO_LIGA.includes(String(jogador.posicao || "").toUpperCase()),
    );
    if (!jogadores.length)
      return { formacao: FORMACOES_PROFISSIONAIS[0], escalacao: [] };

    let melhorResultado = null;
    let melhorResultadoIncompleto = null;
    FORMACOES_PROFISSIONAIS.forEach((formacao) => {
      const pontuacoes = formacao.posicoes.map((posicaoTatica) =>
        jogadores.map((jogador) => {
          const posicaoOriginal = String(jogador.posicao || "").toUpperCase();
          const compatibilidade = obterCompatibilidadeTatica(
            posicaoOriginal,
            posicaoTatica,
          );
          if (!compatibilidade) return -1000000;
          const overall = estimarOverallElenco(jogador);
          const bonusReal = String(jogador.id).startsWith("real:") ? 0.05 : 0;
          return overall * compatibilidade + bonusReal;
        }),
      );
      const indices = resolverAtribuicaoTatica(pontuacoes, jogadores.length);
      const escalacao = indices.map((indice, indicePosicao) => ({
        jogador:
          indice < 0 || pontuacoes[indicePosicao][indice] <= 0
            ? null
            : jogadores[indice],
        posicaoTatica: formacao.posicoes[indicePosicao],
      }));
      const pontuacao = escalacao.reduce((total, vaga, indice) => {
        if (!vaga.jogador) return total;
        const indiceJogador = indices[indice];
        return total + pontuacoes[indice][indiceJogador];
      }, 0);
      const resultado = {
        formacao,
        escalacao,
        pontuacao,
        titulares: escalacao.filter((vaga) => vaga.jogador).length,
      };
      if (resultado.titulares === formacao.posicoes.length) {
        if (!melhorResultado || pontuacao > melhorResultado.pontuacao)
          melhorResultado = resultado;
      } else if (
        !melhorResultadoIncompleto ||
        resultado.titulares > melhorResultadoIncompleto.titulares ||
        (resultado.titulares === melhorResultadoIncompleto.titulares &&
          pontuacao > melhorResultadoIncompleto.pontuacao)
      ) {
        melhorResultadoIncompleto = resultado;
      }
    });
    return (
      melhorResultado ||
      melhorResultadoIncompleto || {
        formacao: FORMACOES_PROFISSIONAIS[0],
        escalacao: [],
      }
    );
  }

  function obterEscalacaoTatica(elenco, clubeId = estado?.clubeId) {
    if (!estado) return calcularEscalacaoTatica(elenco);
    let cachePorClube = cacheEscalacoesTaticas.get(estado);
    if (!cachePorClube) {
      cachePorClube = new Map();
      cacheEscalacoesTaticas.set(estado, cachePorClube);
    }
    const chaveClube = String(clubeId || "");
    let cacheDoClube = cachePorClube.get(chaveClube);
    if (!cacheDoClube) {
      cacheDoClube = new Map();
      cachePorClube.set(chaveClube, cacheDoClube);
    }
    const assinatura = obterAssinaturaElencoTatico(elenco);
    let resultado = cacheDoClube.get(assinatura);
    if (!resultado) {
      resultado = calcularEscalacaoTatica(elenco);
      cacheDoClube.set(assinatura, {
        formacao: resultado.formacao,
        idsPorPosicao: resultado.escalacao.map((vaga) => ({
          jogadorId: vaga.jogador ? String(vaga.jogador.id) : "",
          posicaoTatica: vaga.posicaoTatica,
        })),
      });
      while (cacheDoClube.size > 4)
        cacheDoClube.delete(cacheDoClube.keys().next().value);
      return resultado;
    }
    const jogadoresPorId = new Map(
      elenco.map((jogador) => [String(jogador.id), jogador]),
    );
    return {
      formacao: resultado.formacao,
      escalacao: resultado.idsPorPosicao.map((vaga) => ({
        jogador: jogadoresPorId.get(vaga.jogadorId) || null,
        posicaoTatica: vaga.posicaoTatica,
      })),
    };
  }

  function organizarElencoTitulares(elenco) {
    if (!titularidadeProfissionalAtiva(elenco[0]?.clubeId)) {
      POSICOES_ELENCO_LIGA.forEach((posicao) => {
        const candidatos = elenco.filter(
          (jogador) =>
            String(jogador.id) !== String(estado.carreiraId) &&
            String(jogador.posicao || "").toUpperCase() === posicao,
        );
        const titularUsuario = elenco.find(
          (jogador) =>
            String(jogador.id) === String(estado.carreiraId) &&
            jogador.statusElenco === "titular" &&
            String(jogador.posicao || "").toUpperCase() === posicao,
        );
        candidatos.forEach((jogador) => {
          jogador.statusElenco = "reserva";
        });
        if (titularUsuario) return;
        candidatos.sort(
          (a, b) =>
            (Number(b.pesoRanking) || 1) - (Number(a.pesoRanking) || 1),
        );
        if (candidatos[0]) candidatos[0].statusElenco = "titular";
      });
      return elenco;
    }

    const { escalacao } = obterEscalacaoTatica(elenco, elenco[0]?.clubeId);
    const idsTitulares = new Set(
      escalacao
        .filter((vaga) => vaga.jogador)
        .map((vaga) => String(vaga.jogador.id)),
    );
    elenco.forEach((jogador) => {
      jogador.statusElenco = idsTitulares.has(String(jogador.id))
        ? "titular"
        : "reserva";
    });
    return elenco;
  }

  function definirStatusElencoJogador(clubeId, jogadorId, status) {
    const elenco = estado.elencosLiga?.[clubeId] || [];
    const jogador = elenco.find((item) => String(item.id) === String(jogadorId));
    if (!jogador) return;
    const posicao = String(jogador.posicao || "").toUpperCase();
    const concorrentes = elenco.filter(
      (item) =>
        String(item.id) !== String(jogadorId) &&
        String(item.posicao || "").toUpperCase() === posicao,
    );

    jogador.statusElenco = status;
    if (status === "titular") {
      concorrentes.forEach((item) => {
        item.statusElenco = "reserva";
      });
      return;
    }

    if (!concorrentes.some((item) => item.statusElenco === "titular")) {
      concorrentes.sort(
        (a, b) =>
          (Number(b.pesoRanking) || 1) - (Number(a.pesoRanking) || 1),
      );
      if (concorrentes[0]) concorrentes[0].statusElenco = "titular";
    }
  }

  function criarReservasElenco(clube) {
    const base = hashIdentificador(clube.id);
    return POSICOES_RESERVAS_ELENCO.map((posicao, indice) => {
      const jogador = {
        id: `reserva:${clube.id}:${indice}`,
        nome: obterNomeFicticio(
          clube.id,
          POSICOES_ELENCO_LIGA.length + indice,
          estado.ano,
        ),
        posicao,
        clubeId: clube.id,
        idade: 18 + ((base + indice * 11 + Number(estado.ano)) % 18),
        pesoRanking: 1,
        statusElenco: "reserva",
      };
      jogador.pesoRanking =
        calcularMultiplicadorAuge(jogador.idade) *
        calcularMultiplicadorFormaTemporada(
          jogador.id,
          estado.ano,
          jogador.posicao,
        );
      return jogador;
    });
  }

  function criarElencoLiga(clube) {
    const base = hashIdentificador(clube.id);
    const elenco = POSICOES_ELENCO_LIGA.map((posicao, indice) => ({
      id: `liga:${estado.ano}:${clube.id}:${indice}`,
      nome: obterNomeFicticio(clube.id, indice, estado.ano),
      posicao,
      clubeId: clube.id,
      statusElenco: "titular",
      idade: Math.min(
        40,
        18 +
          ((base + indice * 7 + 2026) % 17) +
          Math.max(0, Number(estado.ano) - 2026),
      ),
      pesoRanking: 1,
    }));
    elenco.forEach((jogador) => {
      jogador.pesoRanking =
        calcularMultiplicadorAuge(jogador.idade) *
        calcularMultiplicadorFormaTemporada(
          jogador.id,
          estado.ano,
          jogador.posicao,
        );
    });
    elenco.push(...criarReservasElenco(clube));
    elenco.push(
        ...obterJogadoresReaisDoClube(clube.id, estado.ano).map((jogador) => ({
          ...jogador,
          statusElenco: "reserva",
        })),
    );
    return organizarElencoTitulares(elenco);
  }

  function gerarCalendarioEstatisticoNpc(clubes, partidas) {
    const posicoesBolaDeOuro = new Set([
      "CA",
      "PE",
      "PD",
      "ME",
      "MC",
      "MD",
    ]);
    const jogadores = (clubes || [])
      .flatMap((clube) => criarElencoLiga(clube))
      .filter(
        (jogador) =>
          String(jogador.id) !== String(estado.carreiraId) &&
          String(jogador.id).startsWith("real:") &&
          posicoesBolaDeOuro.has(String(jogador.posicao || "").toUpperCase()),
      )
      .sort(
        (a, b) =>
          (Number(b.pesoRanking) || 1) - (Number(a.pesoRanking) || 1) ||
          String(a.id).localeCompare(String(b.id)),
      )
      .slice(0, 30)
      .map(({ id, nome, posicao, clubeId, pesoRanking, overall, fatorPico }) => ({
        id,
        nome,
        posicao,
        clubeId,
        pesoRanking: Number(pesoRanking) || 1,
        overall: Number(overall) || 0,
        fatorPico: Number(fatorPico) || 0,
      }));

    const etapas = (partidas || []).map((partida, indice) => ({
      indice,
      competicao: partida.competicao || estado.liga,
      jogadores: jogadores.map((jogador) => {
        const posicao = String(jogador.posicao || "").toUpperCase();
        const peso = Math.max(
          0.7,
          Math.min(1.4, Math.sqrt(jogador.pesoRanking) / 2.2),
        );
        const fatorPico = Math.max(0, Number(jogador.fatorPico) || 0);
        const lambdaGols =
          ({ CA: 0.2, PE: 0.14, PD: 0.14, ME: 0.07, MC: 0.06, MD: 0.07 }[
            posicao
          ] || 0.015) * peso * (1 + fatorPico * 0.6);
        const lambdaAssistencias =
          ({ CA: 0.09, PE: 0.14, PD: 0.14, ME: 0.15, MC: 0.13, MD: 0.15 }[
            posicao
          ] || 0.035) * peso * (1 + fatorPico * 0.4);
        const sorteadorGols = criarSorteadorRanking(
          `${estado.ano}:${estado.liga}:${indice}:${jogador.id}:gols`,
        );
        const sorteadorAssistencias = criarSorteadorRanking(
          `${estado.ano}:${estado.liga}:${indice}:${jogador.id}:assistencias`,
        );
        return {
          id: jogador.id,
          gols: sortearPoissonRanking(lambdaGols, sorteadorGols),
          assistencias: sortearPoissonRanking(
            lambdaAssistencias,
            sorteadorAssistencias,
          ),
        };
      }),
    }));

    return {
      versao: 3,
      ano: Number(estado.ano),
      liga: estado.liga,
      jogadores,
      etapas,
    };
  }

  function obterEstatisticasCalendarioNpc(competicao = "global") {
    const calendario = estado?.calendarioEstatisticoNpc;
    if (
      calendario?.versao !== 3 ||
      Number(calendario.ano) !== Number(estado.ano) ||
      !Array.isArray(calendario.jogadores) ||
      !Array.isArray(calendario.etapas)
    ) {
      return new Map();
    }

    const etapasJogadas = calendario.etapas.filter((etapa) => {
      const partida = estado.partidas?.[etapa.indice];
      return (
        partida?.status === "concluido" || partida?.status === "concluida"
      );
    });
    const etapasConcluidas = etapasJogadas.filter(
      (etapa) =>
        competicao === "global" ||
        competicao === "clube" ||
        etapa.competicao === competicao,
    );
    const jogadoresCalendario = calendario.jogadores.filter(
      (jogador) =>
        competicao !== "clube" || String(jogador.clubeId) === String(estado.clubeId),
    );
    const totais = new Map(
      jogadoresCalendario.map((jogador) => [
        String(jogador.id),
        {
          ...jogador,
          gols: 0,
          assistencias: 0,
          jogos: Math.min(70, etapasConcluidas.length),
          jogosLiga: Math.min(
            70,
            etapasJogadas.filter((etapa) => etapa.competicao === estado.liga)
              .length,
          ),
        },
      ]),
    );
    etapasConcluidas.forEach((etapa) => {
      (etapa.jogadores || []).forEach((estatistica) => {
        const total = totais.get(String(estatistica.id));
        if (!total) return;
        total.gols += Math.max(0, Number(estatistica.gols) || 0);
        total.assistencias += Math.max(
          0,
          Number(estatistica.assistencias) || 0,
        );
      });
    });
    return totais;
  }

  function calcularMultiplicadorAuge(idade) {
    const idadeNumerica = Number(idade);
    const distanciaAuge = Math.abs(
      (Number.isFinite(idadeNumerica) ? idadeNumerica : 27) - 27,
    );
    return Math.max(0.55, 1.48 - Math.max(0, distanciaAuge - 2) * 0.08);
  }

  function calcularMultiplicadorFormaTemporada(id, ano, posicao) {
    const aleatorio = criarSorteadorRanking(
      `${id}:${ano}:forma:${posicao || ""}`,
    );
    const formaBase = (aleatorio() + aleatorio() + aleatorio()) / 3;
    const pico = aleatorio() > 0.84 ? 0.12 + aleatorio() * 0.12 : 0;
    return Math.max(0.72, Math.min(1.24, 0.88 + formaBase * 0.2 + pico));
  }

  function calcularPesoRankingReal(jogador, ano) {
    const pesoBase = Math.sqrt(Number(jogador.pesoRanking) || 1);
    const pesoIdade =
      pesoBase *
      calcularMultiplicadorAuge(Number(ano) - Number(jogador.anoNascimento));
    const fatorPico =
      typeof calcularFatorPicoJogador === "function"
        ? calcularFatorPicoJogador(jogador, ano)
        : 0;
    if (fatorPico <= 0) return pesoIdade;
    const pesoPico =
      (typeof obterPesoRankingPicoJogador === "function"
        ? obterPesoRankingPicoJogador(jogador)
        : Number(jogador.pesoRankingPico) || pesoBase * 1.8) *
      (typeof obterMultiplicadorTemporadaLendaria === "function"
        ? obterMultiplicadorTemporadaLendaria(jogador, ano)
        : 1);
    return Math.max(pesoIdade, pesoPico * fatorPico);
  }

  const CLUBES_GRANDES_PARA_TRANSFERENCIA = [
    "arsenal",
    "barcelona",
    "bayern-munich",
    "chelsea",
    "inter",
    "juventus",
    "liverpool",
    "manchester-city",
    "manchester-united",
    "milan",
    "paris-saint-germain",
    "real-madrid",
  ];

  function obterDuracaoPrimeiroContratoJogadorReal(
    jogadorReal,
    idade,
    idadeLimite,
  ) {
    const cadastro = JOGADORES_REAIS.find(
      (item) => item.id === jogadorReal?.id,
    );
    const anoInicio =
      Math.floor(Number(jogadorReal?.anoInicio)) ||
      Math.floor(Number(cadastro?.anoInicioProfissional));
    const periodos = Array.isArray(cadastro?.clubesHistoricos)
      ? cadastro.clubesHistoricos
      : [];
    const primeiro =
      periodos.find(
        (periodo) =>
          anoInicio >= Number(periodo.inicio) &&
          anoInicio <= Number(periodo.fim),
      ) || periodos[0];
    const anoFim = Math.floor(Number(primeiro?.fim));
    if (anoInicio && Number.isFinite(anoFim) && anoFim > anoInicio) {
      return Math.max(
        1,
        Math.min(
          obterLimiteDuracaoContrato(idade, idadeLimite),
          anoFim - anoInicio,
        ),
      );
    }
    return sortearDuracaoPrimeiroContrato(idade, idadeLimite);
  }

  function clubeJogadorRealNaTemporada(jogador, ano) {
    const anoAposentadoria = jogador.anoNascimento + jogador.idadeAposentadoria;
    const anoInicioProfissional =
      Number(jogador.anoInicioProfissional) || jogador.anoNascimento + 17;
    if (ano < anoInicioProfissional || ano > anoAposentadoria) return "";
    const clubeHistorico = jogador.clubesHistoricos?.find(
      (periodo) => ano >= periodo.inicio && ano <= periodo.fim,
    )?.clube;
    if (ano < 2026 || clubeHistorico) {
      return clubeHistorico || "";
    }

    let clubeId = jogador.clube;
    for (
      let anoTransferencia = 2027;
      anoTransferencia <= ano;
      anoTransferencia++
    ) {
      const sortear = criarSorteadorRanking(
        `${jogador.id}:${anoTransferencia}`,
      );
      const chanceTransferencia = Math.min(
        0.08,
        Math.max(0, Number(jogador.chanceTransferencia) || 0.06),
      );
      if (sortear() >= chanceTransferencia) continue;
      const destinos = [
        ...new Set([
          jogador.clube,
          ...(jogador.destinos || []),
          ...CLUBES_GRANDES_PARA_TRANSFERENCIA,
        ]),
      ].filter(
        (id) => id !== clubeId && CLUBES.some((clube) => clube.id === id),
      );
      if (destinos.length)
        clubeId = destinos[Math.floor(sortear() * destinos.length)];
    }
    return clubeId;
  }

  // Índice anual: antes, cada clube percorria JOGADORES_REAIS inteiro.
  // Ao montar o ranking mundial isso repetia o mesmo trabalho dezenas de vezes.
  const cacheJogadoresReaisPorAno = new Map();

  function obterDadosJogadoresReaisDaCarreira() {
    let carreira = null;
    try {
      carreira =
        typeof obterCarreiraAtual === "function" ? obterCarreiraAtual() : null;
    } catch {
      carreira = null;
    }
    const incluirEspeciais = carreira?.jogadoresEspeciais !== false;
    const jogadores =
      typeof filtrarJogadoresReaisEspeciais === "function"
        ? filtrarJogadoresReaisEspeciais(JOGADORES_REAIS, incluirEspeciais)
        : JOGADORES_REAIS;
    return {
      idControlado: carreira?.realPlayer?.id || "",
      incluirEspeciais,
      jogadores,
    };
  }

  function obterHistoricoPosicoesJogadorReal(jogador) {
    const cadastrado = Array.isArray(jogador?.historicoPosicoes)
      ? jogador.historicoPosicoes
      : Array.isArray(jogador?.trajetoriaPosicoes)
        ? jogador.trajetoriaPosicoes
        : [];
    if (cadastrado.length) return cadastrado;

    const posicaoInicial = String(
      jogador?.posicaoInicial || jogador?.posicao || "CA",
    ).toUpperCase();
    const idadeTransicao =
      posicaoInicial === "PE" || posicaoInicial === "PD"
        ? 33
        : posicaoInicial === "LE" || posicaoInicial === "LD"
          ? 34
          : 0;
    const anoNascimento = Number(jogador?.anoNascimento) || 0;
    const anoInicio = Number(jogador?.anoInicioProfissional) || anoNascimento + 17;
    if (!idadeTransicao || !anoNascimento) return [];

    const anoMudanca = anoNascimento + idadeTransicao;
    const posicaoNova =
      posicaoInicial === "PE" || posicaoInicial === "PD"
        ? "CA"
        : posicaoInicial === "LE"
          ? "ZCE"
          : "ZCD";
    if (anoMudanca <= anoInicio) return [];
    return [
      { posicao: posicaoInicial, anoInicio, anoFim: anoMudanca - 1 },
      { posicao: posicaoNova, anoInicio: anoMudanca, anoFim: null },
    ];
  }

  function obterPosicaoJogadorRealNaTemporada(jogador, ano) {
    const historico = obterHistoricoPosicoesJogadorReal(jogador);
    const registro = historico.find(
      (item) =>
        Number(ano) >= Number(item.anoInicio) &&
        (item.anoFim == null || Number(ano) <= Number(item.anoFim)),
    );
    return String(
      registro?.posicao || jogador?.posicaoAtual || jogador?.posicao || "CA",
    ).toUpperCase();
  }

  function registrarRecusaMudancaPosicao(carreira, chave) {
    if (!carreira?.realPlayer) return;
    const recusadas = Array.isArray(carreira.realPlayer.posicoesRecusadas)
      ? carreira.realPlayer.posicoesRecusadas
      : [];
    if (!recusadas.includes(chave)) {
      carreira.realPlayer.posicoesRecusadas = [...recusadas, chave].slice(-12);
    }
  }

  function aplicarMudancaPosicaoJogadorReal(carreira, novaPosicao, ano) {
    const posicao = normalizarPosicaoDetalhada(novaPosicao);
    if (!posicao) return;
    const posicaoAtual = normalizarPosicaoDetalhada(
      carreira.posicaoAtual || carreira.posicaoDetalhe || carreira.posicao,
    );
    const anoTemporada = Math.floor(Number(ano)) || 0;
    const historico = normalizarHistoricoPosicoes(
      carreira.historicoPosicoes,
    );
    const ultimo = historico[historico.length - 1];
    if (ultimo && ultimo.posicao === posicao) {
      ultimo.anoFim = null;
    } else if (anoTemporada) {
      if (ultimo)
        ultimo.anoFim = Math.max(ultimo.anoInicio, anoTemporada - 1);
      historico.push({ posicao, anoInicio: anoTemporada, anoFim: null });
    }
    carreira.posicaoInicial =
      normalizarPosicaoDetalhada(carreira.posicaoInicial) ||
      posicaoAtual ||
      posicao;
    carreira.posicaoAtual = posicao;
    carreira.posicaoDetalhe = posicao;
    carreira.posicao = obterNomePosicao(posicao);
    carreira.historicoPosicoes = historico;
    carreira.familiaridadePosicoes =
      carreira.familiaridadePosicoes &&
      typeof carreira.familiaridadePosicoes === "object"
        ? carreira.familiaridadePosicoes
        : {};
    if (!Number.isFinite(Number(carreira.familiaridadePosicoes[posicao]))) {
      carreira.familiaridadePosicoes[posicao] = 45;
    }
    carreira.familiaridadePosicao = Math.max(
      0,
      Math.min(
        100,
        Math.round(Number(carreira.familiaridadePosicoes[posicao]) || 45),
      ),
    );
  }

  async function resolverMudancaPosicaoJogadorReal(
    carreira,
    jogadorReal,
    ano,
    posicaoAtual,
  ) {
    const cadastro = JOGADORES_REAIS.find(
      (item) => item.id === jogadorReal?.id,
    );
    if (!cadastro) return posicaoAtual;
    const posicaoNova =
      typeof mapearPosicaoJogadorReal === "function"
        ? mapearPosicaoJogadorReal(
            obterPosicaoJogadorRealNaTemporada(cadastro, ano),
          )
        : "";
    if (!posicaoNova || posicaoNova === posicaoAtual) return posicaoAtual;
    const registro = obterHistoricoPosicoesJogadorReal(cadastro).find(
      (item) =>
        Number(ano) >= Number(item.anoInicio) &&
        (item.anoFim == null || Number(ano) <= Number(item.anoFim)),
    );
    const chave = `${Number(registro?.anoInicio) || Number(ano)}:${posicaoNova}`;
    const recusadas = Array.isArray(carreira.realPlayer?.posicoesRecusadas)
      ? carreira.realPlayer.posicoesRecusadas
      : [];
    if (recusadas.includes(chave)) return posicaoAtual;
    const aceitou = simulandoCarreira
      ? true
      : typeof perguntarMudancaPosicao === "function"
        ? await perguntarMudancaPosicao(
            jogadorReal.nome,
            posicaoAtual,
            posicaoNova,
            Number(ano),
          )
        : window.confirm(
            `${jogadorReal.nome} passou a atuar como ${obterNomePosicao(posicaoNova)} (antes: ${obterNomePosicao(posicaoAtual)}). Aceitar a mudança?`,
          );
    if (!aceitou) {
      registrarRecusaMudancaPosicao(carreira, chave);
      return posicaoAtual;
    }
    aplicarMudancaPosicaoJogadorReal(carreira, posicaoNova, ano);
    if (!simulandoCarreira && typeof informar === "function") {
      informar(
        `${jogadorReal.nome} mudou de posição: agora atua como ${obterNomePosicao(posicaoNova)}.`,
      );
    }
    return posicaoNova;
  }

  function obterJogadoresReaisDoClube(clubeId, ano) {
    const anoNumerico = Number(ano);
    const {
      idControlado,
      incluirEspeciais,
      jogadores: jogadoresReais,
    } = obterDadosJogadoresReaisDaCarreira();
    const chaveCache = `${anoNumerico}:${idControlado}:${incluirEspeciais}`;
    let indiceAno = cacheJogadoresReaisPorAno.get(chaveCache);

    if (!indiceAno) {
      const porNome = new Map();
      jogadoresReais.forEach((jogador) => {
        if (jogador.id === idControlado) return;
        const clubeTemporada = clubeJogadorRealNaTemporada(
          jogador,
          anoNumerico,
        );
        if (!clubeTemporada) return;
        const nomeNormalizado = String(jogador.nome || "")
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .toLocaleLowerCase("pt-BR")
          .replace(/[^a-z0-9]+/g, " ")
          .trim();
        const existente = porNome.get(nomeNormalizado);
        const preferirCadastroAtual =
          anoNumerico >= 2026 && !jogador.clubesHistoricos;
        if (
          !existente ||
          (preferirCadastroAtual && existente.jogador.clubesHistoricos)
        ) {
          porNome.set(nomeNormalizado, {
            jogador,
            clubeId: clubeTemporada,
          });
        }
      });

      indiceAno = new Map();
      porNome.forEach(({ jogador, clubeId: clubeTemporada }) => {
        if (!indiceAno.has(clubeTemporada)) indiceAno.set(clubeTemporada, []);
        const posicao = obterPosicaoJogadorRealNaTemporada(
          jogador,
          anoNumerico,
        );
        indiceAno.get(clubeTemporada).push({
          id: `real:${jogador.id}`,
          nome: jogador.nome,
          posicao,
          camisa: jogador.camisa,
          nacionalidade:
            jogador.nacionalidade ||
            jogador.selecao?.[0]?.selecao ||
            "",
          clubeId: clubeTemporada,
          idade: anoNumerico - jogador.anoNascimento,
          pesoRanking:
            calcularPesoRankingReal(jogador, anoNumerico) *
            calcularMultiplicadorFormaTemporada(
              `real:${jogador.id}`,
              anoNumerico,
              posicao,
            ),
          fatorPico: Math.min(
            1.5,
            (typeof calcularFatorPicoJogador === "function"
              ? calcularFatorPicoJogador(jogador, anoNumerico)
              : 0) *
              (typeof obterMultiplicadorTemporadaLendaria === "function"
                ? obterMultiplicadorTemporadaLendaria(jogador, anoNumerico)
                : 1),
          ),
        });
      });

      cacheJogadoresReaisPorAno.set(chaveCache, indiceAno);
      // Evita acumular índices de muitos anos em carreiras longas.
      while (cacheJogadoresReaisPorAno.size > 2) {
        cacheJogadoresReaisPorAno.delete(
          cacheJogadoresReaisPorAno.keys().next().value,
        );
      }
    }

    return indiceAno.get(clubeId) || [];
  }

  function obterJogadoresReaisDaSelecao(selecaoId, ano, jogadorUsuario = null) {
    const anoAtual = Number(ano);
    const porNome = new Map();
    const { idControlado, jogadores: jogadoresReais } =
      obterDadosJogadoresReaisDaCarreira();
    jogadoresReais.forEach((jogador) => {
      if (jogador.id === idControlado) return;
      const periodo = (jogador.selecao || []).find(
        (item) =>
          item.selecao === selecaoId &&
          anoAtual >= item.inicio &&
          anoAtual <= item.fim,
      );
      const anoProfissional =
        Number(jogador.anoInicioProfissional) ||
        Number(jogador.anoNascimento) + 17;
      const idade = anoAtual - Number(jogador.anoNascimento);
      if (
        !periodo ||
        anoAtual < anoProfissional ||
        idade > Number(jogador.idadeAposentadoria)
      ) return;
      const nomeNormalizado = String(jogador.nome || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLocaleLowerCase("pt-BR")
        .replace(/[^a-z0-9]+/g, " ")
        .trim();
      const anterior = porNome.get(nomeNormalizado);
      if (
        !anterior ||
        calcularPesoRankingReal(jogador, anoAtual) >
          calcularPesoRankingReal(anterior, anoAtual)
      )
        porNome.set(nomeNormalizado, jogador);
    });
    const jogadores = [...porNome.values()].map((jogador) => {
      const sorteador = criarSorteadorRanking(
        `selecao:${selecaoId}:${jogador.id}:${anoAtual}`,
      );
      const posicao = obterPosicaoJogadorRealNaTemporada(jogador, anoAtual);
      const peso = calcularPesoRankingReal(jogador, anoAtual);
      const jogos = 2 + Math.floor(sorteador() * Math.min(11, 5 + peso));
      const fatorGols = ["CA", "PE", "PD"].includes(posicao)
        ? 0.27
        : ["ME", "MC", "MD"].includes(posicao)
          ? 0.09
          : 0.015;
      const gols = Array.from({ length: jogos }, () =>
        sorteador() < fatorGols * Math.min(1.6, 0.8 + peso / 8),
      ).filter(Boolean).length;
      const assistencias = Array.from({ length: jogos }, () =>
        sorteador() < (posicao === "GOL" ? 0.005 : 0.12),
      ).filter(Boolean).length;
      return {
        id: `real:${jogador.id}`,
        nome: jogador.nome,
        posicao,
        camisa: jogador.camisa,
        idade,
        nacionalidade: selecaoId,
        jogos,
        gols,
        assistencias,
        pesoRanking: peso,
        real: true,
      };
    });
    if (jogadorUsuario) jogadores.push(jogadorUsuario);
    jogadores.sort(
      (a, b) =>
        b.pesoRanking - a.pesoRanking || a.nome.localeCompare(b.nome, "pt-BR"),
    );

    // Completa uma escalação de 11 quando o histórico real da seleção não
    // cobre jogadores suficientes naquele ano. O sorteio usa uma semente por
    // seleção/temporada para manter nomes e estatísticas estáveis ao reabrir.
    const contarPosicoes = () => jogadores.reduce((contagem, jogador) => {
      const posicao = String(jogador.posicao || "").toUpperCase();
      contagem[posicao] = (contagem[posicao] || 0) + 1;
      return contagem;
    }, {});
    while (
      jogadores.length < POSICOES_ELENCO_LIGA.length ||
      POSICOES_ELENCO_LIGA.some((posicao) => !jogadores.some(
        (jogador) => String(jogador.posicao || "").toUpperCase() === posicao,
      ))
    ) {
      const posicoesAtuais = contarPosicoes();
      const posicao = POSICOES_ELENCO_LIGA.find(
        (nome) => !posicoesAtuais[nome],
      ) || POSICOES_ELENCO_LIGA[jogadores.length % POSICOES_ELENCO_LIGA.length];
      const indice = jogadores.length - porNome.size;
      const sorteador = criarSorteadorRanking(
        `selecao-ficticio:${selecaoId}:${anoAtual}:${indice}`,
      );
      const jogos = 3 + Math.floor(sorteador() * 9);
      const fatorGols = ["CA", "PE", "PD"].includes(posicao)
        ? 0.25
        : ["ME", "MC", "MD"].includes(posicao)
          ? 0.08
          : 0.01;
      const gols = Array.from({ length: jogos }, () =>
        sorteador() < fatorGols,
      ).filter(Boolean).length;
      const assistencias = Array.from({ length: jogos }, () =>
        sorteador() < (posicao === "GOL" ? 0.005 : 0.11),
      ).filter(Boolean).length;
      jogadores.push({
        id: `selecao-ficticio:${selecaoId}:${anoAtual}:${indice}`,
        nome: obterNomeFicticio(selecaoId, indice, anoAtual),
        posicao,
        nacionalidade: selecaoId,
        jogos,
        gols,
        assistencias,
        pesoRanking: 0,
        real: false,
      });
    }

    // Escala os 11 titulares na ordem da formação; jogadores excedentes na
    // mesma posição permanecem no elenco para serem listados como reservas.
    const restantes = [...jogadores];
    const titulares = POSICOES_ELENCO_LIGA.map((posicao) => {
      const candidatos = restantes
        .map((jogador, indice) => ({ jogador, indice }))
        .filter(({ jogador }) =>
          String(jogador.posicao || "").toUpperCase() === posicao,
        )
        .sort((a, b) => {
          const scoreA =
            (Number(a.jogador.pesoRanking) || 0) * 10 +
            (Number(a.jogador.gols) || 0) * 2 +
            (Number(a.jogador.assistencias) || 0) * 1.5 +
            (Number(a.jogador.jogos) || 0) * 0.25;
          const scoreB =
            (Number(b.jogador.pesoRanking) || 0) * 10 +
            (Number(b.jogador.gols) || 0) * 2 +
            (Number(b.jogador.assistencias) || 0) * 1.5 +
            (Number(b.jogador.jogos) || 0) * 0.25;
          return scoreB - scoreA;
        });
      if (!candidatos.length) return null;
      const escolhido = candidatos[0];
      restantes.splice(escolhido.indice, 1);
      return escolhido.jogador;
    }).filter(Boolean);
    restantes.sort(
      (a, b) =>
        b.pesoRanking - a.pesoRanking || a.nome.localeCompare(b.nome, "pt-BR"),
    );
    const elenco = [...titulares, ...restantes];
    const jogadoresPorId = new Map(
      elenco.map((jogador) => [String(jogador.id), jogador]),
    );
    const idsUsuario = new Set([
      String(estado?.carreiraId || ""),
      `usuario:${estado?.carreiraId || "carreira"}`,
    ]);
    const obterJogadorDoElenco = (id, nome, posicao) => {
      if (!id || idsUsuario.has(String(id))) return null;
      const chave = String(id);
      let jogador = jogadoresPorId.get(chave);
      if (!jogador) {
        jogador = {
          id,
          nome: nome || "Jogador",
          posicao: String(posicao || "CA").toUpperCase(),
          jogos: 0,
          gols: 0,
          assistencias: 0,
          pesoRanking: 0,
          real: false,
        };
        jogadoresPorId.set(chave, jogador);
        elenco.push(jogador);
      }
      return jogador;
    };
    (estado?.partidas || []).forEach((partida) => {
      if (partida.status !== "concluida" && partida.status !== "concluido")
        return;
      const casaId = partida.casaId || partida.clubeCasaId;
      const foraId = partida.foraId || partida.clubeForaId;
      if (
        String(casaId) !== String(selecaoId) &&
        String(foraId) !== String(selecaoId)
      ) return;

      (partida.jogadoresParticipantes || []).forEach((participante) => {
        if (String(participante.clubeId) !== String(selecaoId)) return;
        const jogador = jogadoresPorId.get(String(participante.id));
        if (jogador && !idsUsuario.has(String(participante.id))) jogador.jogos++;
      });
      (partida.eventosIndividuais || []).forEach((evento) => {
        const clubeEventoId =
          evento.clubeId ||
          (evento.lado === "casa" ? casaId : evento.lado === "fora" ? foraId : "");
        if (String(clubeEventoId) !== String(selecaoId)) return;
        const autor = obterJogadorDoElenco(
          evento.autorId,
          evento.autorNome,
          evento.autorPosicao,
        );
        if (autor) autor.gols++;
        const assistente = obterJogadorDoElenco(
          evento.assistenteId,
          evento.assistenteNome,
          evento.assistentePosicao,
        );
        if (assistente) assistente.assistencias++;
      });
    });
    return elenco;
  }

  function chaveIdentidadeRanking(jogadorId, nome) {
    const id = String(jogadorId || "").trim();
    if (id.startsWith("real:")) return `id:${id}`;
    if (id) return `id:${id}`;
    return String(nome || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLocaleLowerCase("pt-BR")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  }

  const anoElencosPreparadosPorEstado = new WeakMap();

  function obterCamisaUsuario() {
    const n = Number(estado?.camisa);
    if (Number.isInteger(n) && n >= 1 && n <= 99) return n;
    try {
      const c =
        typeof obterCarreiraAtual === "function" ? obterCarreiraAtual() : null;
      const m = Number(c?.camisa);
      if (Number.isInteger(m) && m >= 1 && m <= 99) return m;
      if (c && typeof obterTemporadasDaCarreira === "function") {
        const temporadas = obterTemporadasDaCarreira(c);
        for (let i = temporadas.length - 1; i >= 0; i--) {
          const t = Number(temporadas[i]?.contrato?.camisa);
          if (Number.isInteger(t) && t >= 1 && t <= 99) return t;
        }
      }
    } catch {}
    return 0;
  }

  function prepararElencosLiga(clubesSolicitados = null) {
    if (!estado || !estado.clubeId || !titularidadeProfissionalAtiva(estado.clubeId))
      return;

    estado.elencosLiga ||= {};
    const camisaUsuario = obterCamisaUsuario();
    let controle = anoElencosPreparadosPorEstado.get(estado);
    if (!controle || controle.ano !== Number(estado.ano)) {
      controle = { ano: Number(estado.ano), clubes: new Set() };
      anoElencosPreparadosPorEstado.set(estado, controle);
    }

    // Preparar somente os clubes envolvidos na partida atual. A versão anterior
    // montava todos os elencos da liga na primeira partida da temporada.
    const idsSolicitados = Array.isArray(clubesSolicitados)
      ? clubesSolicitados
      : [estado.clubeId];
    const ids = [...new Set(idsSolicitados.filter(Boolean))];

    ids.forEach((clubeId) => {
      if (!titularidadeProfissionalAtiva(clubeId) || controle.clubes.has(String(clubeId)))
        return;
      const clube = obterClube(clubeId) || { id: clubeId };
      if (!Array.isArray(estado.elencosLiga[clubeId]) || !estado.elencosLiga[clubeId].length) {
        estado.elencosLiga[clubeId] = criarElencoLiga(clube);
      } else {
        estado.elencosLiga[clubeId] = estado.elencosLiga[clubeId]
          .filter((jogador) => !String(jogador.id).startsWith("real:"))
          .concat(
            obterJogadoresReaisDoClube(clubeId, estado.ano).map((jogador) => ({
              ...jogador,
              statusElenco: "reserva",
            })),
          );
        const idsExistentes = new Set(estado.elencosLiga[clubeId].map((jogador) => jogador.id));
        criarReservasElenco(clube).forEach((jogador) => {
          if (!idsExistentes.has(jogador.id)) estado.elencosLiga[clubeId].push(jogador);
        });
      }

      estado.elencosLiga[clubeId].forEach((jogador, indice) => {
        const id = String(jogador.id || "");
        if (id.startsWith("liga:")) {
          const indiceOriginal = Number(id.split(":").at(-1));
          jogador.nome = obterNomeFicticio(
            clubeId,
            Number.isInteger(indiceOriginal) ? indiceOriginal : indice,
            estado.ano,
          );
        } else if (id.startsWith("reserva:")) {
          jogador.nome = obterNomeFicticio(
            clubeId,
            POSICOES_ELENCO_LIGA.length + Number(id.split(":").at(-1)),
            estado.ano,
          );
          jogador.statusElenco = "reserva";
        }
      });
      organizarElencoTitulares(estado.elencosLiga[clubeId]);
      atribuirNumerosCamisa(
        estado.elencosLiga[clubeId],
        camisaUsuario ? [camisaUsuario] : [],
      );
      controle.clubes.add(String(clubeId));
    });

    const elencoMeuClube = estado.elencosLiga[estado.clubeId];
    if (!elencoMeuClube || !estado.carreiraId) return;
    let jogador = elencoMeuClube.find(
      (item) => String(item.id) === String(estado.carreiraId),
    );
    if (!jogador) {
      jogador = {
        id: estado.carreiraId,
        posicao: String(estado.posicao || "CA").toUpperCase(),
        clubeId: estado.clubeId,
        statusElenco: "reserva",
        bonusTitularidade: 0,
        aparicoesTitularidade: 0,
      };
      elencoMeuClube.push(jogador);
    }
    jogador.nome = estado.nome || jogador.nome || "Jogador";
    jogador.posicao = String(estado.posicao || jogador.posicao || "CA").toUpperCase();
    jogador.nacionalidade = estado.nacionalidade || jogador.nacionalidade || "";
    if (camisaUsuario) jogador.camisa = [camisaUsuario];
    jogador.clubeId = estado.clubeId;
    jogador.statusElenco ||= "reserva";
    jogador.bonusTitularidade = Math.max(0, Number(jogador.bonusTitularidade) || 0);
    jogador.aparicoesTitularidade = Math.max(0, Number(jogador.aparicoesTitularidade) || 0);
    definirStatusElencoJogador(estado.clubeId, estado.carreiraId, jogador.statusElenco);
  }

  function escolherJogadorLiga(jogadores, pesos) {
    const pesoTotal = jogadores.reduce(
      (total, jogador) =>
        total +
        (pesos[jogador.posicao] || 1) * (Number(jogador.pesoRanking) || 1),
      0,
    );
    let sorteio = Math.random() * pesoTotal;
    return (
      jogadores.find((jogador) => {
        sorteio -=
          (pesos[jogador.posicao] || 1) * (Number(jogador.pesoRanking) || 1);
        return sorteio < 0;
      }) || jogadores[jogadores.length - 1]
    );
  }

  function agruparMinutosGols(minutosGols, golsCasa, golsFora) {
    const minutosPorLado = { casa: [], fora: [] };
    if (Array.isArray(minutosGols)) {
      minutosGols.forEach((gol) => {
        if (gol?.lado === "casa" || gol?.lado === "fora")
          minutosPorLado[gol.lado].push(Number(gol.minuto));
      });
    }

    ["casa", "fora"].forEach((lado) => {
      const gols = lado === "casa" ? golsCasa : golsFora;
      const minutos = minutosPorLado[lado]
        .map((minuto) => Math.floor(minuto))
        .filter((minuto) => Number.isFinite(minuto) && minuto >= 1 && minuto <= 90)
        .slice(0, gols);
      while (minutos.length < gols)
        minutos.push(1 + Math.floor(Math.random() * 90));
      minutos.sort((a, b) => a - b);
      minutosPorLado[lado] = minutos;
    });
    return minutosPorLado;
  }

  function gerarEventosIndividuaisLiga(
    partidaId,
    casaId,
    foraId,
    golsCasa,
    golsFora,
    opcoes = {},
  ) {
    if (
      estado?.modoSimulacaoTemporada === "coletiva" &&
      opcoes.partida
    ) {
      const partidaColetiva = opcoes.partida;
      partidaColetiva.casaId ||= casaId;
      partidaColetiva.foraId ||= foraId;
      partidaColetiva.eventosIndividuais = [];
      partidaColetiva.jogadoresParticipantes = [];
      partidaColetiva.estatisticasColetivasPendentes = !estado.simulacaoRapida;
      partidaColetiva.estatisticasColetivasProcessadas = !!estado.simulacaoRapida;
      partidaColetiva.estatisticasJogadorTemporarias = estado.simulacaoRapida
        ? null
        : {
            id: opcoes.jogadorId ?? estado.carreiraId,
            nome: opcoes.nomeJogador || estado.nome || "Jogador",
            posicao: String(estado.posicao || "CA").toUpperCase(),
            clubeId: opcoes.clubeJogadorId ?? estado.clubeId,
            participou: !!opcoes.jogadorParticipou,
            gols: Math.max(0, Math.floor(Number(opcoes.golsJogador) || 0)),
            assistencias: Math.max(
              0,
              Math.floor(Number(opcoes.assistenciasJogador) || 0),
            ),
          };
      return [];
    }
    estado.elencosLiga ||= {};
    const jogadorId = opcoes.jogadorId ?? estado.carreiraId;
    const clubeJogadorId = opcoes.clubeJogadorId ?? estado.clubeId;
    const nomeJogador = opcoes.nomeJogador || estado.nome;
    prepararElencosLiga([casaId, foraId, clubeJogadorId]);
    const eventos = [];
    const pesosGols = {
      GOL: 0.01,
      ZCE: 0.18,
      ZCD: 0.18,
      LE: 0.28,
      LD: 0.28,
      ME: 0.8,
      MC: 0.7,
      MD: 0.8,
      PE: 2.2,
      CA: 3.2,
      PD: 2.2,
    };
    const pesosAssistencias = {
      GOL: 0.05,
      ZCE: 0.25,
      ZCD: 0.25,
      LE: 0.65,
      LD: 0.65,
      ME: 2.6,
      MC: 2.2,
      MD: 2.6,
      PE: 1.8,
      CA: 0.7,
      PD: 1.8,
    };
    const pesosEscalacao = Object.fromEntries(
      POSICOES_ELENCO_LIGA.map((posicao) => [posicao, 1]),
    );
    const participantes = [];
    const times = [
      { lado: "casa", clubeId: casaId, gols: golsCasa },
      { lado: "fora", clubeId: foraId, gols: golsFora },
    ];

    times.forEach((time) => {
      const ehSelecao =
        typeof SELECOES !== "undefined" &&
        SELECOES.some((selecao) => selecao.id === time.clubeId);
      const jogadorUsuarioSelecao =
        ehSelecao &&
        time.clubeId === clubeJogadorId &&
        opcoes.jogadorParticipou
          ? {
              id: jogadorId,
              nome: nomeJogador || "Jogador",
              posicao: String(
                estado.posicaoSelecao ||
                estado.posicao ||
                "CA",
              ).toUpperCase(),
              nacionalidade: estado.nacionalidade || "",
              clubeId: time.clubeId,
              pesoRanking: Math.max(1, (Number(estado.overall) || 50) / 10),
              usuario: true,
            }
          : null;
      const elenco = ehSelecao
        ? obterJogadoresReaisDaSelecao(
            time.clubeId,
            estado.ano,
            jogadorUsuarioSelecao,
          ).map((jogador, indice) => ({
            ...jogador,
            clubeId: time.clubeId,
            statusElenco:
              indice < POSICOES_ELENCO_LIGA.length ? "titular" : "reserva",
          }))
        : estado.elencosLiga[time.clubeId] ||
          (estado.elencosLiga[time.clubeId] = criarElencoLiga(
            obterClube(time.clubeId) || { id: time.clubeId },
          ));
      let jogadorDoUsuario =
        time.clubeId === clubeJogadorId
          ? elenco.find(
              (jogador) => String(jogador.id) === String(jogadorId),
            )
          : null;
      if (
        !ehSelecao &&
        time.clubeId === clubeJogadorId &&
        opcoes.jogadorParticipou &&
        !jogadorDoUsuario
      ) {
        const posicao = String(estado.posicao || "CA").toUpperCase();
        jogadorDoUsuario = {
          id: jogadorId,
          nome: nomeJogador || "Jogador",
          posicao,
          clubeId: time.clubeId,
        };
        elenco.push(jogadorDoUsuario);
      }
      const podeJogar = jogadorDoUsuario && opcoes.jogadorParticipou;
      let escalacao;
      if (ehSelecao) {
        const restantes = [...elenco];
        escalacao = POSICOES_ELENCO_LIGA.map((posicao) => {
          const candidatos = restantes
            .map((jogador, indice) => ({ jogador, indice }))
            .filter(({ jogador }) =>
              String(jogador.posicao || "").toUpperCase() === posicao,
            )
            .sort((a, b) => {
              const scoreA =
                (Number(a.jogador.pesoRanking) || 0) * 10 +
                (Number(a.jogador.gols) || 0) * 2 +
                (Number(a.jogador.assistencias) || 0) * 1.5 +
                (Number(a.jogador.jogos) || 0) * 0.25;
              const scoreB =
                (Number(b.jogador.pesoRanking) || 0) * 10 +
                (Number(b.jogador.gols) || 0) * 2 +
                (Number(b.jogador.assistencias) || 0) * 1.5 +
                (Number(b.jogador.jogos) || 0) * 0.25;
              return scoreB - scoreA;
            });
          if (!candidatos.length) return null;
          const escolhido = candidatos[0];
          restantes.splice(escolhido.indice, 1);
          return escolhido.jogador;
        }).filter(Boolean);
      } else if (titularidadeProfissionalAtiva(time.clubeId)) {
        escalacao = obterEscalacaoTatica(
          podeJogar
            ? elenco
            : elenco.filter(
                (jogador) => String(jogador.id) !== String(jogadorId),
              ),
          time.clubeId,
        ).escalacao
          .map((vaga) => vaga.jogador)
          .filter(Boolean);
      } else {
        const jogadores = elenco.filter(
          (jogador) =>
            String(jogador.id) !== String(jogadorId) &&
            jogador.statusElenco === "titular",
        );
        const elegiveis = jogadores.length ? jogadores : elenco;
        escalacao = POSICOES_ELENCO_LIGA.map((posicao) => {
          const porPosicao = elegiveis.filter(
            (jogador) =>
              String(jogador.posicao || "").toUpperCase() === posicao,
          );
          return porPosicao.length
            ? escolherJogadorLiga(porPosicao, pesosEscalacao)
            : null;
        }).filter(Boolean);
        if (podeJogar) {
          const indicePosicao = escalacao.findIndex(
            (jogador) => jogador.posicao === jogadorDoUsuario.posicao,
          );
          if (indicePosicao >= 0) escalacao[indicePosicao] = jogadorDoUsuario;
          else escalacao.push(jogadorDoUsuario);
        }
      }
      escalacao.forEach((jogador) => {
        const sorteadorAcoes = criarSorteadorRanking(
          `${partidaId}:${jogador.id}:acoes`,
        );
        const posicao = String(jogador.posicao || "").toUpperCase();
        participantes.push({
          id: jogador.id,
          nome: jogador.nome,
          posicao: jogador.posicao,
          clubeId: jogador.clubeId || time.clubeId,
          desarmes: ["ZCE", "ZCD", "LE", "LD"].includes(posicao)
            ? sortearPoissonRanking(1.7, sorteadorAcoes)
            : ["ME", "MC", "MD"].includes(posicao)
              ? sortearPoissonRanking(0.9, sorteadorAcoes)
              : ["PE", "CA", "PD"].includes(posicao)
                ? sortearPoissonRanking(0.35, sorteadorAcoes)
                : 0,
          defesas:
            posicao === "GOL" ? sortearPoissonRanking(2.2, sorteadorAcoes) : 0,
        });
      });
      const goleadoresAleatorios = escalacao.filter(
        (jogador) => String(jogador.id) !== String(estado.carreiraId),
      );
      const gols = Math.max(0, Math.floor(Number(time.gols) || 0));
      const golsForcadosUsuario = podeJogar
        ? Math.min(
            gols,
            Math.max(0, Math.floor(Number(opcoes.golsJogador) || 0)),
          )
        : 0;
      const golsTime = [];

      for (let indice = 0; indice < gols; indice++) {
        const autor =
          indice < golsForcadosUsuario && jogadorDoUsuario
            ? jogadorDoUsuario
            : escolherJogadorLiga(goleadoresAleatorios, pesosGols);
        if (!autor) continue;
        golsTime.push({
          id: `${partidaId}:${time.lado}:${indice + 1}`,
          partidaId,
          clubeId: time.clubeId,
          lado: time.lado,
          minuto:
            Number(opcoes.minutosGols?.[time.lado]?.[indice]) ||
            1 + Math.floor(Math.random() * 90),
          autorId: autor.id,
          autorNome: autor.nome,
          autorPosicao: autor.posicao,
          assistenteId: null,
          assistenteNome: null,
          assistentePosicao: null,
        });
      }

      let assistenciasForcadasUsuario = podeJogar
        ? Math.max(0, Math.floor(Number(opcoes.assistenciasJogador) || 0))
        : 0;
      golsTime.forEach((gol) => {
        const podeAssistir = escalacao.filter(
          (jogador) => jogador.id !== gol.autorId,
        );
        if (!podeAssistir.length) return;
        const assistentesAleatorios = podeAssistir.filter(
          (jogador) => jogador.id !== estado.carreiraId,
        );
        let assistente = null;
        if (
          assistenciasForcadasUsuario > 0 &&
          jogadorDoUsuario &&
          gol.autorId !== jogadorDoUsuario.id
        ) {
          assistente = jogadorDoUsuario;
          assistenciasForcadasUsuario--;
        } else if (Math.random() < 0.68) {
          assistente = escolherJogadorLiga(
            assistentesAleatorios.length ? assistentesAleatorios : podeAssistir,
            pesosAssistencias,
          );
        }
        if (assistente) {
          gol.assistenteId = assistente.id;
          gol.assistenteNome = assistente.nome;
          gol.assistentePosicao = assistente.posicao;
        }
      });
      eventos.push(...golsTime);
    });
    if (opcoes.partida && typeof opcoes.partida === "object") {
      opcoes.partida.jogadoresParticipantes = participantes;
    }

    return eventos;
  }

  function obterRankingsLiga() {
    return obterRankingsCompeticao(estado?.liga || "");
  }

  function criarSorteadorRanking(seedTexto) {
    let seed = hashIdentificador(seedTexto) || 1;
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function sortearPoissonRanking(lambda, aleatorio) {
    const limite = Math.exp(-Math.max(0, lambda));
    let produto = 1;
    let quantidade = 0;
    do {
      quantidade++;
      produto *= aleatorio();
    } while (produto > limite && quantidade < 12);
    return quantidade - 1;
  }

  function limitarNumeroRanking(valor, minimo, maximo) {
    return Math.max(minimo, Math.min(maximo, Number(valor) || 0));
  }

  function escolherComPesoRanking(jogadores, obterPeso, aleatorio, excluidos = null) {
    if (!jogadores.length) return null;
    let total = 0;
    for (const jogador of jogadores) {
      if (excluidos && excluidos.has(String(jogador.id))) continue;
      total += Math.max(0.001, obterPeso(jogador));
    }
    if (!total) return null;
    let sorteio = aleatorio() * total;
    for (let indice = 0; indice < jogadores.length; indice++) {
      const jogador = jogadores[indice];
      if (excluidos && excluidos.has(String(jogador.id))) continue;
      sorteio -= Math.max(0.001, obterPeso(jogador));
      if (sorteio <= 0) return jogadores[indice];
    }
    for (let indice = jogadores.length - 1; indice >= 0; indice--) {
      const jogador = jogadores[indice];
      if (!excluidos || !excluidos.has(String(jogador.id))) return jogador;
    }
    return null;
  }

  function obterPesoQualidadeNpc(jogador) {
    const peso = Math.max(0.5, Number(jogador.pesoRanking) || 1);
    return limitarNumeroRanking(0.9 + Math.log2(peso) * 0.12, 0.78, 1.42);
  }

  function obterForcaRelativaNpc(clube, mediaForca) {
    const forca = clube ? forcaClube(clube) : 65;
    return limitarNumeroRanking(1 + (forca - mediaForca) * 0.008, 0.78, 1.22);
  }

  function simularPartidaNpc(
    mandante,
    visitante,
    rodada,
    ano,
    estatisticasPorClube,
    mediaForca,
  ) {
    // O ranking das outras ligas precisa apenas do desempenho coletivo durante
    // a amostra de jogos. Nenhum elenco ou escalação é montado nesta etapa.
    const sorteador = criarSorteadorRanking(
      `${ano}:${mandante.liga || ""}:${rodada}:${mandante.id}:${visitante.id}:placar`,
    );
    const fatorCasa = obterForcaRelativaNpc(mandante, mediaForca);
    const fatorFora = obterForcaRelativaNpc(visitante, mediaForca);
    const equilibrio = limitarNumeroRanking(fatorCasa / fatorFora, 0.78, 1.28);
    const golsCasa = Math.min(
      7,
      sortearPoissonRanking(1.42 * 1.07 * equilibrio, sorteador),
    );
    const golsFora = Math.min(
      7,
      sortearPoissonRanking(1.16 / equilibrio, sorteador),
    );

    const registrarDesempenho = (clube, golsFeitos, golsSofridos, lado) => {
      if (!estatisticasPorClube.has(clube.id)) {
        estatisticasPorClube.set(clube.id, {
          gols: 0,
          golsSofridos: 0,
          jogos: 0,
          vitorias: 0,
          jogosSemSofrer: 0,
          desarmes: 0,
          defesas: 0,
        });
      }
      const resumo = estatisticasPorClube.get(clube.id);
      resumo.gols += golsFeitos;
      resumo.golsSofridos += golsSofridos;
      resumo.jogos++;
      if (golsFeitos > golsSofridos) resumo.vitorias++;
      if (golsSofridos === 0) resumo.jogosSemSofrer++;

      const sorteadorAcoes = criarSorteadorRanking(
        `${ano}:${rodada}:${clube.id}:${lado}:acoes-coletivas`,
      );
      resumo.desarmes += sortearPoissonRanking(5.2, sorteadorAcoes);
      resumo.defesas += Math.max(
        0,
        sortearPoissonRanking(3.1 + golsSofridos * 0.75, sorteadorAcoes) - golsSofridos,
      );
    };

    registrarDesempenho(mandante, golsCasa, golsFora, "casa");
    registrarDesempenho(visitante, golsFora, golsCasa, "fora");
  }

  // A simulação em lote registra somente placares. Os atletas são escolhidos
  // uma única vez, no fechamento da temporada, sem montar escalações por jogo.
  function obterChavePartidaDistribuicao(partida) {
    const casaId = partida.casaId || partida.clubeCasaId || (partida.casa ? estado?.clubeId : partida.adversarioId) || "";
    const foraId = partida.foraId || partida.clubeForaId || (partida.casa ? partida.adversarioId : estado?.clubeId) || "";
    const competicao = partida.torneioId || partida.competicao || estado?.liga || "competicao";
    const ehLiga =
      partida.tipo === "liga" ||
      partida.competicao === estado?.liga ||
      (!partida.tipo && !partida.competicao && !!casaId && !!foraId);
    if (ehLiga) return `liga:${estado?.ano}:${competicao}:${casaId}:${foraId}`;
    return `jogo:${partida.id || `${estado?.ano}:${competicao}:${partida.tipo || ""}:${partida.fase || ""}:${partida.numero ?? partida.rodadaGrupo ?? partida.rodadaLiga ?? ""}:${casaId}:${foraId}`}`;
  }

  function obterJogadoresPosicaoDistribuicao(clubeId, posicao) {
    estado.jogadoresDistribuicaoColetiva ||= {};
    const chave = `${estado.ano}:${clubeId}:${posicao}:candidatos`;
    const cache = estado.jogadoresDistribuicaoColetiva[chave];
    if (Array.isArray(cache)) return cache;

    const registrados = estado.elencosLiga?.[clubeId] || [];
    const reais = obterJogadoresReaisDoClube(clubeId, estado.ano).map((jogador) => ({
      ...jogador,
      clubeId,
    }));
    const porId = new Map();
    [...registrados, ...reais].forEach((jogador) => {
      if (!jogador?.id || String(jogador.id) === String(estado.carreiraId)) return;
      if (String(jogador.posicao || "").toUpperCase() !== posicao) return;
      const candidato = { ...jogador };
      candidato.pesoRanking = Number(candidato.pesoRanking) || 1;
      porId.set(String(candidato.id), candidato);
    });

    // O ranking NPC não monta elencos completos. Mantém, porém, dois atletas
    // genéricos por posição para que um único jogador real não receba sozinho
    // todos os gols daquela posição no rateio da temporada.
    const indicePosicao = Math.max(0, POSICOES_ELENCO_LIGA.indexOf(posicao));
    const clube = obterClube(clubeId);
    const forca = clube ? forcaClube(clube) : 60;
    const registradosNaPosicao = registrados.filter(
      (jogador) => String(jogador.posicao || "").toUpperCase() === posicao,
    ).length;
    const quantidadeFicticios = Math.max(0, 2 - registradosNaPosicao);
    const ficticios = Array.from({ length: quantidadeFicticios }, (_, indice) => {
      const idade = 19 + (hashIdentificador(`${estado.ano}:${clubeId}:${posicao}:${indice}`) % 14);
      const overall = Math.max(40, Math.min(89, Math.round(53 + (forca - 65) * 0.48 + (1 - indice) * 2)));
      return {
        id: `coletivo:${estado.ano}:${clubeId}:${posicao}:${indice}`,
        nome: obterNomeFicticio(
          clubeId,
          POSICOES_ELENCO_LIGA.length + POSICOES_RESERVAS_ELENCO.length + indicePosicao * 2 + indice,
          estado.ano,
        ),
        posicao,
        clubeId,
        idade,
        overall,
        statusElenco: indice === 0 ? "titular" : "reserva",
        pesoRanking:
          calcularMultiplicadorAuge(idade) *
          calcularMultiplicadorFormaTemporada(
            `coletivo:${estado.ano}:${clubeId}:${posicao}:${indice}`,
            estado.ano,
            posicao,
          ),
      };
    });
    const candidatos = [...porId.values(), ...ficticios].sort(
      (a, b) => (Number(b.pesoRanking) || 1) - (Number(a.pesoRanking) || 1),
    );
    candidatos.forEach((jogador, indice) => {
      jogador.statusElenco ||= indice === 0 ? "titular" : "reserva";
      jogador.pesoQualidadeRanking = obterQualidadeDistribuicao(jogador);
    });
    estado.jogadoresDistribuicaoColetiva[chave] = candidatos;
    return candidatos;
  }

  function obterQualidadeDistribuicao(jogador) {
    // pesoRanking já contém forma e auge. Use o ajuste logarítmico limitado,
    // sem multiplicar o valor bruto novamente no sorteio dos gols.
    const base = obterPesoQualidadeNpc(jogador);
    const fatorPico = Math.max(0, Number(jogador.fatorPico) || 0);
    if (!fatorPico) return base;
    return limitarNumeroRanking(base * (1 + fatorPico * 0.35), 0.78, 1.9);
  }

  const POSICOES_PESO_DISTRIBUICAO = {
    assistencia: [
      ["GOL", 0.02], ["ZCE", 0.2], ["ZCD", 0.2], ["LE", 0.9], ["LD", 0.9],
      ["ME", 2.35], ["MC", 2.5], ["MD", 2.35], ["PE", 2.0], ["CA", 0.85], ["PD", 2.0],
    ],
    gol: [
      ["GOL", 0.015], ["ZCE", 0.16], ["ZCD", 0.16], ["LE", 0.28], ["LD", 0.28],
      ["ME", 0.78], ["MC", 0.68], ["MD", 0.78],
      // Pontas
      ["PE", 2.0], ["PD", 2.0],
      // Atacante central
      ["CA", 4.5],
    ],
  };

  function escolherJogadorDistribuicao(clubeId, tipo, aleatorio, excluidos = null) {
    const posicoes = POSICOES_PESO_DISTRIBUICAO[tipo] || POSICOES_PESO_DISTRIBUICAO.gol;
    const posicao = escolherComPesoRanking(
      posicoes,
      ([, peso]) => peso,
      aleatorio,
    )?.[0];
    if (!posicao) return null;

    let candidatos = obterJogadoresPosicaoDistribuicao(clubeId, posicao);
    const temCandidatoDisponivel =
      !excluidos ||
      candidatos.some((jogador) => !excluidos.has(String(jogador.id)));
    if (!temCandidatoDisponivel) {
      // Caso o único atleta cadastrado seja o autor do gol, busca uma alternativa
      // virtual na mesma posição para permitir uma assistência válida.
      estado.jogadoresDistribuicaoColetiva ||= {};
      const chave = `${clubeId}:${posicao}:alternativas`;
      if (!estado.jogadoresDistribuicaoColetiva[chave]) {
        const indicePosicao = Math.max(0, POSICOES_ELENCO_LIGA.indexOf(posicao));
        estado.jogadoresDistribuicaoColetiva[chave] = [0, 1].map((indice) => ({
          id: `coletivo:${estado.ano}:${clubeId}:${posicao}:alt:${indice}`,
          nome: obterNomeFicticio(
            clubeId,
            POSICOES_ELENCO_LIGA.length + POSICOES_RESERVAS_ELENCO.length + 40 + indicePosicao * 2 + indice,
            estado.ano,
          ),
          posicao,
          clubeId,
          overall: 58 + indice * 3,
          pesoRanking: 1,
          pesoQualidadeRanking: obterPesoQualidadeNpc({ pesoRanking: 1 }),
        }));
      }
      candidatos = estado.jogadoresDistribuicaoColetiva[chave];
    }
    return escolherComPesoRanking(
      candidatos,
      (jogador) => {
        jogador.pesoQualidadeRanking ||= obterQualidadeDistribuicao(jogador);
        return jogador.pesoQualidadeRanking;
      },
      aleatorio,
      excluidos,
    );
  }

  function gerarEventosColetivosPartida(partida, chavePartida, dadosJogador) {
    const casaId = partida.casaId || partida.clubeCasaId || (partida.casa ? estado.clubeId : partida.adversarioId);
    const foraId = partida.foraId || partida.clubeForaId || (partida.casa ? partida.adversarioId : estado.clubeId);
    if (!casaId || !foraId) {
      throw new Error(`Não foi possível identificar os clubes da partida ${chavePartida}.`);
    }
    const eventos = [];
    const times = [
      { lado: "casa", clubeId: casaId, gols: Math.max(0, Math.floor(Number(partida.golsCasa) || 0)) },
      { lado: "fora", clubeId: foraId, gols: Math.max(0, Math.floor(Number(partida.golsFora) || 0)) },
    ];
    times.forEach((time) => {
      const dadosUsuario = dadosJogador && String(dadosJogador.clubeId) === String(time.clubeId) && dadosJogador.participou
        ? dadosJogador
        : null;
      const jogadorUsuario = dadosUsuario
        ? {
            id: dadosUsuario.id,
            nome: dadosUsuario.nome || "Jogador",
            posicao: dadosUsuario.posicao || "CA",
            clubeId: time.clubeId,
          }
        : null;
      const golsUsuario = jogadorUsuario
        ? Math.min(time.gols, Math.max(0, Math.floor(Number(dadosUsuario.gols) || 0)))
        : 0;
      const assistenciasUsuario = jogadorUsuario
        ? Math.min(time.gols - golsUsuario, Math.max(0, Math.floor(Number(dadosUsuario.assistencias) || 0)))
        : 0;
      const golsDaEquipe = [];

      for (let indice = 0; indice < time.gols; indice++) {
        let autor;
        if (indice < golsUsuario) {
          autor = jogadorUsuario;
        } else {
          const sorteador = criarSorteadorRanking(`${chavePartida}:${time.clubeId}:gol:${indice}`);
          autor = escolherJogadorDistribuicao(time.clubeId, "gol", sorteador, new Set(jogadorUsuario ? [String(jogadorUsuario.id)] : []));
        }
        if (!autor) {
          const clube = obterClube(time.clubeId);
          autor = {
            id: `coletivo:${estado.ano}:${time.clubeId}:sem-atleta:${time.lado}:${indice}`,
            nome: `Jogador do ${clube?.nome || time.clubeId}`,
            posicao: "CA",
            clubeId: time.clubeId,
          };
        }
        golsDaEquipe.push({
          id: `${chavePartida}:${time.lado}:${indice + 1}`,
          partidaId: chavePartida,
          clubeId: time.clubeId,
          autorId: autor.id,
          autorNome: autor.nome,
          autorPosicao: autor.posicao,
          assistenteId: null,
          assistenteNome: null,
          assistentePosicao: null,
        });
      }

      let assistenciasUsuarioRestantes = assistenciasUsuario;
      golsDaEquipe.forEach((gol, indice) => {
        const autorUsuario = jogadorUsuario && String(gol.autorId) === String(jogadorUsuario.id);
        const sorteador = criarSorteadorRanking(`${chavePartida}:${time.clubeId}:assistencia:${indice}`);
        let assistente = null;
        if (assistenciasUsuarioRestantes > 0 && jogadorUsuario && !autorUsuario) {
          assistente = jogadorUsuario;
          assistenciasUsuarioRestantes--;
        } else if (sorteador() < 0.66) {
          assistente = escolherJogadorDistribuicao(
            time.clubeId,
            "assistencia",
            sorteador,
            new Set([String(gol.autorId), ...(jogadorUsuario ? [String(jogadorUsuario.id)] : [])]),
          );
        }
        if (assistente) {
          gol.assistenteId = assistente.id;
          gol.assistenteNome = assistente.nome;
          gol.assistentePosicao = assistente.posicao;
        }
      });
      if (golsDaEquipe.length !== time.gols) {
        throw new Error(
          `Distribuição coletiva inconsistente em ${time.clubeId}: ` +
          `${golsDaEquipe.length} eventos para ${time.gols} gols.`,
        );
      }
      eventos.push(...golsDaEquipe);
    });
    const totalEsperado = times.reduce((soma, time) => soma + time.gols, 0);
    if (eventos.length !== totalEsperado) {
      throw new Error(
        `A partida ${chavePartida} terminou com ${totalEsperado} gols, ` +
        `mas recebeu ${eventos.length} registros individuais.`,
      );
    }
    return eventos;
  }

  async function distribuirEstatisticasColetivasTemporada() {
    if (!estado || estado.estatisticasColetivasDistribuidas) return;
    const finalizarMedicao = window.FootMainPerformance?.start(
      "distribuicao_coletiva_temporada",
    );
    const partidas = [
      ...(estado.rodadas || []).flat(),
      ...(estado.partidas || []),
    ];
    const grupos = new Map();
    const referenciasPorChave = new Map();
    partidas.forEach((partida) => {
      if (!partida || (partida.status !== "concluida" && partida.status !== "concluido")) return;
      const chave = obterChavePartidaDistribuicao(partida);
      if (!grupos.has(chave)) {
        grupos.set(chave, []);
        referenciasPorChave.set(chave, new Set());
      }
      const vistas = referenciasPorChave.get(chave);
      if (!vistas.has(partida)) {
        vistas.add(partida);
        grupos.get(chave).push(partida);
      }
    });
    const totalGruposPendentes = [...grupos.values()].filter((referencias) =>
      referencias.some((partida) => partida.estatisticasColetivasPendentes),
    ).length;

    let partidasProcessadas = 0;
    let golsEsperados = 0;
    let golsDistribuidos = 0;
    let gruposProcessados = 0;
    for (const [chave, referencias] of grupos) {
      const pendente = referencias.find((partida) => partida.estatisticasColetivasPendentes);
      if (!pendente) continue;
      const dadosJogador = referencias
        .map((partida) => partida.estatisticasJogadorTemporarias)
        .find(Boolean) || null;
      const eventos = gerarEventosColetivosPartida(pendente, chave, dadosJogador);
      const golsDaPartida =
        Math.max(0, Math.floor(Number(pendente.golsCasa) || 0)) +
        Math.max(0, Math.floor(Number(pendente.golsFora) || 0));
      if (eventos.length !== golsDaPartida) {
        throw new Error(
          `A partida ${chave} tem ${golsDaPartida} gols coletivos e ` +
          `${eventos.length} eventos individuais.`,
        );
      }
      golsEsperados += golsDaPartida;
      golsDistribuidos += eventos.length;
      const participantesPorId = new Map();
      eventos.forEach((evento) => {
        [
          { id: evento.autorId, nome: evento.autorNome, posicao: evento.autorPosicao },
          { id: evento.assistenteId, nome: evento.assistenteNome, posicao: evento.assistentePosicao },
        ].forEach((jogador) => {
          if (!jogador.id) return;
          const id = String(jogador.id);
          if (!participantesPorId.has(id)) {
            participantesPorId.set(id, {
              id: jogador.id,
              nome: jogador.nome,
              posicao: jogador.posicao,
              clubeId: evento.clubeId,
              desarmes: 0,
              defesas: 0,
            });
          }
        });
      });
      // No modo coletivo, a lista de participantes costuma ser montada a partir
      // dos eventos de gol. Registre também o jogador da carreira quando ele
      // atuou, mesmo que não tenha marcado nem dado assistência, para que as
      // partidas contem no cálculo de elegibilidade da Bola de Ouro.
      if (dadosJogador?.participou) {
        const clubeJogadorId = String(dadosJogador.clubeId || "");
        const clubeParticipante = [
          pendente.casaId || pendente.clubeCasaId,
          pendente.foraId || pendente.clubeForaId,
        ].find((clubeId) => String(clubeId || "") === clubeJogadorId);
        if (clubeParticipante && dadosJogador.id) {
          const id = String(dadosJogador.id);
          if (!participantesPorId.has(id)) {
            participantesPorId.set(id, {
              id: dadosJogador.id,
              nome: dadosJogador.nome || "Jogador",
              posicao: dadosJogador.posicao,
              clubeId: clubeParticipante,
              desarmes: 0,
              defesas: 0,
            });
          }
        }
      }
      const clubesDaPartida = [
        pendente.casaId || pendente.clubeCasaId,
        pendente.foraId || pendente.clubeForaId,
      ].filter(Boolean);
      prepararElencosLiga(clubesDaPartida);
      clubesDaPartida.forEach((clubeId) => {
        (estado.elencosLiga?.[clubeId] || [])
          .filter((jogador) => jogador.statusElenco === "titular")
          .forEach((jogador) => {
            if (
              String(jogador.id) === String(estado.carreiraId) &&
              !dadosJogador?.participou
            ) return;
            const id = String(jogador.id);
            if (participantesPorId.has(id)) return;
            participantesPorId.set(id, {
              id: jogador.id,
              nome: jogador.nome || "Jogador",
              posicao: jogador.posicao,
              clubeId,
              desarmes: 0,
              defesas: 0,
            });
          });
      });
      const participantes = [...participantesPorId.values()];
      referencias.forEach((partida) => {
        partida.eventosIndividuais = eventos;
        partida.jogadoresParticipantes = participantes;
        partida.estatisticasColetivasPendentes = false;
        partida.estatisticasColetivasProcessadas = true;
        partida.estatisticasJogadorTemporarias = null;
      });
      partidasProcessadas++;
      gruposProcessados++;
      if (
        gruposProcessados % 12 === 0 ||
        gruposProcessados === totalGruposPendentes
      ) {
        const progressoDistribuicao = totalGruposPendentes
          ? 65 + (gruposProcessados / totalGruposPendentes) * 15
          : 80;
        atualizarProgressoCarregamento(
          progressoDistribuicao,
          `Fechando a temporada ${estado.ano}... distribuindo estatísticas (${gruposProcessados}/${totalGruposPendentes})`,
        );
        await cederTempoAoNavegador();
      }
    }

    const partidasPendentesRestantes = [...grupos.values()].filter((referencias) =>
      referencias.some((partida) => partida.estatisticasColetivasPendentes),
    ).length;
    if (partidasPendentesRestantes > 0 || golsEsperados !== golsDistribuidos) {
      throw new Error(
        `Distribuição coletiva incompleta: ${partidasPendentesRestantes} partida(s) pendente(s), ` +
        `${golsDistribuidos}/${golsEsperados} gols registrados.`,
      );
    }
    estado.estatisticasColetivasDistribuidas = true;
    estado.resumoDistribuicaoColetiva = {
      partidas: partidasProcessadas,
      golsEsperados,
      golsDistribuidos,
      ano: Number(estado.ano),
    };
    atualizarProgressoCarregamento(
      80,
      `Fechando a temporada ${estado.ano}... estatísticas distribuídas`,
    );
    invalidarCachesDerivados();
    finalizarMedicao?.();
  }

  function cederTempoAoNavegador() {
    return new Promise((resolver) => {
      if (document.visibilityState === "hidden") {
        setTimeout(resolver, 0);
        return;
      }
      requestAnimationFrame(() => setTimeout(resolver, 0));
    });
  }

  let cacheContagemTemporada = null;

  function contarJogosConcluidosTemporada() {
    if (
      cacheContagemTemporada?.versao === versaoResultados &&
      cacheContagemTemporada.jogos !== undefined
    )
      return cacheContagemTemporada.jogos;
    const jogosLiga = (estado?.rodadas || [])
      .flat()
      .filter(
        (partida) =>
          (partida.status === "concluida" || partida.status === "concluido") &&
          ((partida.casaId || partida.clubeCasaId) === estado.clubeId ||
            (partida.foraId || partida.clubeForaId) === estado.clubeId) &&
          !ehPartidaDeIA(partida),
      ).length;
    const jogosOutrasCompeticoes = (estado?.partidas || []).filter(
      (partida) =>
        (partida.status === "concluida" || partida.status === "concluido") &&
        partida.competicao !== estado?.liga &&
        !ehPartidaDeIA(partida),
    ).length;
    const jogos = jogosLiga + jogosOutrasCompeticoes;
    cacheContagemTemporada = { versao: versaoResultados, jogos };
    return jogos;
  }

  function contarRodadasConcluidasTemporada() {
    if (
      cacheContagemTemporada?.versao === versaoResultados &&
      cacheContagemTemporada.rodadas !== undefined
    )
      return cacheContagemTemporada.rodadas;
    let rodadas = 0;
    (estado?.rodadas || []).forEach((rodada) => {
      if (
        rodada.length &&
        rodada.every(
          (partida) =>
            partida.status === "concluida" || partida.status === "concluido",
        )
      )
        rodadas++;
    });
    cacheContagemTemporada = {
      ...(cacheContagemTemporada || {}),
      versao: versaoResultados,
      rodadas,
    };
    return rodadas;
  }

  function repartirTotalRankingRapido(clubeId, tipo, total) {
    const pesosPosicao = POSICOES_PESO_DISTRIBUICAO[tipo] || [];
    const candidatosPorId = new Map();
    pesosPosicao.forEach(([posicao, pesoPosicao]) => {
      obterJogadoresPosicaoDistribuicao(clubeId, posicao).forEach((jogador) => {
        candidatosPorId.set(String(jogador.id), {
          jogador,
          peso: pesoPosicao * (Number(jogador.pesoQualidadeRanking) || 1),
        });
      });
    });
    if (!total || !candidatosPorId.size) return [];

    const aleatorio = criarSorteadorRanking(
      `${estado.ano}:${clubeId}:rateio-rapido:${tipo}`,
    );
    const candidatos = [...candidatosPorId.values()].map((candidato) => ({
      ...candidato,
      peso: candidato.peso * (0.9 + aleatorio() * 0.2),
    }));
    const pesoTotal = candidatos.reduce((soma, candidato) => soma + candidato.peso, 0);
    let distribuidos = 0;
    candidatos.forEach((candidato) => {
      const quota = (total * candidato.peso) / pesoTotal;
      candidato.quantidade = Math.floor(quota);
      candidato.fracao = quota - candidato.quantidade;
      distribuidos += candidato.quantidade;
    });
    candidatos
      .sort(
        (a, b) =>
          b.fracao - a.fracao ||
          String(a.jogador.id).localeCompare(String(b.jogador.id)),
      )
      .slice(0, total - distribuidos)
      .forEach((candidato) => candidato.quantidade++);
    return candidatos
      .filter((candidato) => candidato.quantidade > 0)
      .map(({ jogador, quantidade }) => ({ jogador, quantidade }));
  }

  function distribuirRankingNpcRapido(clube, resumo) {
    const totalGols = Math.max(0, Math.round(Number(resumo.gols) || 0));
    const aleatorioAssistencias = criarSorteadorRanking(
      `${estado.ano}:${clube.id}:assistencias-rapidas`,
    );
    const totalAssistencias = Math.min(
      totalGols,
      Math.round(totalGols * (0.62 + aleatorioAssistencias() * 0.08)),
    );
    const registros = new Map();
    const obterRegistro = (jogador) => {
      if (!jogador?.id) return null;
      const id = String(jogador.id);
      if (!registros.has(id)) {
        registros.set(id, {
          ...jogador,
          clubeId: clube.id,
          gols: 0,
          assistencias: 0,
          jogos: 0,
          jogosLiga: 0,
          vitorias: 0,
          jogosSemSofrer: 0,
          desarmes: 0,
          defesas: 0,
          titulosIndividuais: [],
        });
      }
      return registros.get(id);
    };

    repartirTotalRankingRapido(clube.id, "gol", totalGols).forEach(
      ({ jogador, quantidade }) => {
        obterRegistro(jogador).gols = quantidade;
      },
    );
    repartirTotalRankingRapido(
      clube.id,
      "assistencia",
      totalAssistencias,
    ).forEach(({ jogador, quantidade }) => {
      obterRegistro(jogador).assistencias = quantidade;
    });

    ["GOL", "ZCE", "MC"].forEach((posicao) => {
      const candidato = obterJogadoresPosicaoDistribuicao(clube.id, posicao)[0];
      if (candidato) obterRegistro(candidato);
    });
    (estado.premiosSimulacaoRapida?.candidatos || [])
      .filter(({ jogador }) => String(jogador?.clubeId) === String(clube.id))
      .forEach(({ jogador }) => obterRegistro(jogador));
    const jogosTime = Math.min(
      70,
      Math.max(0, Math.round(Number(resumo.jogos) || 0)),
    );
    const jogosLiga = Math.min(
      70,
      Math.max(0, Math.round(Number(resumo.jogosLiga) || 0)),
    );
    const proporcaoVitorias = jogosTime
      ? Math.max(0, Math.min(1, (Number(resumo.vitorias) || 0) / jogosTime))
      : 0;
    const proporcaoCleanSheets = jogosTime
      ? Math.max(
          0,
          Math.min(1, (Number(resumo.jogosSemSofrer) || 0) / jogosTime),
        )
      : 0;

    registros.forEach((jogador) => {
      const reserva = jogador.statusElenco === "reserva";
      const proporcao = reserva ? 0.32 : 0.88;
      const posicao = String(jogador.posicao || "").toUpperCase();
      jogador.jogos = Math.min(70, Math.round(jogosTime * proporcao));
      jogador.jogosLiga = Math.min(70, Math.round(jogosLiga * proporcao));
      jogador.jogosReferencia = Math.min(
        70,
        Math.max(0, Number(resumo.jogosReferencia) || jogosLiga),
      );
      jogador.vitorias = Math.round(jogador.jogos * proporcaoVitorias);
      if (["GOL", "ZCE", "ZCD", "LE", "LD"].includes(posicao)) {
        jogador.jogosSemSofrer = Math.round(
          jogador.jogos * proporcaoCleanSheets,
        );
        jogador.desarmes = Math.round(
          (Number(resumo.desarmes) || 0) * proporcao *
            (posicao === "GOL" ? 0.12 : 0.36),
        );
      } else if (["ME", "MC", "MD"].includes(posicao)) {
        jogador.desarmes = Math.round(
          (Number(resumo.desarmes) || 0) * proporcao * 0.22,
        );
      } else if (["PE", "CA", "PD"].includes(posicao)) {
        jogador.desarmes = Math.round(
          (Number(resumo.desarmes) || 0) * proporcao * 0.08,
        );
      }
      if (posicao === "GOL") jogador.defesas = Number(resumo.defesas) || 0;
    });

    return [...registros.values()];
  }

  function distribuirRankingNpcColetivo(clube, resumo, fatorEscala, jogosReferencia) {
    const jogadoresPorId = new Map();
    const obterRegistro = (jogador) => {
      if (!jogador?.id) return null;
      const id = String(jogador.id);
      if (!jogadoresPorId.has(id)) {
        jogadoresPorId.set(id, {
          ...jogador,
          clubeId: clube.id,
          gols: 0,
          assistencias: 0,
          jogos: 0,
          jogosLiga: 0,
          vitorias: 0,
          jogosSemSofrer: 0,
          desarmes: 0,
          defesas: 0,
          titulosIndividuais: [],
        });
      }
      return jogadoresPorId.get(id);
    };

    const totalGols = Math.max(0, Math.round((Number(resumo.gols) || 0) * fatorEscala));
    const vitorias = Math.max(0, Math.round((Number(resumo.vitorias) || 0) * fatorEscala));
    const jogosSemSofrer = Math.max(0, Math.round((Number(resumo.jogosSemSofrer) || 0) * fatorEscala));
    const desarmes = Math.max(0, Math.round((Number(resumo.desarmes) || 0) * fatorEscala));
    const defesas = Math.max(0, Math.round((Number(resumo.defesas) || 0) * fatorEscala));

    // Mantém candidatos defensivos mínimos para as premiações, sem criar um
    // elenco completo. Os demais atletas surgem somente se receberem um evento.
    const candidatosDefensivos = [
      { posicao: "GOL", papel: "goleiro" },
      { posicao: "ZCE", papel: "defensor" },
      { posicao: "MC", papel: "meio" },
    ];
    candidatosDefensivos.forEach(({ posicao }) => {
      const candidato = obterJogadoresPosicaoDistribuicao(clube.id, posicao)[0];
      if (candidato) obterRegistro(candidato);
    });

    let golsDistribuidos = 0;
    for (let indice = 0; indice < totalGols; indice++) {
      const sorteadorGol = criarSorteadorRanking(
        `${estado.ano}:${clube.id}:npc:gol:${indice}`,
      );
      let autor = escolherJogadorDistribuicao(clube.id, "gol", sorteadorGol);
      if (!autor) {
        autor = {
          id: `coletivo:${estado.ano}:${clube.id}:npc:sem-atleta:${indice}`,
          nome: `Jogador do ${clube.nome || clube.id}`,
          posicao: "CA",
          clubeId: clube.id,
          statusElenco: "titular",
        };
      }
      const registroAutor = obterRegistro(autor);
      if (registroAutor) {
        registroAutor.gols++;
        golsDistribuidos++;
      }

      const sorteadorAssistencia = criarSorteadorRanking(
        `${estado.ano}:${clube.id}:npc:assistencia:${indice}`,
      );
      if (sorteadorAssistencia() < 0.66) {
        const assistente = escolherJogadorDistribuicao(
          clube.id,
          "assistencia",
          sorteadorAssistencia,
          new Set([String(autor.id)]),
        );
        const registroAssistente = obterRegistro(assistente);
        if (registroAssistente) registroAssistente.assistencias++;
      }
    }

    if (golsDistribuidos !== totalGols) {
      throw new Error(
        `Distribuição NPC inconsistente em ${clube.id}: ${golsDistribuidos}/${totalGols} gols.`,
      );
    }

    const jogosTime = Math.min(70, Math.max(0, Math.round(jogosReferencia)));
    const jogosTitular = Math.round(jogosTime * 0.88);
    const jogosReserva = Math.round(jogosTime * 0.32);
    jogadoresPorId.forEach((jogador) => {
      const reserva = jogador.statusElenco === "reserva";
      const proporcao = reserva ? 0.32 : 0.88;
      const aparicoes = reserva ? jogosReserva : jogosTitular;
      jogador.jogos = aparicoes;
      jogador.jogosLiga = aparicoes;
      jogador.jogosReferencia = jogosTime;
      jogador.vitorias = Math.round(vitorias * proporcao);

      const posicao = String(jogador.posicao || "").toUpperCase();
      if (["GOL", "ZCE", "ZCD", "LE", "LD"].includes(posicao)) {
        jogador.jogosSemSofrer = Math.round(jogosSemSofrer * proporcao);
        jogador.desarmes = Math.round(desarmes * proporcao * (posicao === "GOL" ? 0.12 : 0.36));
      } else if (["ME", "MC", "MD"].includes(posicao)) {
        jogador.desarmes = Math.round(desarmes * proporcao * 0.22);
      } else if (["PE", "CA", "PD"].includes(posicao)) {
        jogador.desarmes = Math.round(desarmes * proporcao * 0.08);
      }
      if (posicao === "GOL") jogador.defesas = defesas;
    });

    return [...jogadoresPorId.values()];
  }

  function obterClubesCompeticoesContinentaisUsuario() {
    const competicoes = new Set(
      (estado.partidas || [])
        .filter(
          (partida) =>
            CONTINENTAL_CONFS[partida.competicao] &&
            !String(partida.tipo || "").includes("selecao"),
        )
        .map((partida) => partida.competicao),
    );
    const ids = new Set();
    competicoes.forEach((competicao) => {
      (obterParticipantesContinental(competicao, estado.clubeId) || []).forEach(
        (id) => {
          const clube = obterClube(id);
          if (clube && clube.tipo !== "base" && clube.liga !== estado.liga) {
            ids.add(id);
          }
        },
      );
    });
    return [...ids].map((id) => obterClube(id)).filter(Boolean);
  }

  function obterClubesAlvoRankingNpc(base) {
    if (base) {
      return (estado.tabela || [])
        .map((time) => obterClube(time.id) || time)
        .filter((clube) => clube.tipo === "base" && clube.id);
    }

    if (modoRapidoAtivo()) {
      return obterClubesCompeticoesContinentaisUsuario();
    }

    const clubesPorLiga = new Map();
    clubesDisponiveis().forEach((clube) => {
      if (
        !clube.id ||
        !clube.liga ||
        clube.tipo === "base" ||
        clube.liga === estado.liga
      ) {
        return;
      }
      if (!clubesPorLiga.has(clube.liga)) clubesPorLiga.set(clube.liga, []);
      clubesPorLiga.get(clube.liga).push(clube);
    });

    return [...clubesPorLiga.values()].flatMap((clubes) => {
      const ordenados = [...clubes].sort(
        (a, b) =>
          forcaClube(b) - forcaClube(a) ||
          String(a.id).localeCompare(String(b.id)),
      );
      const clubesComJogadoresReais = clubes.filter(
        (clube) =>
          obterJogadoresReaisDoClube(clube.id, estado.ano).length > 0,
      );
      return [
        ...new Map(
          [...ordenados.slice(0, 3), ...clubesComJogadoresReais].map((clube) => [
            clube.id,
            clube,
          ]),
        ).values(),
      ];
    });
  }

  function obterRankingOutrasLigas() {
    const finalizarMedicao = window.FootMainPerformance?.start(
      "simulacao_outras_ligas_e_clubes",
    );
    const base =
      typeof ehClubeBase === "function" && ehClubeBase(estado?.clubeId);
    const jogosUsuario = contarJogosConcluidosTemporada();
    const rodadasUsuario = contarRodadasConcluidasTemporada();
    const cache = estado.rankingGlobalOutrasLigas;
    const modoRapido = modoRapidoAtivo();
    const cacheValido =
      cache?.versao === 22 &&
      cache?.ano === estado.ano &&
      !!cache?.modoRapido === modoRapido &&
      Array.isArray(cache.jogadores);
    if (cacheValido && cache.rodadasUsuario === rodadasUsuario) {
      finalizarMedicao?.();
      return cache.jogadores;
    }

    if (modoRapido) {
      estado.rankingGlobalOutrasLigas = {
        versao: 22,
        ano: estado.ano,
        jogosUsuario,
        rodadasUsuario,
        modoRapido: true,
        jogadores: [],
      };
      finalizarMedicao?.();
      return [];
    }

    // Antes da primeira partida não existem estatísticas de outras ligas
    // para comparar. Evita simulações e criação de atletas desnecessárias.
    if (jogosUsuario === 0) {
      estado.rankingGlobalOutrasLigas = {
        versao: 22,
        ano: estado.ano,
        jogosUsuario: 0,
        rodadasUsuario,
        jogadores: [],
      };
      finalizarMedicao?.();
      return [];
    }

    const clubesAlvo = obterClubesAlvoRankingNpc(base);

    const estatisticasPorClube = new Map(
      clubesAlvo.map((clube) => [
        clube.id,
        {
          gols: 0,
          golsSofridos: 0,
          jogos: 0,
          vitorias: 0,
          jogosSemSofrer: 0,
          desarmes: 0,
          defesas: 0,
        },
      ]),
    );

    // A amostra é coletiva: não monta elencos nem escalações por partida.
    const jogosReferencia = Math.min(55, Math.max(0, jogosUsuario));
    const quantidadeRodadas = Math.min(10, jogosReferencia);
    const ligas = new Map();
    clubesAlvo.forEach((clube) => {
      const chaveLiga = clube.liga || (base ? "base" : "outras");
      if (!ligas.has(chaveLiga)) ligas.set(chaveLiga, []);
      ligas.get(chaveLiga).push(clube);
    });
    const mediaForca = clubesAlvo.length
      ? clubesAlvo.reduce((soma, clube) => soma + forcaClube(clube), 0) /
        clubesAlvo.length
      : 65;

    ligas.forEach((clubesLiga) => {
      const participantes = [...clubesLiga].sort((a, b) =>
        String(a.id).localeCompare(String(b.id)),
      );
      if (participantes.length < 2) return;
      if (participantes.length % 2 !== 0) participantes.push(null);
      const tamanho = participantes.length;
      let rotacao = [...participantes];
      for (let rodada = 0; rodada < quantidadeRodadas; rodada++) {
        for (let indice = 0; indice < tamanho / 2; indice++) {
          let mandante = rotacao[indice];
          let visitante = rotacao[tamanho - 1 - indice];
          if (!mandante || !visitante) continue;
          if (rodada % 2 === 1) [mandante, visitante] = [visitante, mandante];
          simularPartidaNpc(
            mandante,
            visitante,
            rodada,
            estado.ano,
            estatisticasPorClube,
            mediaForca,
          );
        }
        // Método do círculo: cada equipe disputa exatamente uma partida por rodada.
        rotacao = [
          rotacao[0],
          rotacao[tamanho - 1],
          ...rotacao.slice(1, tamanho - 1),
        ];
      }
    });

    const fatorEscala = quantidadeRodadas > 0
      ? jogosReferencia / quantidadeRodadas
      : 0;
    const jogadores = [];
    clubesAlvo.forEach((clube) => {
      const resumo = estatisticasPorClube.get(clube.id);
      if (!resumo || !resumo.jogos) return;
      jogadores.push(
        ...distribuirRankingNpcColetivo(
          clube,
          resumo,
          fatorEscala,
          jogosReferencia,
        ),
      );
    });

    estado.rankingGlobalOutrasLigas = {
      versao: 22,
      ano: estado.ano,
      jogosUsuario,
      rodadasUsuario,
      jogadores,
    };
    finalizarMedicao?.();
    return jogadores;
  }

  // O fechamento oficial usa esta variante cooperativa para que a geração do
  // ranking mundial não monopolize a thread logo após o último jogo.
  async function prepararRankingOutrasLigasCooperativo({
    atualizarProgresso = true,
    forcar = false,
  } = {}) {
    if (!estado) return;
    const jogosUsuario = contarJogosConcluidosTemporada();
    const rodadasUsuario = contarRodadasConcluidasTemporada();
    const cache = estado.rankingGlobalOutrasLigas;
    const modoRapido = modoRapidoAtivo();
    if (
      !forcar &&
      cache?.versao === 22 &&
      cache?.ano === estado.ano &&
      cache?.rodadasUsuario === rodadasUsuario &&
      !!cache?.modoRapido === modoRapido &&
      Array.isArray(cache.jogadores)
    ) return;

    if (modoRapido) {
      estado.rankingGlobalOutrasLigas = {
        versao: 22,
        ano: estado.ano,
        jogosUsuario,
        rodadasUsuario,
        modoRapido: true,
        jogadores: [],
      };
      return;
    }

    const finalizarMedicao = window.FootMainPerformance?.start(
      "simulacao_outras_ligas_cooperativa",
    );
    const base = typeof ehClubeBase === "function" && ehClubeBase(estado.clubeId);
    if (jogosUsuario === 0) {
      estado.rankingGlobalOutrasLigas = {
        versao: 22, ano: estado.ano, jogosUsuario: 0, rodadasUsuario, jogadores: [],
      };
      finalizarMedicao?.();
      return;
    }

    const clubesAlvo = obterClubesAlvoRankingNpc(base);
    const estatisticasPorClube = new Map(
      clubesAlvo.map((clube) => [clube.id, {
        gols: 0, golsSofridos: 0, jogos: 0, vitorias: 0,
        jogosSemSofrer: 0, desarmes: 0, defesas: 0,
      }]),
    );
    const jogosReferencia = Math.min(55, Math.max(0, jogosUsuario));
    const quantidadeRodadas = Math.min(10, jogosReferencia);
    const ligas = new Map();
    clubesAlvo.forEach((clube) => {
      const chaveLiga = clube.liga || (base ? "base" : "outras");
      if (!ligas.has(chaveLiga)) ligas.set(chaveLiga, []);
      ligas.get(chaveLiga).push(clube);
    });
    const mediaForca = clubesAlvo.length
      ? clubesAlvo.reduce((soma, clube) => soma + forcaClube(clube), 0) / clubesAlvo.length
      : 65;

    let rodadasProcessadas = 0;
    const totalRodadasProcessamento =
      [...ligas.values()].filter((clubesLiga) => clubesLiga.length >= 2).length *
      quantidadeRodadas;
    for (const clubesLiga of ligas.values()) {
      const participantes = [...clubesLiga].sort((a, b) =>
        String(a.id).localeCompare(String(b.id)),
      );
      if (participantes.length < 2) continue;
      if (participantes.length % 2 !== 0) participantes.push(null);
      const tamanho = participantes.length;
      let rotacao = [...participantes];
      for (let rodada = 0; rodada < quantidadeRodadas; rodada++) {
        for (let indice = 0; indice < tamanho / 2; indice++) {
          let mandante = rotacao[indice];
          let visitante = rotacao[tamanho - 1 - indice];
          if (!mandante || !visitante) continue;
          if (rodada % 2 === 1) [mandante, visitante] = [visitante, mandante];
          simularPartidaNpc(
            mandante, visitante, rodada, estado.ano, estatisticasPorClube, mediaForca,
          );
        }
        rotacao = [rotacao[0], rotacao[tamanho - 1], ...rotacao.slice(1, tamanho - 1)];
        rodadasProcessadas++;
        if (atualizarProgresso && rodadasProcessadas % 2 === 0) {
          const progressoLigas =
            80 +
            (rodadasProcessadas / Math.max(1, totalRodadasProcessamento)) * 8;
          atualizarProgressoCarregamento(
            progressoLigas,
            `Fechando ${estado.ano}... simulando ligas externas (${rodadasProcessadas}/${totalRodadasProcessamento} etapas)`,
          );
        }
        if (rodadasProcessadas % 2 === 0) await cederTempoAoNavegador();
      }
    }

    const fatorEscala = quantidadeRodadas > 0 ? jogosReferencia / quantidadeRodadas : 0;
    const jogadores = [];
    let clubesProcessados = 0;
    for (const clube of clubesAlvo) {
      const resumo = estatisticasPorClube.get(clube.id);
      if (resumo?.jogos) {
        jogadores.push(...distribuirRankingNpcColetivo(
          clube, resumo, fatorEscala, jogosReferencia,
        ));
      }
      clubesProcessados++;
      if (clubesProcessados % 3 === 0) {
        if (atualizarProgresso) {
          const progressoClubes =
            88 + (clubesProcessados / Math.max(1, clubesAlvo.length)) * 2;
          atualizarProgressoCarregamento(
            progressoClubes,
            `Fechando ${estado.ano}... montando dados dos clubes (${clubesProcessados}/${clubesAlvo.length})`,
          );
        }
        await cederTempoAoNavegador();
      }
    }
    if (atualizarProgresso)
      atualizarProgressoCarregamento(
        90,
        `Fechando ${estado.ano}... rankings globais concluídos`,
      );
    estado.rankingGlobalOutrasLigas = {
      versao: 22, ano: estado.ano, jogosUsuario, rodadasUsuario, jogadores,
    };
    finalizarMedicao?.();
  }

  function prepararRankingRapido({ somenteLigasExternas = false } = {}) {
    const candidatosRapidos = modoRapidoAtivo()
      ? gerarCandidatosBolaDeOuroRapida()
      : [];
    const clubesCandidatosRapidos = new Set(
      candidatosRapidos.map(({ jogador }) => String(jogador.clubeId)),
    );
    const jogosUsuario = contarJogosConcluidosTemporada();
    const jogosReferencia = Math.min(55, Math.max(0, jogosUsuario));
    const base = typeof ehClubeBase === "function" && ehClubeBase(estado.clubeId);
    const clubes = new Map();
    const resumos = new Map();
    const adicionarClube = (clube) => {
      if (clube?.id) clubes.set(clube.id, clube);
    };

    obterClubesAlvoRankingNpc(base).forEach(adicionarClube);
    candidatosRapidos.forEach(({ jogador }) =>
      adicionarClube(obterClube(jogador.clubeId)),
    );
    if (!base && !somenteLigasExternas) {
      (estado.tabela || []).forEach((time) => {
        adicionarClube(obterClube(time.id) || { ...time, liga: estado.liga });
      });
    }

    const clubesLista = [...clubes.values()];
    const mediaForca = clubesLista.length
      ? clubesLista.reduce((soma, clube) => soma + forcaClube(clube), 0) /
        clubesLista.length
      : 65;
    clubes.forEach((clube) => {
      const referenciaLiga = (estado.tabela || []).find(
        (time) => time.id === clube.id,
      );
      if (referenciaLiga && !somenteLigasExternas) {
        resumos.set(clube.id, {
          gols: 0,
          jogos: 0,
          jogosLiga: 0,
          jogosReferencia: Math.max(0, Number(referenciaLiga.j) || 0),
          vitorias: 0,
          jogosSemSofrer: 0,
          desarmes: 0,
          defesas: 0,
        });
        return;
      }

      const fatorForca = obterForcaRelativaNpc(clube, mediaForca);
      resumos.set(clube.id, {
        gols: Math.round(jogosReferencia * 1.34 * fatorForca),
        jogos: jogosReferencia,
        jogosLiga: jogosReferencia,
        jogosReferencia,
        vitorias: Math.round(
          jogosReferencia * Math.max(0.2, Math.min(0.65, 0.42 + (fatorForca - 1) * 0.7)),
        ),
        jogosSemSofrer: Math.round(jogosReferencia * 0.27),
        desarmes: Math.round(jogosReferencia * 5.2),
        defesas: Math.round(jogosReferencia * 1.8),
      });
    });

    if (modoRapidoAtivo()) {
      clubesCandidatosRapidos.forEach((clubeId) => {
        const clube = obterClube(clubeId);
        if (!clube || clube.liga === estado.liga) return;
        const clubesLiga = clubesDisponiveis().filter(
          (item) => item.liga === clube.liga && item.tipo !== "base",
        );
        const oponentes = clubesLiga.filter((item) => item.id !== clube.id);
        if (!oponentes.length) return;
        const quantidadeJogos = Math.min(
          70,
          Math.max(1, obterJogosReferenciaClube(clube.id) || 38),
        );
        const estatisticasPorClube = new Map([
          [clube.id, {
            gols: 0,
            golsSofridos: 0,
            jogos: 0,
            vitorias: 0,
            jogosSemSofrer: 0,
            desarmes: 0,
            defesas: 0,
          }],
        ]);
        const mediaForca = clubesLiga.reduce(
          (total, item) => total + forcaClube(item),
          0,
        ) / clubesLiga.length;
        const deslocamento = hashIdentificador(
          `${estado.ano}:${clube.id}:agenda-rapida`,
        ) % oponentes.length;
        for (let rodada = 0; rodada < quantidadeJogos; rodada++) {
          const adversario = oponentes[(rodada + deslocamento) % oponentes.length];
          const mandante = rodada % 2 === 0 ? clube : adversario;
          const visitante = rodada % 2 === 0 ? adversario : clube;
          simularPartidaNpc(
            mandante,
            visitante,
            rodada,
            estado.ano,
            estatisticasPorClube,
            mediaForca,
          );
        }
        const resumo = estatisticasPorClube.get(clube.id);
        resumo.jogosLiga = resumo.jogos;
        resumo.jogosReferencia = quantidadeJogos;
        resumos.set(clube.id, resumo);
      });
    }

    if (somenteLigasExternas) {
      const jogadores = [];
      resumos.forEach((resumo, clubeId) => {
        const clube = clubes.get(clubeId);
        if (
          clube &&
          (resumo.jogos > 0 || resumo.gols > 0) &&
          (!modoRapidoAtivo() ||
            clubeId === estado.clubeId ||
            clubesCandidatosRapidos.has(String(clubeId)))
        ) {
          jogadores.push(...distribuirRankingNpcRapido(clube, resumo));
        }
      });
      estado.rankingGlobalOutrasLigas = {
        versao: 22,
        ano: estado.ano,
        jogosUsuario,
        modoRapido: modoRapidoAtivo(),
        jogadores,
      };
      invalidarCachesDerivados();
      return;
    }

    const golsJogadorPorClube = new Map();
    (estado.partidas || []).forEach((partida) => {
      if (
        !partida?.simulacaoRapida ||
        !partida.participou ||
        String(partida.tipo || "").includes("selecao") ||
        Number(partida.golsJogador) <= 0
      ) {
        return;
      }
      const clubeJogador = partida.casa ? partida.casaId : partida.foraId;
      golsJogadorPorClube.set(
        clubeJogador,
        (golsJogadorPorClube.get(clubeJogador) || 0) +
          Number(partida.golsJogador),
      );
    });
    const partidas = [
      ...(estado.rodadas || []).flat(),
      ...(estado.partidas || []),
    ];
    const chavesPartidas = new Set();
    partidas.forEach((partida) => {
      if (
        !partida?.simulacaoRapida ||
        (partida.status !== "concluida" && partida.status !== "concluido") ||
        partida.tipo === "selecao" ||
        String(partida.tipo || "").includes("selecao")
      ) {
        return;
      }
      const chave = obterChavePartidaDistribuicao(partida);
      if (chavesPartidas.has(chave)) return;
      chavesPartidas.add(chave);

      const casaId = partida.casaId || partida.clubeCasaId;
      const foraId = partida.foraId || partida.clubeForaId;
      const golsCasa = Math.max(0, Number(partida.golsCasa) || 0);
      const golsFora = Math.max(0, Number(partida.golsFora) || 0);
      const atualizarResumo = (clubeId, golsFeitos, golsSofridos) => {
        const clube = clubes.get(clubeId) || obterClube(clubeId);
        if (!clube || (clube.tipo === "base") !== base) return;
        adicionarClube(clube);
        if (!resumos.has(clubeId)) {
          resumos.set(clubeId, {
            gols: 0,
            jogos: 0,
            jogosLiga: 0,
            jogosReferencia: jogosReferencia,
            vitorias: 0,
            jogosSemSofrer: 0,
            desarmes: 0,
            defesas: 0,
          });
        }
        const resumo = resumos.get(clubeId);
        resumo.gols += golsFeitos;
        resumo.jogos++;
        if (partida.tipo === "liga" && clube.liga === estado.liga)
          resumo.jogosLiga++;
        if (golsFeitos > golsSofridos) resumo.vitorias++;
        if (golsSofridos === 0) resumo.jogosSemSofrer++;
        resumo.desarmes += 5.2;
        resumo.defesas += Math.max(0, 3.1 + golsSofridos * 0.75 - golsSofridos);
      };

      atualizarResumo(casaId, golsCasa, golsFora);
      atualizarResumo(foraId, golsFora, golsCasa);
    });

    golsJogadorPorClube.forEach((gols, clubeId) => {
      const resumo = resumos.get(clubeId);
      if (resumo) resumo.gols = Math.max(0, resumo.gols - gols);
    });

    const jogadores = [];
    resumos.forEach((resumo, clubeId) => {
      const clube = clubes.get(clubeId);
      if (
        !clube ||
        (resumo.jogos <= 0 && resumo.gols <= 0) ||
        (modoRapidoAtivo() &&
          clubeId !== estado.clubeId &&
          !clubesCandidatosRapidos.has(String(clubeId)))
      ) {
        return;
      }
      jogadores.push(...distribuirRankingNpcRapido(clube, resumo));
    });
    estado.rankingGlobalOutrasLigas = {
      versao: 22,
      ano: estado.ano,
      jogosUsuario,
      modoRapido: modoRapidoAtivo(),
      jogadores,
    };
    invalidarCachesDerivados();
  }

  function eventosDaPartidaRanking(partidas) {
    return partidas.flatMap((partida) =>
      (partida.eventosIndividuais || []).map((evento) => ({
        ...evento,
        competicao: partida.competicao || estado?.liga || "",
      })),
    );
  }

  function obterRankingsCompeticao(competicao) {
    const jogadores = new Map();
    const obterJogador = (id, nome, clubeId, posicao) => {
      if (!id) return null;
      const posicaoElenco = estado.elencosLiga?.[clubeId]?.find(
        (jogador) => jogador.id === id,
      )?.posicao;
      const identidade = chaveIdentidadeRanking(id, nome);
      if (!jogadores.has(identidade)) {
        jogadores.set(identidade, {
          id,
          nome: nome || "Jogador",
          clubeId,
          posicao: posicao || posicaoElenco || "",
          gols: 0,
          assistencias: 0,
        });
      }
      const jogador = jogadores.get(identidade);
      if (id === estado?.carreiraId) jogador.id = id;
      if (nome) jogador.nome = nome;
      if (clubeId) jogador.clubeId = clubeId;
      if (posicao || posicaoElenco) jogador.posicao = posicao || posicaoElenco;
      return jogador;
    };

    const partidasLigaBrutas = [
      ...(estado?.rodadas || []).flatMap((rodada) => rodada),
      ...(estado?.partidas || []).filter((partida) => partida.tipo === "liga"),
    ];
    const partidasLigaPorChave = new Map();
    partidasLigaBrutas.forEach((partida) => {
      // O confronto da rodada e o item do calendário são cópias do mesmo jogo.
      // O par mandante/visitante identifica a partida sem duplicar seus gols.
      const chave = `${partida.torneioId || estado?.liga}:${partida.casaId || ""}:${partida.foraId || ""}`;
      const existente = partidasLigaPorChave.get(chave);
      if (!existente || (partida.eventosIndividuais || []).length > (existente.eventosIndividuais || []).length)
        partidasLigaPorChave.set(chave, partida);
    });
    const partidasLiga = [...partidasLigaPorChave.values()];
    const partidaConcluida = (partida) =>
      partida?.status === "concluida" || partida?.status === "concluido";
    const partidasOutras = (estado?.partidas || []).filter(
      (partida) =>
        partidaConcluida(partida) &&
        partida.tipo !== "liga" &&
        partida.competicao !== estado?.liga,
    );
    const estatisticasNpc = obterEstatisticasCalendarioNpc(competicao);
    // No modo normal o clube do usuário tem eventos reais partida a partida;
    // as estimativas do calendário NPC não devem substituí-las (era o que
    // fazia o ranking de assistências divergir do elenco).
    if (!modoRapidoAtivo() && estado?.clubeId) {
      [...estatisticasNpc.entries()].forEach(([id, estatisticas]) => {
        if (String(estatisticas.clubeId) === String(estado.clubeId))
          estatisticasNpc.delete(id);
      });
    }
    let eventos = [];
    if (competicao === "global") {
      eventos = eventosDaPartidaRanking([...partidasLiga, ...partidasOutras]);
      obterRankingOutrasLigas().forEach((jogador) => {
        const agregado = obterJogador(
          jogador.id,
          jogador.nome,
          jogador.clubeId,
          jogador.posicao,
        );
        agregado.gols += jogador.gols;
        agregado.assistencias += jogador.assistencias;
      });
    } else if (competicao === "clube") {
      // Estatísticas do elenco abrangem todas as competições do clube,
      // sem acionar a simulação pesada de outras ligas do ranking global.
      const partidasDoClube = [...partidasLiga, ...partidasOutras].filter(
        (partida) =>
          partidaConcluida(partida) &&
          ((partida.casaId || partida.clubeCasaId) === estado?.clubeId ||
            (partida.foraId || partida.clubeForaId) === estado?.clubeId),
      );
      eventos = eventosDaPartidaRanking(partidasDoClube).filter(
        (evento) => evento.clubeId === estado?.clubeId,
      );
    } else if (competicao === estado?.liga) {
      eventos = eventosDaPartidaRanking(
        partidasLiga.filter(partidaConcluida),
      );
    } else {
      eventos = eventosDaPartidaRanking(
        partidasOutras.filter((partida) => partida.competicao === competicao),
      );
    }
    eventos.forEach((evento) => {
      const autor = obterJogador(
        evento.autorId,
        evento.autorNome,
        evento.clubeId,
        evento.autorPosicao,
      );
      if (
        autor &&
        !(
          (competicao === "global" || competicao === "clube" ||
            evento.competicao === competicao) &&
          estatisticasNpc.has(String(evento.autorId))
        )
      ) {
        autor.gols++;
      }
      const assistente = obterJogador(
        evento.assistenteId,
        evento.assistenteNome,
        evento.clubeId,
        evento.assistentePosicao,
      );
      if (
        assistente &&
        !(
          (competicao === "global" || competicao === "clube" ||
            evento.competicao === competicao) &&
          estatisticasNpc.has(String(evento.assistenteId))
        )
      ) {
        assistente.assistencias++;
      }
    });

    if (competicao === "global" || competicao === "clube") {
      const jogadorUsuario = obterJogador(
        estado.carreiraId,
        estado.nome,
        estado.clubeId,
        estado.posicao,
      );
      if (jogadorUsuario) {
        jogadorUsuario.gols = Math.max(
          jogadorUsuario.gols,
          Number(
            estado.estatisticas?.golsClube ?? estado.estatisticas?.gols,
          ) || 0,
        );
        jogadorUsuario.assistencias = Math.max(
          jogadorUsuario.assistencias,
          Number(
            estado.estatisticas?.assistenciasClube ??
              estado.estatisticas?.assistencias,
          ) || 0,
        );
      }
    }

    if (
      competicao === "global" &&
      modoRapidoAtivo() &&
      estado.premiosSimulacaoRapida?.versao === 8
    ) {
      (estado.premiosSimulacaoRapida.candidatos || []).forEach(
        ({ jogador, estatisticas }) => {
          if (!jogador?.id) return;
          const agregado = obterJogador(
            jogador.id,
            jogador.nome,
            jogador.clubeId,
            jogador.posicao,
          );
          if (!agregado) return;
          agregado.gols = Math.max(
            agregado.gols,
            Number(estatisticas?.gols) || 0,
          );
          agregado.assistencias = Math.max(
            agregado.assistencias,
            Number(estatisticas?.assistencias) || 0,
          );
        },
      );
      const jogadorUsuario = obterJogador(
        estado.carreiraId,
        estado.nome,
        estado.clubeId,
        estado.posicao,
      );
      if (jogadorUsuario) {
        jogadorUsuario.gols = Math.max(
          jogadorUsuario.gols,
          Number(
            estado.estatisticas?.golsClube ?? estado.estatisticas?.gols,
          ) || 0,
        );
        jogadorUsuario.assistencias = Math.max(
          jogadorUsuario.assistencias,
          Number(
            estado.estatisticas?.assistenciasClube ??
              estado.estatisticas?.assistencias,
          ) || 0,
        );
      }
    }

    const calendarioDisponivelParaCompeticao =
      competicao === "global" ||
      competicao === "clube" ||
      (estado?.partidas || []).some(
        (partida) => (partida.competicao || estado?.liga) === competicao,
      );
    if (calendarioDisponivelParaCompeticao) {
      estatisticasNpc.forEach((estatisticas) => {
        const agregado = obterJogador(
          estatisticas.id,
          estatisticas.nome,
          estatisticas.clubeId,
          estatisticas.posicao,
        );
        if (!agregado) return;
        agregado.gols = estatisticas.gols;
        agregado.assistencias = estatisticas.assistencias;
      });
    }

    const montarRanking = (metrica, desempate) => {
      const idsClubesLiga = new Set(
        (estado?.tabela || [])
          .filter((time) => !String(time.id).startsWith("__rodada__"))
          .map((time) => String(time.id)),
      );
      const idsCandidatosRapidos =
        competicao === "global" &&
        modoRapidoAtivo() &&
        estado.premiosSimulacaoRapida?.versao === 8
          ? (estado.premiosSimulacaoRapida.candidatos || [])
              .map(({ jogador }) => String(jogador?.id || ""))
              .filter(Boolean)
          : [];
      const idsConcorrentes = new Set([
        ...[...jogadores.values()]
          .filter((jogador) => idsClubesLiga.has(String(jogador.clubeId)))
          .map((jogador) => String(jogador.id)),
        ...estatisticasNpc.keys(),
        ...idsCandidatosRapidos,
        String(estado?.carreiraId || ""),
      ]);
      return [...jogadores.values()]
        .filter(
          (jogador) =>
            (competicao === "global" ||
              idsConcorrentes.has(String(jogador.id))) &&
            (jogador[metrica] > 0 || estatisticasNpc.has(String(jogador.id))),
        )
        .sort(
          (a, b) =>
            b[metrica] - a[metrica] ||
            b[desempate] - a[desempate] ||
            a.nome.localeCompare(b.nome, "pt-BR"),
        )
        .slice(0, 10)
        .map((jogador, indice) => ({
          ...jogador,
          posicao: indice + 1,
          clube:
            obterClube(jogador.clubeId)?.nome ||
            SELECOES.find((selecao) => selecao.id === jogador.clubeId)?.nome ||
            jogador.clubeId ||
            "Clube",
        }));
    };

    return {
      artilharia: montarRanking("gols", "assistencias"),
      assistencias: montarRanking("assistencias", "gols"),
    };
  }

  const PESOS_TITULOS_BOLA_DE_OURO = new Map([
    ["Copa do Mundo", 18],
    ["Copa do Mundo de Clubes", 15],
    ["Intercontinental", 13],
    ["Champions League", 12],
    ["Libertadores", 12],
    ["Eurocopa", 11],
    ["Copa América", 11],
    ["Olimpíadas", 8],
    ["Copa das Nações Africanas", 10],
    ["Copa da Ásia", 10],
    ["Copa Ouro", 10],
    ["Copa das Nações da OFC", 9],
    ["CONCACAF Champions Cup", 10],
    ["AFC Champions League", 10],
    ["CAF Champions League", 10],
    ["Europa League", 8],
    ["Copa Sul-Americana", 8],
    ["AFC Champions League 2", 7],
    ["CAF Confederation Cup", 7],
    ["Conference League", 6],
    ["Mundial Sub-20", 4],
    ["Mundial Sub-17", 3],
    ["Premier League", 11],
    ["La Liga", 10],
    ["Serie A", 10],
    ["Bundesliga", 10],
    ["Brasileirão", 10],
    ["Série A Br", 10],
    ["Ligue 1", 9],
    ["Primeira Liga", 8],
    ["Eredivisie", 8],
    ["Serie A Argentina", 9],
    ["Liga Profesional", 9],
    ["Liga BetPlay", 7],
    ["Primera División", 7],
    ["LigaPro", 7],
    ["Liga MX", 8],
    ["MLS Cup", 7],
    ["Saudi Pro League", 7],
    ["Carabao Cup", 5],
    ["Copa del Rey", 7],
    ["Coppa Italia", 7],
    ["DFB-Pokal", 7],
    ["Coupe de France", 6],
    ["Taça de Portugal", 6],
    ["KNVB Beker", 6],
    ["Copa do Brasil", 8],
    ["Copa Argentina", 7],
    ["Copa Colombia", 6],
    ["Copa Chile", 6],
    ["Copa Uruguay", 6],
    ["Copa Ecuador", 6],
    ["Copa Paraguay", 6],
    ["US Open Cup", 5],
    ["Copa MX", 5],
    ["King's Cup", 5],
    ["Emperor's Cup", 5],
    ["Carioca", 3],
    ["Paulistão", 3],
    ["Gauchão", 2],
    ["Mineiro", 3],
    ["Baianão", 2],
    ["Pernambucano", 2],
    ["Cearense", 2],
  ]);

  const FATORES_DIFICULDADE_LIGAS = new Map([
    ["Premier League", 1.35],
    ["Serie A", 1.24],
    ["La Liga", 1.22],
    ["Bundesliga", 1.18],
    ["Brasileirão", 1],
    ["Argentine Primera División", 1.07],
    ["Primeira Liga", 1.05],
    ["Ligue 1", 1.03],
    ["Eredivisie", 1.02],
    ["Süper Lig", 0.98],
    ["Belgian Pro League", 0.96],
    ["Scottish Premiership", 0.95],
    ["Swiss Super League", 0.92],
    ["Austrian Bundesliga", 0.92],
    ["Russian Premier League", 0.91],
    ["Ukrainian Premier League", 0.86],
    ["Greek Super League", 0.86],
    ["Colombian Primera A", 0.9],
    ["Chilean Primera División", 0.86],
    ["Uruguayan Primera División", 0.85],
    ["Ecuadorian Serie A", 0.83],
    ["Paraguayan Primera División", 0.81],
    ["Liga MX", 0.94],
    ["MLS", 0.88],
    ["Saudi Pro League", 0.88],
    ["J1 League", 0.86],
    ["K League 1", 0.81],
    ["Chinese Super League", 0.79],
    ["Ekstraklasa", 0.8],
    ["Australian A-League", 0.77],
    ["Egyptian Premier League", 0.82],
    ["Moroccan Botola", 0.77],
    ["South African Premier Division", 0.74],
    ["Carioca", 0.68],
    ["Paulistão", 0.67],
    ["Mineiro", 0.65],
    ["Gauchão", 0.64],
    ["Baianão", 0.61],
    ["Pernambucano", 0.6],
    ["Cearense", 0.59],
    ["League One", 0.66],
    ["EFL League One", 0.66],
    ["Série A Br", 1.15],
    ["Liga Profesional", 1.07],
    ["Liga BetPlay", 0.9],
    ["Primera División", 0.85],
    ["LigaPro", 0.83],
    ["MLS Cup", 0.88],
    ["A-League", 0.77],
    ["Betway Premiership", 0.74],
    ["Botola Pro", 0.77],
  ]);

  const TITULOS_GLOBAIS_BOLA_DE_OURO = new Set([
    "Copa do Mundo",
    "Copa do Mundo de Clubes",
    "Intercontinental",
  ]);

  const FATORES_DIFICULDADE_CONTINENTAIS = new Map([
    ["Champions League", 1.4],
    ["Libertadores", 1.1],
    ["Eurocopa", 1.18],
    ["Copa América", 1.14],
    ["CONCACAF Champions Cup", 0.98],
    ["Copa das Nações Africanas", 0.86],
    ["CAF Champions League", 0.82],
    ["AFC Champions League", 0.9],
    ["Copa da Ásia", 0.9],
    ["Copa Ouro", 0.88],
    ["Copa das Nações da OFC", 0.72],
    ["Copa Sul-Americana", 1.02],
    ["Europa League", 1.08],
    ["Conference League", 0.96],
    ["AFC Champions League 2", 0.78],
    ["CAF Confederation Cup", 0.72],
  ]);

  const COMPETICOES_ESTADUAIS_BOLA_DE_OURO = new Set([
    "Carioca",
    "Paulistão",
    "Gauchão",
    "Mineiro",
    "Baianão",
    "Pernambucano",
    "Cearense",
  ]);

  function obterFatorDificuldadeLiga(liga) {
    return FATORES_DIFICULDADE_LIGAS.get(liga) || 0.78;
  }

  function obterFatorDificuldadeCompeticao(competicao, ligaFallback) {
    if (FATORES_DIFICULDADE_CONTINENTAIS.has(competicao)) {
      return FATORES_DIFICULDADE_CONTINENTAIS.get(competicao);
    }
    const fatorLiga = obterFatorDificuldadeLiga(ligaFallback);
    if (COMPETICOES_ESTADUAIS_BOLA_DE_OURO.has(competicao)) {
      return competicao === ligaFallback ? fatorLiga : fatorLiga * 0.62;
    }
    if (FATORES_DIFICULDADE_LIGAS.has(competicao)) {
      return obterFatorDificuldadeLiga(competicao);
    }
    return fatorLiga;
  }

  async function obterEstatisticasPonderadasBolaDeOuro() {
    const modoRapido = modoRapidoAtivo();
    if (
      cacheEstatisticasBolaDeOuro?.versao === versaoResultados &&
      cacheEstatisticasBolaDeOuro?.modoRapido === modoRapido
    ) {
      return cacheEstatisticasBolaDeOuro.estatisticas;
    }
    const estatisticas = new Map();
    const obterJogador = (id, clubeId = "") => {
      if (!id) return null;
      const chave = String(id);
      if (!estatisticas.has(chave)) {
        estatisticas.set(chave, {
          clubeId,
          gols: 0,
          assistencias: 0,
          golsPonderados: 0,
          assistenciasPonderadas: 0,
          jogos: 0,
          jogosLiga: 0,
          jogosReferencia: 0,
          vitorias: 0,
          jogosSemSofrer: 0,
          desarmes: 0,
          defesas: 0,
        });
      }
      const jogador = estatisticas.get(chave);
      if (clubeId) jogador.clubeId = clubeId;
      return jogador;
    };

    const partidasLiga = (estado?.rodadas || []).flatMap((rodada) => rodada);
    const partidasOutras = (estado?.partidas || []).filter(
      (partida) =>
        partida.status === "concluida" && partida.competicao !== estado?.liga,
    );
    const partidas = [...partidasLiga, ...partidasOutras].filter(
      (partida) =>
        partida.status === "concluida" || partida.status === "concluido",
    );
      const estatisticasNpc = obterEstatisticasCalendarioNpc();
    if (!modoRapido && estado?.clubeId) {
      [...estatisticasNpc.entries()].forEach(([id, estatisticas]) => {
        if (String(estatisticas.clubeId) === String(estado.clubeId))
          estatisticasNpc.delete(id);
      });
    }

    for (const [indicePartida, partida] of partidas.entries()) {
      const competicao = partida.competicao || estado?.liga || "";
      const casaId = partida.casaId || partida.clubeCasaId;
      const foraId = partida.foraId || partida.clubeForaId;
      const golsCasa = Number(partida.golsCasa);
      const golsFora = Number(partida.golsFora);
      const participantes = Array.isArray(partida.jogadoresParticipantes)
        ? partida.jogadoresParticipantes
        : [];

      participantes.forEach((jogador) => {
        const agregado = obterJogador(jogador.id, jogador.clubeId);
        if (!agregado) return;
        agregado.jogos++;
        if (competicao === estado?.liga) agregado.jogosLiga++;
        const clubeId = jogador.clubeId;
        const venceu =
          clubeId === casaId
            ? golsCasa > golsFora
            : clubeId === foraId
              ? golsFora > golsCasa
              : false;
        const semSofrer =
          clubeId === casaId
            ? golsFora === 0
            : clubeId === foraId
              ? golsCasa === 0
              : false;
        if (venceu) agregado.vitorias++;
        if (semSofrer) agregado.jogosSemSofrer++;
        agregado.desarmes += Math.max(0, Number(jogador.desarmes) || 0);
        agregado.defesas += Math.max(0, Number(jogador.defesas) || 0);
      });

      const envolvidosNoJogo = new Set(
        participantes.map((jogador) => String(jogador.id)),
      );
      (partida.eventosIndividuais || []).forEach((evento) => {
        // Compatibilidade com partidas antigas, salvas antes do registro das escalações.
        [evento.autorId, evento.assistenteId].filter(Boolean).forEach((id) => {
          const chave = String(id);
          if (!envolvidosNoJogo.has(chave)) {
            const envolvido = obterJogador(id, evento.clubeId);
            if (envolvido) envolvidosNoJogo.add(chave);
          }
        });
        const fator = obterFatorDificuldadeCompeticao(
          competicao,
          obterClube(evento.clubeId)?.liga,
        );
        const autor = obterJogador(evento.autorId, evento.clubeId);
        if (
          autor &&
          !(
            competicao === estado?.liga &&
            estatisticasNpc.has(String(evento.autorId))
          )
        ) {
          autor.gols++;
          autor.golsPonderados += fator;
        }
        const assistente = obterJogador(evento.assistenteId, evento.clubeId);
        if (
          assistente &&
          !(
            competicao === estado?.liga &&
            estatisticasNpc.has(String(evento.assistenteId))
          )
        ) {
          assistente.assistencias++;
          assistente.assistenciasPonderadas += fator;
        }
      });
      if (!participantes.length) {
        envolvidosNoJogo.forEach((id) => {
          const envolvido = obterJogador(id);
          if (envolvido) {
            envolvido.jogos++;
            if (competicao === estado?.liga) envolvido.jogosLiga++;
          }
        });
      }
      if (indicePartida % 16 === 15) {
        atualizarProgressoCarregamento(
          91 + (indicePartida / Math.max(1, partidas.length)) * 4,
          `Fechando a temporada ${estado.ano}... analisando partidas (${indicePartida + 1}/${partidas.length})`,
        );
        await cederTempoAoNavegador();
      }
    }

    if (estado?.simulacaoRapida) {
      (estado.partidas || []).forEach((partida) => {
        if (
          !partida.simulacaoRapida ||
          !partida.participou ||
          String(partida.tipo || "").includes("selecao")
        ) {
          return;
        }
        const clubeId = partida.casa ? partida.casaId : partida.foraId;
        if (clubeId !== estado.clubeId) return;
        const agregado = obterJogador(estado.carreiraId, clubeId);
        if (!agregado) return;
        const competicao = partida.competicao || estado.liga || "";
        const fator = obterFatorDificuldadeCompeticao(
          competicao,
          obterClube(clubeId)?.liga || "",
        );
        const gols = Math.max(0, Number(partida.golsJogador) || 0);
        const assistencias = Math.max(
          0,
          Number(partida.assistenciasJogador) || 0,
        );
        agregado.jogos++;
        if (competicao === estado.liga) agregado.jogosLiga++;
        agregado.gols += gols;
        agregado.assistencias += assistencias;
        agregado.golsPonderados += gols * fator;
        agregado.assistenciasPonderadas += assistencias * fator;
      });
    }

    obterRankingOutrasLigas().forEach((jogador) => {
      const agregado = obterJogador(jogador.id, jogador.clubeId);
      if (!agregado) return;
      const fator = obterFatorDificuldadeCompeticao(
        obterClube(jogador.clubeId)?.liga || "",
        obterClube(jogador.clubeId)?.liga,
      );
      const gols = Math.max(0, Number(jogador.gols) || 0);
      const assistencias = Math.max(0, Number(jogador.assistencias) || 0);
      agregado.gols += gols;
      agregado.assistencias += assistencias;
      agregado.golsPonderados += gols * fator;
      agregado.assistenciasPonderadas += assistencias * fator;
      agregado.jogos = estado?.simulacaoRapida
        ? agregado.jogos + (Number(jogador.jogos) || 0)
        : Math.max(agregado.jogos, Number(jogador.jogos) || 0);
      agregado.jogosLiga = estado?.simulacaoRapida
        ? agregado.jogosLiga +
          (Number(jogador.jogosLiga ?? jogador.jogos) || 0)
        : Math.max(
            agregado.jogosLiga,
            Number(jogador.jogosLiga ?? jogador.jogos) || 0,
          );
      agregado.jogosReferencia = Math.max(
        agregado.jogosReferencia,
        Number(jogador.jogosReferencia) || 0,
      );
      agregado.vitorias = Math.max(
        agregado.vitorias,
        Number(jogador.vitorias) || 0,
      );
      agregado.jogosSemSofrer = Math.max(
        agregado.jogosSemSofrer,
        Number(jogador.jogosSemSofrer) || 0,
      );
      agregado.desarmes = Math.max(
        agregado.desarmes || 0,
        Number(jogador.desarmes) || 0,
      );
      agregado.defesas = Math.max(
        agregado.defesas || 0,
        Number(jogador.defesas) || 0,
      );
    });

    estatisticasNpc.forEach((estatisticas) => {
      const agregado = obterJogador(estatisticas.id, estatisticas.clubeId);
      if (!agregado) return;
      const fator = obterFatorDificuldadeCompeticao(
        estado?.liga || "",
        estado?.liga || "",
      );
      agregado.gols = estatisticas.gols;
      agregado.assistencias = estatisticas.assistencias;
      agregado.golsPonderados = estatisticas.gols * fator;
      agregado.assistenciasPonderadas = estatisticas.assistencias * fator;
      agregado.jogos = estatisticas.jogos;
      agregado.jogosLiga = estatisticas.jogosLiga;
      agregado.jogosReferencia = estado.rodadas.length;
    });

    cacheEstatisticasBolaDeOuro = {
      versao: versaoResultados,
      modoRapido,
      estatisticas,
    };
    return estatisticas;
  }

  function obterCategoriaBolaDeOuro(posicao) {
    const pos = String(posicao || "").toUpperCase();
    if (pos === "GOL") return "goleiro";
    if (["ZCE", "ZCD", "LE", "LD"].includes(pos)) return "defensor";
    if (["ME", "MC", "MD"].includes(pos)) return "meio-campista";
    if (["PE", "CA", "PD"].includes(pos)) return "atacante";
    return "";
  }

  function calcularDesempenhoBolaDeOuro(jogador, dados, liga = "") {
    const jogos = Math.max(0, Number(dados.jogos) || 0);
    const gols = Math.max(0, Number(dados.gols ?? jogador.gols) || 0);
    const assistencias = Math.max(
      0,
      Number(dados.assistencias ?? jogador.assistencias) || 0,
    );
    const fatorDificuldadeLiga = obterFatorDificuldadeCompeticao(liga, liga);
    const obterEstatisticaPonderada = (valor, registrado, ponderado) => {
      const totalRegistrado = Math.max(0, Number(registrado) || 0);
      const totalPonderado = Math.max(0, Number(ponderado) || 0);
      if (totalRegistrado > 0 && totalPonderado > 0) {
        return totalPonderado * (valor / totalRegistrado);
      }
      return valor * fatorDificuldadeLiga;
    };
    const golsPonderados = obterEstatisticaPonderada(
      gols,
      dados.gols,
      dados.golsPonderados,
    );
    const assistenciasPonderadas = obterEstatisticaPonderada(
      assistencias,
      dados.assistencias,
      dados.assistenciasPonderadas,
    );
    const desarmes = Math.max(0, Number(dados.desarmes) || 0);
    const defesas = Math.max(0, Number(dados.defesas) || 0);
    const jogosSemSofrer = Math.max(0, Number(dados.jogosSemSofrer) || 0);
    const categoria = obterCategoriaBolaDeOuro(jogador.posicao);
    const taxa = (valor) => (jogos > 0 ? valor / jogos : 0);
    const pontuarTaxa = (valor, referencia) =>
      Math.max(0, Math.min(100, (valor / referencia) * 100));
    const golsPorJogo = taxa(gols);
    const assistenciasPorJogo = taxa(assistencias);
    const golsPonderadosPorJogo = taxa(golsPonderados);
    const assistenciasPonderadasPorJogo = taxa(assistenciasPonderadas);
    const desarmesPorJogo = taxa(desarmes);
    const defesasPorJogo = taxa(defesas);
    const jogosSemSofrerPorJogo = taxa(jogosSemSofrer);
    if (!categoria) {
      return {
        categoria,
        notaIndividual: 0,
        temContribuicaoIndividual: false,
        gols,
        assistencias,
        jogos,
        desarmes,
        defesas,
        jogosSemSofrer,
        golsPorJogo,
        assistenciasPorJogo,
        golsPonderados,
        assistenciasPonderadas,
        golsPonderadosPorJogo,
        assistenciasPonderadasPorJogo,
        desarmesPorJogo,
        defesasPorJogo,
        jogosSemSofrerPorJogo,
      };
    }
    let desempenho;

    if (categoria === "atacante") {
      const desempenhoPorJogo =
        pontuarTaxa(golsPonderadosPorJogo, 0.75) * 0.6 +
        pontuarTaxa(assistenciasPonderadasPorJogo, 0.45) * 0.4;
      const desempenhoAcumulado =
        pontuarTaxa(golsPonderados, 20) * 0.6 +
        pontuarTaxa(assistenciasPonderadas, 12) * 0.4;
      desempenho = desempenhoPorJogo * 0.55 + desempenhoAcumulado * 0.45;
    } else if (categoria === "meio-campista") {
      const desempenhoPorJogo =
        pontuarTaxa(golsPonderadosPorJogo, 0.3) * 0.25 +
        pontuarTaxa(assistenciasPonderadasPorJogo, 0.5) * 0.35 +
        pontuarTaxa(desarmesPorJogo, 1.8) * 0.4;
      const desempenhoAcumulado =
        pontuarTaxa(golsPonderados, 10) * 0.25 +
        pontuarTaxa(assistenciasPonderadas, 15) * 0.35 +
        pontuarTaxa(desarmes, 80) * 0.4;
      desempenho = desempenhoPorJogo * 0.55 + desempenhoAcumulado * 0.45;
    } else if (categoria === "defensor") {
      desempenho =
        pontuarTaxa(desarmesPorJogo, 1.8) * 0.35 +
        pontuarTaxa(jogosSemSofrerPorJogo, 0.35) * 0.35 +
        pontuarTaxa(golsPonderadosPorJogo, 0.12) * 0.15 +
        pontuarTaxa(assistenciasPonderadasPorJogo, 0.18) * 0.15;
    } else {
      desempenho =
        pontuarTaxa(defesasPorJogo, 3) * 0.55 +
        pontuarTaxa(jogosSemSofrerPorJogo, 0.35) * 0.45;
    }

    const overall = Math.max(0, Math.min(100, Number(jogador.overall) || 0));
    const notaIndividual = Math.max(
      0,
      Math.min(100, desempenho * 0.95 + overall * 0.05),
    );
    const temDesempenhoDefensivo =
      categoria === "defensor"
        ? desarmes > 0 || jogosSemSofrer > 0
        : categoria === "goleiro"
          ? defesas > 0 || jogosSemSofrer > 0
          : false;

    return {
      categoria,
      notaIndividual,
      temContribuicaoIndividual:
        categoria === "atacante"
          ? gols > 0 || assistencias > 0
          : categoria === "meio-campista"
            ? gols > 0 || assistencias > 0 || desarmes > 0
            : temDesempenhoDefensivo || gols > 0 || assistencias > 0,
      gols,
      assistencias,
      jogos,
      desarmes,
      defesas,
      jogosSemSofrer,
      golsPorJogo,
      assistenciasPorJogo,
      golsPonderados,
      assistenciasPonderadas,
      golsPonderadosPorJogo,
      assistenciasPonderadasPorJogo,
      desarmesPorJogo,
      defesasPorJogo,
      jogosSemSofrerPorJogo,
    };
  }

  function calcularPesoTituloBolaDeOuro(titulo, liga) {
    let pesoBase = 1;
    if (PESOS_TITULOS_BOLA_DE_OURO.has(titulo)) {
      pesoBase = PESOS_TITULOS_BOLA_DE_OURO.get(titulo);
    } else if (/supercopa|super cup/i.test(titulo)) {
      pesoBase = 3;
    } else if (
      /estadual|carioca|paulist[aã]o|gauch[aã]o|mineiro|baian[aã]o|pernambucano|cearense/i.test(
        titulo,
      )
    ) {
      pesoBase = 2;
    } else if (/liga|league|division|división|brasileir[aã]o/i.test(titulo)) {
      pesoBase = 7;
    } else if (/copa|cup|pokal|taça/i.test(titulo)) {
      pesoBase = 4;
    }
    if (TITULOS_GLOBAIS_BOLA_DE_OURO.has(titulo)) return pesoBase;
    const fatorCompeticao = FATORES_DIFICULDADE_CONTINENTAIS.get(titulo);
    return pesoBase * (fatorCompeticao || obterFatorDificuldadeLiga(liga));
  }

  function calcularNotaTitulosIndividuaisBolaDeOuro(titulos) {
    const pontos = [...new Set((titulos || []).filter(Boolean))].reduce(
      (total, titulo) => {
        const nome = String(titulo).toLocaleLowerCase("pt-BR");
        if (nome === "bola de ouro") return total;
        if (/chuteira de ouro|artilheiro|artilheira|golden boot/.test(nome)) {
          return total + 10;
        }
        if (/luva de ouro|goleiro do ano|defensor do ano/.test(nome)) {
          return total + 8;
        }
        return total + 5;
      },
      0,
    );
    return Math.min(100, pontos * 10);
  }

  function obterJogosReferenciaClube(clubeId, estatisticas = {}) {
    const partidasLiga = (estado?.rodadas || []).flatMap((rodada) => rodada);
    const jogosLiga = partidasLiga.filter(
      (partida) => partida.casaId === clubeId || partida.foraId === clubeId,
    ).length;
    if (jogosLiga > 0) return jogosLiga;
    return Math.max(0, Number(estatisticas.jogosReferencia) || 0);
  }

  function ordenarClubesCampanha(
    clubes,
    identificador,
    usarTabelaReal = false,
  ) {
    if (usarTabelaReal) {
      const posicoes = new Map(
        (estado.tabela || [])
          .filter((time) => !String(time.id).startsWith("__rodada__"))
          .map((time) => [time.id, time]),
      );
      if (clubes.every((clube) => posicoes.has(clube.id))) {
        return [...clubes].sort((a, b) => {
          const timeA = posicoes.get(a.id);
          const timeB = posicoes.get(b.id);
          return (
            Number(timeB.pts || 0) - Number(timeA.pts || 0) ||
            Number(timeB.gp || 0) -
              Number(timeB.gc || 0) -
              (Number(timeA.gp || 0) - Number(timeA.gc || 0)) ||
            Number(timeB.gp || 0) - Number(timeA.gp || 0) ||
            String(a.nome || "").localeCompare(String(b.nome || ""), "pt-BR")
          );
        });
      }
    }

    const sorteador = criarSorteadorRanking(`${estado.ano}:${identificador}`);
    return clubes
      .map((clube) => ({
        clube,
        nivel: forcaClube(clube) * (0.9 + sorteador() * 0.2),
      }))
      .sort(
        (a, b) =>
          b.nivel - a.nivel ||
          String(a.clube.nome || "").localeCompare(
            String(b.clube.nome || ""),
            "pt-BR",
          ),
      )
      .map((item) => item.clube);
  }

  function obterNivelCampanha(indice, tipo, vagasContinentais) {
    if (indice === 0) return 1;
    if (indice === 1) return 0.75;
    if (tipo === "liga" && indice < 4) return 0.5;
    if (indice < 8) return 0.3;
    if (tipo === "liga" && indice < vagasContinentais) return 0.15;
    return 0;
  }

  function obterResultadosColetivosTemporada() {
    const clubes = clubesDisponiveis().filter((clube) => clube.tipo !== "base");
    const jogosUsuario = contarJogosConcluidosTemporada();
    const modoRapido = modoRapidoAtivo();
    const titulosUsuario = [...new Set(estado.trofeusClube || [])]
      .sort()
      .join("|");
    const classificacaoUsuario = (estado.tabela || [])
      .filter((time) => !String(time.id).startsWith("__rodada__"))
      .map(
        (time) =>
          `${time.id}:${Number(time.pts) || 0}:${Number(time.gp) || 0}:${Number(time.gc) || 0}`,
      )
      .sort()
      .join("|");
    const cache = estado.resultadosColetivosTemporada;
    if (
      cache?.versao === 3 &&
      cache.ano === estado.ano &&
      cache.modoRapido === modoRapido &&
      cache.jogosUsuario === jogosUsuario &&
      cache.titulosUsuario === titulosUsuario &&
      cache.classificacaoUsuario === classificacaoUsuario
    ) {
      return new Map(
        (cache.clubes || []).map(([id, campanhas]) => [id, campanhas]),
      );
    }

    const campanhasPorClube = new Map(clubes.map((clube) => [clube.id, []]));
    const nomesPorLiga = new Map();
    const ligas = new Map();
    const titulosReais = new Set(estado.trofeusClube || []);
    clubes.forEach((clube) => {
      const nomes = obterNomesTrofeusClube(clube.id);
      nomesPorLiga.set(clube.liga, nomes);
      if (!ligas.has(clube.liga)) ligas.set(clube.liga, []);
      ligas.get(clube.liga).push(clube);
    });

    const registrarCampanha = (titulo, participantes, tipo, identificador) => {
      if (!titulo || participantes.length === 0) return;
      const participantesDaCampanha = [...participantes];
      if (
        titulosReais.has(titulo) &&
        !participantesDaCampanha.some((clube) => clube.id === estado.clubeId)
      ) {
        const clubeUsuario = clubes.find(
          (clube) => clube.id === estado.clubeId,
        );
        if (clubeUsuario) participantesDaCampanha.push(clubeUsuario);
      }
      const ordem = ordenarClubesCampanha(
        participantesDaCampanha,
        identificador,
        tipo === "liga" && participantesDaCampanha[0]?.liga === estado.liga,
      );
      const ligaComResultadoReal =
        tipo === "liga" && participantesDaCampanha[0]?.liga === estado.liga;
      if (titulosReais.has(titulo) && !ligaComResultadoReal) {
        const indiceUsuario = ordem.findIndex(
          (clube) => clube.id === estado.clubeId,
        );
        if (indiceUsuario > 0) {
          ordem.unshift(...ordem.splice(indiceUsuario, 1));
        }
      }
      const vagasContinentais =
        tipo === "liga"
          ? participantesDaCampanha.filter((clube) => {
              const continental = determinarCompeticaoContinental(clube.id);
              return continental.principal || continental.secundaria;
            }).length
          : 0;
      ordem.forEach((clube, indice) => {
        const nivel = obterNivelCampanha(indice, tipo, vagasContinentais);
        campanhasPorClube.get(clube.id)?.push({
          titulo,
          nivel,
          tipo,
          posicao: indice + 1,
        });
      });
    };

    ligas.forEach((participantes, liga) => {
      const nomes = nomesPorLiga.get(liga) || {};
      registrarCampanha(nomes.liga, participantes, "liga", `${liga}:liga`);
      registrarCampanha(nomes.copa, participantes, "mata-mata", `${liga}:copa`);
    });

    const clubesPorId = new Map(clubes.map((clube) => [clube.id, clube]));
    const clubesPorCompeticao = new Map(
      Object.keys(CONTINENTAL_CONFS)
        .map((competicao) => [
          competicao,
          (obterParticipantesContinental(competicao) || [])
            .map((id) => clubesPorId.get(id))
            .filter(Boolean),
        ])
        .filter(([, participantes]) => participantes.length > 0),
    );
    const campeoesContinentais = [];
    clubesPorCompeticao.forEach((participantes, titulo) => {
      registrarCampanha(
        titulo,
        participantes,
        "mata-mata",
        `continental:${titulo}`,
      );
      const campeao = participantes.find((clube) =>
        campanhasPorClube
          .get(clube.id)
          ?.some(
            (campanha) => campanha.titulo === titulo && campanha.nivel === 1,
          ),
      );
      if (campeao) campeoesContinentais.push(campeao);
    });
    const participantesMundiais = [
      ...new Map(
        campeoesContinentais.map((clube) => [clube.id, clube]),
      ).values(),
    ];
    registrarCampanha(
      "Copa do Mundo de Clubes",
      participantesMundiais,
      "mata-mata",
      "club-world-cup",
    );
    registrarCampanha(
      "Intercontinental",
      participantesMundiais,
      "mata-mata",
      "intercontinental",
    );

    const resultados = [...campanhasPorClube.entries()];
    estado.resultadosColetivosTemporada = {
      versao: 3,
      ano: estado.ano,
      modoRapido,
      jogosUsuario,
      titulosUsuario,
      classificacaoUsuario,
      clubes: resultados,
    };
    return new Map(resultados);
  }

  function gerarCandidatosBolaDeOuroRapida() {
    const cache = estado.premiosSimulacaoRapida;
    if (
      cache?.versao === 8 &&
      cache.ano === estado.ano &&
      Array.isArray(cache.candidatos)
    ) {
      return cache.candidatos;
    }

    const posicoesElegiveis = ["CA", "PE", "PD", "ME", "MC", "MD"];
    const ligasPrincipais = new Set([
      "Premier League",
      "La Liga",
      "Serie A",
      "Bundesliga",
      "Ligue 1",
      "Brasileirão",
    ]);
    const {
      idControlado: idJogadorControlado,
      jogadores: jogadoresReais,
    } = obterDadosJogadoresReaisDaCarreira();
    const poolPorId = new Map();
    jogadoresReais.forEach((cadastro) => {
      if (cadastro.id === idJogadorControlado) return;
      const posicao = obterPosicaoJogadorRealNaTemporada(
        cadastro,
        estado.ano,
      );
      if (!posicoesElegiveis.includes(posicao)) return;
      const clubeId = clubeJogadorRealNaTemporada(cadastro, estado.ano);
      const clube = obterClube(clubeId);
      if (!clube || clube.tipo === "base") return;
      const id = `real:${cadastro.id}`;
      poolPorId.set(id, {
        jogador: {
          id,
          nome: cadastro.nome,
          posicao,
          clubeId,
          idade: Number(estado.ano) - Number(cadastro.anoNascimento),
          pesoRanking:
            calcularPesoRankingReal(cadastro, estado.ano) || 1,
          fatorPico: Math.min(
            1.5,
            (typeof calcularFatorPicoJogador === "function"
              ? calcularFatorPicoJogador(cadastro, estado.ano)
              : 0) *
              (typeof obterMultiplicadorTemporadaLendaria === "function"
                ? obterMultiplicadorTemporadaLendaria(cadastro, estado.ano)
                : 1),
          ),
        },
        realEmLigaPrincipal: ligasPrincipais.has(clube.liga),
      });
    });

    const clubesFallback = clubesDisponiveis().filter(
      (clube) => clube.id && clube.tipo !== "base",
    );
    for (let indice = clubesFallback.length - 1; indice > 0; indice--) {
      const outroIndice = Math.floor(Math.random() * (indice + 1));
      [clubesFallback[indice], clubesFallback[outroIndice]] = [
        clubesFallback[outroIndice],
        clubesFallback[indice],
      ];
    }
    clubesFallback.slice(0, 8).forEach((clube) => {
      posicoesElegiveis.forEach((posicao) => {
        obterJogadoresPosicaoDistribuicao(clube.id, posicao).forEach(
          (jogador) => {
            if (
              String(jogador.id).startsWith("real:") ||
              poolPorId.has(String(jogador.id))
            ) return;
            poolPorId.set(String(jogador.id), {
              jogador: { ...jogador, clubeId: clube.id },
              realEmLigaPrincipal: false,
            });
          },
        );
      });
    });

    const pool = [...poolPorId.values()];
    const candidatos = [];
    while (candidatos.length < 10 && pool.length) {
      const reaisPrincipais = pool.filter((item) => item.realEmLigaPrincipal);
      const selecionarReal = reaisPrincipais.length && Math.random() < 0.7;
      const disponiveis = selecionarReal ? reaisPrincipais : pool;
      const escolhido = escolherComPesoRanking(
        disponiveis,
        (item) => Number(item.jogador.pesoRanking) || 1,
        Math.random,
      );
      if (!escolhido) break;
      pool.splice(pool.indexOf(escolhido), 1);
      candidatos.push({ jogador: escolhido.jogador, estatisticas: null });
    }

    estado.premiosSimulacaoRapida = {
      versao: 8,
      ano: estado.ano,
      candidatos,
    };
    return candidatos;
  }

  async function premiarBolaDeOuro(temporada, estatisticas, historicoCarreira = []) {
    atualizarProgressoCarregamento(
      91,
      `Fechando ${estado.ano}... preparando premiações individuais`,
    );
    await cederTempoAoNavegador();
    const candidatosRapidos = modoRapidoAtivo()
      ? gerarCandidatosBolaDeOuroRapida()
      : [];
    const candidatos = new Map();
    const adicionarCandidato = (jogador) => {
      if (!jogador?.id) return;
      const chave = String(jogador.id);
      const candidato = candidatos.get(chave) || {
        ...jogador,
        gols: 0,
        assistencias: 0,
      };
      candidato.gols = Math.max(
        Number(candidato.gols) || 0,
        Number(jogador.gols) || 0,
      );
      candidato.assistencias = Math.max(
        Number(candidato.assistencias) || 0,
        Number(jogador.assistencias) || 0,
      );
      if (jogador.ehUsuario) candidato.ehUsuario = true;
      candidato.nome = jogador.nome || candidato.nome;
      candidato.clubeId = jogador.clubeId || candidato.clubeId;
      candidato.posicao = jogador.posicao || candidato.posicao;
      candidato.overall = Math.max(
        Number(candidato.overall) || 0,
        Number(jogador.overall) || 0,
      );
      candidatos.set(chave, candidato);
    };

    if (modoRapidoAtivo()) {
      candidatosRapidos.forEach(({ jogador }) => adicionarCandidato(jogador));
    } else {
      obterRankingOutrasLigas().forEach(adicionarCandidato);
      Object.entries(estado.elencosLiga || {}).forEach(([clubeId, elenco]) => {
        (elenco || []).forEach((jogador) =>
          adicionarCandidato({ ...jogador, clubeId }),
        );
      });
    }
    const estatisticasNpc = modoRapidoAtivo()
      ? new Map()
      : obterEstatisticasCalendarioNpc();
    if (!modoRapidoAtivo()) {
      estatisticasNpc.forEach((estatisticasNpcJogador) => {
        adicionarCandidato(estatisticasNpcJogador);
        const candidato = candidatos.get(String(estatisticasNpcJogador.id));
        candidato.gols = estatisticasNpcJogador.gols;
        candidato.assistencias = estatisticasNpcJogador.assistencias;
      });
    }

    const idUsuario = String(estado.carreiraId);
    const clubeUsuario = obterClube(estado.clubeId);
    const usuarioElegivel = !!clubeUsuario && clubeUsuario.tipo !== "base";
    if (usuarioElegivel) {
      adicionarCandidato({
        ...(candidatos.get(idUsuario) || {}),
        id: idUsuario,
        nome: estado.nome,
        clubeId: estado.clubeId,
        posicao: estado.posicao,
        overall: estado.overall,
        gols: Number(estatisticas.golsClube ?? estatisticas.gols) || 0,
        assistencias:
          Number(estatisticas.assistenciasClube ?? estatisticas.assistencias) ||
          0,
        ehUsuario: true,
      });
    } else {
      candidatos.delete(idUsuario);
    }

    const campanhasPorClube = obterResultadosColetivosTemporada();
    const estatisticasPonderadas = new Map(
      await obterEstatisticasPonderadasBolaDeOuro(),
    );
    const rankingCandidatosRapidos =
      estado.rankingGlobalOutrasLigas?.jogadores || [];
    candidatosRapidos.forEach((candidato) => {
      const { jogador } = candidato;
      const dadosSimulados = rankingCandidatosRapidos.find(
        (item) => String(item.id) === String(jogador.id),
      );
      const gols = Math.max(0, Number(dadosSimulados?.gols) || 0);
      const assistencias = Math.max(
        0,
        Number(dadosSimulados?.assistencias) || 0,
      );
      const fatorLiga = obterFatorDificuldadeCompeticao(
        obterClube(jogador.clubeId)?.liga || "",
        obterClube(jogador.clubeId)?.liga || "",
      );
      candidato.estatisticas = {
        clubeId: jogador.clubeId,
        gols,
        assistencias,
        golsPonderados: gols * fatorLiga,
        assistenciasPonderadas: assistencias * fatorLiga,
        jogos: Number(dadosSimulados?.jogos) || 0,
        jogosLiga: Number(dadosSimulados?.jogosLiga) || 0,
        jogosReferencia:
          Number(dadosSimulados?.jogosReferencia) ||
          obterJogosReferenciaClube(jogador.clubeId),
        vitorias: Number(dadosSimulados?.vitorias) || 0,
        jogosSemSofrer: Number(dadosSimulados?.jogosSemSofrer) || 0,
        desarmes: Number(dadosSimulados?.desarmes) || 0,
        defesas: Number(dadosSimulados?.defesas) || 0,
      };
      estatisticasPonderadas.set(
        String(jogador.id),
        candidato.estatisticas,
      );
    });
    if (!modoRapidoAtivo()) estatisticasNpc.forEach((estatisticasNpc) => {
      const id = String(estatisticasNpc.id);
      const dados = estatisticasPonderadas.get(id) || {};
      const fatorLiga = obterFatorDificuldadeCompeticao(
        estado.liga || "",
        estado.liga || "",
      );
      estatisticasPonderadas.set(id, {
        ...dados,
        clubeId: estatisticasNpc.clubeId,
        gols: estatisticasNpc.gols,
        assistencias: estatisticasNpc.assistencias,
        golsPonderados: estatisticasNpc.gols * fatorLiga,
        assistenciasPonderadas: estatisticasNpc.assistencias * fatorLiga,
        jogos: estatisticasNpc.jogos,
        jogosLiga: estatisticasNpc.jogosLiga,
        jogosReferencia: estado.rodadas.length,
      });
    });
    temporada.trofeusIndividuais = (temporada.trofeusIndividuais || []).filter(
      (titulo) => titulo !== "Chuteira de Ouro",
    );
    const golsPonderadosMaximos = [...estatisticasPonderadas.entries()]
      .filter(
        ([id, dados]) =>
          (!modoRapidoAtivo() || candidatos.has(String(id))) &&
          dados.gols > 0 &&
          obterClube(dados.clubeId)?.tipo !== "base",
      )
      .reduce((maximo, [, dados]) => Math.max(maximo, dados.golsPonderados), 0);
    const dadosUsuarioPonderados = estatisticasPonderadas.get(idUsuario);
    if (
      usuarioElegivel &&
      dadosUsuarioPonderados?.gols > 0 &&
      Math.abs(dadosUsuarioPonderados.golsPonderados - golsPonderadosMaximos) <=
        1e-9
    ) {
      temporada.trofeusIndividuais.push("Chuteira de Ouro");
    }
    const rankingChuteira = [...estatisticasPonderadas.entries()]
      .filter(
        ([id, dados]) =>
          (!modoRapidoAtivo() || candidatos.has(String(id))) &&
          dados.gols > 0 && obterClube(dados.clubeId)?.tipo !== "base",
      )
      .map(([id, dados]) => {
        const jogador = candidatos.get(id);
        if (!jogador) return null;
        return {
          nome: jogador.nome || "Jogador",
          clube:
            obterClube(jogador.clubeId)?.nome ||
            jogador.clubeId ||
            "Clube não informado",
          posicao: jogador.posicao || "Não informada",
          golsPonderados: dados.golsPonderados,
          gols: dados.gols,
          jogos: dados.jogos,
          ehUsuario: id === idUsuario,
        };
      })
      .filter(Boolean)
      .sort(
        (a, b) =>
          b.golsPonderados - a.golsPonderados ||
          b.gols - a.gols ||
          a.nome.localeCompare(b.nome, "pt-BR"),
      );
    const posicaoUsuarioChuteira =
      rankingChuteira.findIndex((jogador) => jogador.ehUsuario) + 1;
    const jogosReferenciaPorClube = new Map();
    const pesoMaximoColetivoGlobal = [...campanhasPorClube.entries()].reduce(
      (maximo, [clubeId, campanhas]) => {
        const ligaClube = obterClube(clubeId)?.liga || "";
        const pesoMaximoClube = campanhas.reduce(
          (total, campanha) =>
            total + calcularPesoTituloBolaDeOuro(campanha.titulo, ligaClube),
          0,
        );
        return Math.max(maximo, pesoMaximoClube);
      },
      0,
    );

    const avaliados = [...candidatos.values()]
      .filter((jogador) => {
        const clube = obterClube(jogador.clubeId);
        return jogador.id && clube && clube.tipo !== "base";
      })
      .map((jogador) => {
        const clube = obterClube(jogador.clubeId);
        const liga = clube?.liga || "";
        const dados = {
          gols: 0,
          assistencias: 0,
          jogos: 0,
          jogosLiga: 0,
          jogosReferencia: 0,
          jogosSemSofrer: 0,
          desarmes: 0,
          defesas: 0,
          ...(estatisticasPonderadas.get(String(jogador.id)) || {}),
        };
        if (jogador.ehUsuario) {
          dados.jogos = Math.max(
            dados.jogos || 0,
            Number(
              estado.estatisticas?.jogosClube ?? estado.estatisticas?.jogos,
            ) || 0,
          );
          dados.vitorias = Math.max(
            dados.vitorias || 0,
            Number(estado.desempenhoPosicional?.vitorias) || 0,
          );
          dados.jogosSemSofrer = Math.max(
            dados.jogosSemSofrer || 0,
            Number(estado.desempenhoPosicional?.jogosSemSofrer) || 0,
          );
          dados.desarmes = Number(estado.estatisticas?.desarmes) || 0;
          dados.defesas = Number(estado.estatisticas?.defesas) || 0;
          dados.gols =
            Number(
              estado.estatisticas?.golsClube ?? estado.estatisticas?.gols,
            ) || 0;
          dados.assistencias =
            Number(
              estado.estatisticas?.assistenciasClube ??
                estado.estatisticas?.assistencias,
            ) || 0;
        }
        if (!jogosReferenciaPorClube.has(jogador.clubeId)) {
          jogosReferenciaPorClube.set(
            jogador.clubeId,
            obterJogosReferenciaClube(jogador.clubeId, dados),
          );
        }
        dados.jogosReferencia = jogosReferenciaPorClube.get(jogador.clubeId);
        const jogosParticipacao = Math.max(0, Number(dados.jogosLiga) || 0);
        const gols = Math.max(0, Number(dados.gols) || 0);
        const assistencias = Math.max(0, Number(dados.assistencias) || 0);
        const desempenho = calcularDesempenhoBolaDeOuro(
          { ...jogador, gols, assistencias },
          dados,
          liga,
        );
        const participacao =
          dados.jogosReferencia > 0
            ? Math.min(1, jogosParticipacao / dados.jogosReferencia)
            : 0;
        const fatorParticipacaoCampanha =
          participacao >= 0.8
            ? 1
            : participacao >= 0.6
              ? 0.85
              : participacao >= 0.4
                ? 0.65
                : participacao >= 0.2
                  ? 0.4
                  : 0.15;
        const campanhas = campanhasPorClube.get(jogador.clubeId) || [];
        const pontosColetivos = campanhas.reduce(
          (total, campanha) =>
            total +
            calcularPesoTituloBolaDeOuro(campanha.titulo, liga) *
              campanha.nivel *
              fatorParticipacaoCampanha,
          0,
        );
        const notaColetiva =
          pesoMaximoColetivoGlobal > 0
            ? Math.min(100, (pontosColetivos / pesoMaximoColetivoGlobal) * 100)
            : 0;
        const notaParticipacao = participacao * 100;
        const notaIndividual = desempenho.notaIndividual;
        const titulosIndividuais = jogador.ehUsuario
          ? (temporada.trofeusIndividuais || []).filter(
              (titulo) => titulo !== "Bola de Ouro",
            )
          : Array.isArray(jogador.titulosIndividuais)
            ? [...jogador.titulosIndividuais]
            : [];
        if (
          rankingChuteira[0] &&
          Math.abs(
            rankingChuteira[0].golsPonderados -
              (estatisticasPonderadas.get(String(jogador.id))?.golsPonderados || 0),
          ) <= 1e-9 &&
          Number(estatisticasPonderadas.get(String(jogador.id))?.gols) > 0
        ) {
          titulosIndividuais.push("Chuteira de Ouro");
        }
        const notaTitulosIndividuais =
          calcularNotaTitulosIndividuaisBolaDeOuro(titulosIndividuais);
        const bonusPico = Math.min(
          5,
          Math.max(0, Number(jogador.fatorPico) || 0) * 4,
        );
        const pontuacao =
          Math.min(
            100,
            notaIndividual * 0.65 +
              notaColetiva * 0.15 +
              notaParticipacao * 0.1 +
              notaTitulosIndividuais * 0.1 +
              bonusPico +
              (jogador.ehUsuario ? 2 : 0),
          );
        const campanhasComResultado = campanhas
          .filter((campanha) => campanha.nivel > 0)
          .map((campanha) => {
            if (campanha.tipo === "liga") {
              return `${campanha.posicao}º lugar — ${campanha.titulo}`;
            }
            if (campanha.nivel === 1) return campanha.titulo;
            if (campanha.nivel === 0.75)
              return `Vice-campeão da ${campanha.titulo}`;
            if (campanha.nivel === 0.5)
              return `Semifinalista da ${campanha.titulo}`;
            if (campanha.nivel === 0.3)
              return `Quartas de final da ${campanha.titulo}`;
            return `Classificado para competição continental`;
          });
        return {
          ...jogador,
          clube,
          gols,
          assistencias,
          jogos: desempenho.jogos,
          jogosLiga: jogosParticipacao,
          jogosReferencia: dados.jogosReferencia,
          desarmes: desempenho.desarmes,
          defesas: desempenho.defesas,
          jogosSemSofrer: desempenho.jogosSemSofrer,
          golsPonderados: desempenho.golsPonderados,
          assistenciasPonderadas: desempenho.assistenciasPonderadas,
          golsPorJogo: desempenho.golsPorJogo,
          assistenciasPorJogo: desempenho.assistenciasPorJogo,
          golsPonderadosPorJogo: desempenho.golsPonderadosPorJogo,
          assistenciasPonderadasPorJogo:
            desempenho.assistenciasPonderadasPorJogo,
          desarmesPorJogo: desempenho.desarmesPorJogo,
          defesasPorJogo: desempenho.defesasPorJogo,
          jogosSemSofrerPorJogo: desempenho.jogosSemSofrerPorJogo,
          categoria: desempenho.categoria,
          pontuacaoDesempenho: notaIndividual,
          notaIndividual,
          notaColetiva,
          notaParticipacao,
          notaTitulosIndividuais,
          temContribuicaoIndividual: desempenho.temContribuicaoIndividual,
          campanhasColetivas: campanhasComResultado,
          pontuacao,
          titulosColetivos: campanhasComResultado,
          titulosIndividuais: [...new Set(titulosIndividuais)],
        };
      })
      .filter(
        (jogador) =>
          ["atacante", "meio-campista"].includes(jogador.categoria) &&
          jogador.jogosReferencia > 0 &&
          jogador.jogosLiga >= Math.ceil(jogador.jogosReferencia * 0.3) &&
          (jogador.temContribuicaoIndividual ||
            jogador.ehUsuario ||
            estatisticasNpc.has(String(jogador.id))),
      )
      .sort((a, b) => {
        const diferenca = b.pontuacao - a.pontuacao;
        if (Math.abs(diferenca) > 0.0001) return diferenca;
        if (a.notaIndividual !== b.notaIndividual)
          return b.notaIndividual - a.notaIndividual;
        const criterios =
          a.categoria === "meio-campista"
            ? [
                "assistenciasPonderadasPorJogo",
                "desarmesPorJogo",
                "golsPonderadosPorJogo",
              ]
            : ["golsPonderadosPorJogo", "assistenciasPonderadasPorJogo"];
        for (const criterio of criterios) {
          if (a[criterio] !== b[criterio]) return b[criterio] - a[criterio];
        }
        if (a.gols !== b.gols) return b.gols - a.gols;
        if (a.assistencias !== b.assistencias)
          return b.assistencias - a.assistencias;
        if (a.jogos !== b.jogos) return b.jogos - a.jogos;
        return String(a.nome || "").localeCompare(
          String(b.nome || ""),
          "pt-BR",
        );
      });

    const posicaoUsuario = avaliados.findIndex(
      (jogador) => String(jogador.id) === idUsuario,
    );
    temporada.trofeusIndividuais = (temporada.trofeusIndividuais || []).filter(
      (titulo) => titulo !== "Bola de Ouro",
    );
    const venceuNestaTemporada = usuarioElegivel && posicaoUsuario === 0;
    if (venceuNestaTemporada) temporada.trofeusIndividuais.push("Bola de Ouro");
    const vitoriasAnteriores = historicoCarreira.filter((item) =>
      (item.trofeusIndividuais || []).includes("Bola de Ouro"),
    ).length;
    const vitoriasAnterioresChuteira = historicoCarreira.filter((item) =>
      (item.trofeusIndividuais || []).includes("Chuteira de Ouro"),
    ).length;

    return {
      vencedor: avaliados[0] ? { nome: avaliados[0].nome || "Jogador" } : null,
      chuteira: rankingChuteira.slice(0, 10),
      chuteiraVencedor: rankingChuteira[0]
        ? { nome: rankingChuteira[0].nome }
        : null,
      chuteiraPosicaoUsuario: posicaoUsuarioChuteira,
      totalVitoriasChuteira:
        vitoriasAnterioresChuteira +
        ((temporada.trofeusIndividuais || []).includes("Chuteira de Ouro")
          ? 1
          : 0),
      jogadores: avaliados.slice(0, 10).map((jogador) => ({
        posicaoRanking: avaliados.indexOf(jogador) + 1,
        nome: jogador.nome || "Jogador",
        clube: jogador.clube?.nome || jogador.clubeId || "Clube não informado",
        pontuacao: jogador.pontuacao,
        pontuacaoDesempenho: jogador.pontuacaoDesempenho,
        notaIndividual: jogador.notaIndividual,
        golsPonderados: jogador.golsPonderados,
        assistenciasPonderadas: jogador.assistenciasPonderadas,
        notaColetiva: jogador.notaColetiva,
        notaParticipacao: jogador.notaParticipacao,
        ehUsuario: String(jogador.id) === idUsuario,
        gols: jogador.gols,
        assistencias: jogador.assistencias,
        jogos: jogador.jogos,
        jogosLiga: jogador.jogosLiga,
        jogosReferencia: jogador.jogosReferencia,
        desarmes: jogador.desarmes,
        defesas: jogador.defesas,
        jogosSemSofrer: jogador.jogosSemSofrer,
        posicao: jogador.posicao,
        categoria: jogador.categoria,
        campanhasColetivas: jogador.campanhasColetivas,
        titulosColetivos: jogador.titulosColetivos,
        titulosIndividuais: jogador.titulosIndividuais,
      })),
      posicaoUsuario: posicaoUsuario + 1,
      totalCandidatos: avaliados.length,
      venceuNestaTemporada,
      totalVitorias: vitoriasAnteriores + (venceuNestaTemporada ? 1 : 0),
    };
  }

  function localizarConfrontoLiga(partida, casaId, foraId) {
    return estado.rodadas?.[partida.rodadaLiga]?.find(
      (jogo) => jogo.casaId === casaId && jogo.foraId === foraId,
    );
  }

  function obterCompeticoesQualificadas(tabela, liga) {
    const ordenada = [...tabela].sort(
      (a, b) => b.pts - a.pts || b.gp - b.gc - (a.gp - a.gc) || b.gp - a.gp,
    );
    const posicao = ordenada.findIndex((t) => t.id === estado.clubeId);
    if (posicao < 0) return [];
    let qualificadas = [];
    if (
      [
        "Premier League",
        "La Liga",
        "Serie A",
        "Bundesliga",
        "Ligue 1",
      ].includes(liga)
    ) {
      if (posicao < 4) qualificadas = ["Champions League"];
      else if (posicao < 8) qualificadas = ["Europa League"];
      else if (posicao < 12) qualificadas = ["Conference League"];
    } else if (
      [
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
      ].includes(liga)
    ) {
      if (posicao < 2) qualificadas = ["Champions League"];
      else if (posicao < 4) qualificadas = ["Europa League"];
      else if (posicao < 6) qualificadas = ["Conference League"];
    } else if (
      liga === "Brasileirão" ||
      liga === "Argentine Primera División"
    ) {
      // 6 vagas CL + 6 vagas CS (32 total por competição)
      if (posicao < 6) qualificadas = ["Libertadores"];
      else if (posicao < 12) qualificadas = ["Copa Sul-Americana"];
    } else if (
      [
        "Colombian Primera A",
        "Chilean Primera División",
        "Uruguayan Primera División",
        "Ecuadorian Serie A",
        "Paraguayan Primera División",
      ].includes(liga)
    ) {
      if (posicao < 4) qualificadas = ["Libertadores"];
      else if (posicao < 8) qualificadas = ["Copa Sul-Americana"];
    } else if (["MLS", "Liga MX"].includes(liga)) {
      if (posicao < 4) qualificadas = ["CONCACAF Champions Cup"];
    } else if (
      [
        "Saudi Pro League",
        "J1 League",
        "K League 1",
        "Chinese Super League",
        "Australian A-League",
      ].includes(liga)
    ) {
      if (posicao < (liga === "Australian A-League" ? 2 : 3))
        qualificadas = ["AFC Champions League"];
      else if (posicao < 6) qualificadas = ["AFC Champions League 2"];
    } else if (
      [
        "Egyptian Premier League",
        "South African Premier Division",
        "Moroccan Botola",
      ].includes(liga)
    ) {
      if (posicao < 2) qualificadas = ["CAF Champions League"];
      else if (posicao < 5) qualificadas = ["CAF Confederation Cup"];
    }

    const trofeus = estado.trofeusClube || [];
    const nomes =
      typeof obterNomesTrofeusClube === "function"
        ? obterNomesTrofeusClube(estado.clubeId)
        : {};
    if (trofeus.includes(nomes.copa)) {
      const acessoCopa =
        liga === "Brasileirão" || liga === "Argentine Primera División"
          ? "Libertadores"
          : liga === "MLS" || liga === "Liga MX"
            ? "CONCACAF Champions Cup"
            : liga === "Premier League"
              ? "Conference League"
              : [
                    "Premier League",
                    "La Liga",
                    "Serie A",
                    "Bundesliga",
                    "Ligue 1",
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
                  ].includes(liga)
                ? "Europa League"
                : liga === "Australian A-League"
                  ? "AFC Champions League 2"
                  : liga === "Egyptian Premier League" ||
                      liga === "South African Premier Division" ||
                      liga === "Moroccan Botola"
                    ? "CAF Confederation Cup"
                    : [
                          "Saudi Pro League",
                          "J1 League",
                          "K League 1",
                          "Chinese Super League",
                        ].includes(liga)
                      ? "AFC Champions League"
                      : "Copa Sul-Americana";
      const prioridade = (nome) =>
        [
          "Champions League",
          "Libertadores",
          "CONCACAF Champions Cup",
          "AFC Champions League",
          "CAF Champions League",
        ].includes(nome)
          ? 3
          : [
                "Europa League",
                "Copa Sul-Americana",
                "AFC Champions League 2",
                "CAF Confederation Cup",
              ].includes(nome)
            ? 2
            : nome === "Conference League"
              ? 1
              : 0;
      if (
        !qualificadas.includes(acessoCopa) &&
        !qualificadas.some((nome) => prioridade(nome) > prioridade(acessoCopa))
      ) {
        qualificadas = qualificadas.filter(
          (nome) => prioridade(nome) >= prioridade(acessoCopa),
        );
        qualificadas.push(acessoCopa);
      }
    }
    return qualificadas;
  }
  function processarEliminatoria(partida, golsCasa, golsFora) {
    if (
      partida.tipo !== "mata-mata" &&
      !(partida.tipo === "selecao" && partida.fase)
    )
      return "";
    let vencedorCasa = golsCasa > golsFora;

    if (golsCasa === golsFora) {
      // Empate no tempo normal: a decisão vem da disputa de pênaltis.
      partida.decidePenaltis = true;
      if (
        partida.penaltis &&
        typeof partida.penaltis.vencedorCasa === "boolean"
      ) {
        vencedorCasa = partida.penaltis.vencedorCasa;
      } else {
        // Fallback defensivo: só ocorre se um save antigo tiver empate sem penaltis.
        console.warn(
          "[FootMain] Empate em mata-mata sem dados de pênaltis; sorteio de segurança.",
        );
        vencedorCasa = Math.random() < 0.5;
      }
    }

    partida.vencedorCasa = vencedorCasa;
    if (partida.competicao === "Copinha") {
      return processarEliminatoriaCopinha(partida, golsCasa, golsFora);
    }
    const venceu = partida.casa === vencedorCasa;
    if (!venceu) {
      estado.partidas
        .filter(
          (p) =>
            p.torneioId === partida.torneioId &&
            p.fase > partida.fase &&
            p.status === "agendada",
        )
        .forEach((p) => {
          p.status = "cancelada";
        });
      return `${estado.nome} foi eliminado(a) de ${partida.competicao}.`;
    }
    if (partida.fase === partida.totalFases) {
      const lista =
        partida.tipo === "selecao"
          ? (estado.trofeusSelecao ||= [])
          : (estado.trofeusClube ||= []);
      if (!lista.includes(partida.competicao)) lista.push(partida.competicao);
      const nomesTrofeus =
        typeof obterNomesTrofeusClube === "function"
          ? obterNomesTrofeusClube(estado.clubeId)
          : {};
      if (
        partida.tipo === "mata-mata" &&
        partida.competicao === nomesTrofeus.continental
      ) {
        estado.partidas
          .filter(
            (p) =>
              p.status === "bloqueada" &&
              ["Intercontinental", "Copa do Mundo de Clubes"].includes(
                p.competicao,
              ),
          )
          .forEach((p) => {
            p.status = "agendada";
          });
      }
      return `Campeão: ${partida.competicao}.`;
    }
    return `Classificado para a próxima fase de ${partida.competicao}.`;
  }

  function exibirModalPenaltiInicial(lance) {
    return new Promise((resolve) => {
      const modal = $("jja-modal-penalti");
      const opcoesEl = $("jja-penalti-opcoes");
      const continuarBtn = $("jja-penalti-continuar");
      const feedbackEl = $("jja-penalti-feedback");
      if (!modal || !opcoesEl || !continuarBtn) {
        resolve(null);
        return;
      }

      $("jja-penalti-titulo").textContent = lance.titulo;
      $("jja-penalti-contexto").textContent = lance.contexto;
      feedbackEl.textContent = "";
      opcoesEl.innerHTML = lance.opcoes
        .map(
          (opcao, indice) =>
            `<button type="button" class="jja-decisao-opcao" data-penalti-opcao="${indice}">${escapar(opcao.texto)}</button>`,
        )
        .join("");
      opcoesEl.hidden = false;
      continuarBtn.hidden = true;
      modal.hidden = false;

      const aoEscolher = (evento) => {
        const btn = evento.target.closest("[data-penalti-opcao]");
        if (!btn) return;
        const opcao = lance.opcoes[Number(btn.dataset.penaltiOpcao)];
        if (!opcao) return;
        const resultado = calcularResultadoCobrancaJogador(opcao);
        feedbackEl.textContent = resultado.mensagem;
        opcoesEl.hidden = true;
        continuarBtn.hidden = false;
        continuarBtn.focus();
        // Pré-resolve para exibir a disputa sem esperar novo clique
        const concluir = () => {
          modal.hidden = true;
          opcoesEl.removeEventListener("click", aoEscolher);
          continuarBtn.removeEventListener("click", concluir);
          resolve(resultado);
        };
        continuarBtn.addEventListener("click", concluir, { once: true });
        // Mantém a escolha viva mesmo se o usuário pressionar Enter rapidamente
        modal._penaltiConcluir = concluir;
      };
      opcoesEl.addEventListener("click", aoEscolher);
    });
  }

  async function executarDisputaPenaltisInterativa(
    partida,
    meuTime,
    adversario,
    jogadorDisponivel,
  ) {
    const euSouCasa = !!partida.casa;
    const meuLado = euSouCasa ? "casa" : "fora";
    const adversarioLado = euSouCasa ? "fora" : "casa";
    const ehGoleiro = chavePosicaoCampo(estado.posicao) === "GOL";

    let primeiroGolJogador = null;
    if (jogadorDisponivel) {
      const lance = obterLancePenaltiInicial(ehGoleiro);
      const resultado = await exibirModalPenaltiInicial(lance);
      if (resultado) primeiroGolJogador = !!resultado.gol;
    }

    const resultado = simularDisputaPenaltis(partida, meuTime, adversario, {
      jogadorParticipa: jogadorDisponivel,
      primeiroGolJogador,
    });

    await animarDisputaPenaltis(resultado, meuTime, adversario, euSouCasa);

    return resultado;
  }

  function animarDisputaPenaltis(resultado, meuTime, adversario, euSouCasa) {
    return new Promise((resolve) => {
      const modal = $("penaltis-modal");
      const lista = $("penaltis-lista");
      const placarCasa = $("penaltis-placar-casa");
      const placarFora = $("penaltis-placar-fora");
      const finalEl = $("penaltis-final");
      if (!modal || !lista || !placarCasa || !placarFora || !finalEl) {
        resolve();
        return;
      }

      $("penaltis-time-casa").textContent = euSouCasa
        ? meuTime.nome
        : adversario.nome;
      $("penaltis-time-fora").textContent = euSouCasa
        ? adversario.nome
        : meuTime.nome;
      placarCasa.textContent = "0";
      placarFora.textContent = "0";
      lista.innerHTML = "";
      finalEl.hidden = true;
      finalEl.innerHTML = "";
      modal.hidden = false;

      let golsCasa = 0,
        golsFora = 0;
      let indice = 0;

      const proximaCobranca = () => {
        if (indice >= resultado.cobrancas.length) {
          const vencedorNome = resultado.vencedorCasa
            ? $("penaltis-time-casa").textContent
            : $("penaltis-time-fora").textContent;
          const perdedorNome = resultado.vencedorCasa
            ? $("penaltis-time-fora").textContent
            : $("penaltis-time-casa").textContent;
          finalEl.hidden = false;
          finalEl.innerHTML = `
                      <div class="penaltis-vencedor">🏆 ${escapar(vencedorNome)} venceu!</div>
                      <div class="penaltis-derrotado">${escapar(perdedorNome)} eliminado</div>
                      <div class="penaltis-final-placar">Placar dos pênaltis: ${resultado.golsCasa} × ${resultado.golsFora}</div>
                      <button type="button" class="penaltis-continuar" data-fechar-penaltis>Continuar</button>
                  `;
          finalEl
            .querySelector("[data-fechar-penaltis]")
            .addEventListener("click", () => {
              modal.hidden = true;
              resolve();
            });
          finalEl.querySelector("[data-fechar-penaltis]").focus();
          return;
        }
        const cobranca = resultado.cobrancas[indice];
        const ehCasa = cobranca.time === "casa";
        const nomeTime = ehCasa
          ? $("penaltis-time-casa").textContent
          : $("penaltis-time-fora").textContent;
        const div = document.createElement("div");
        div.className = `penaltis-cobranca ${cobranca.gol ? "gol" : "erro"}${cobranca.jogador ? " jogador" : ""}`;
        div.innerHTML = `
                  <span class="penaltis-icone" aria-hidden="true">${cobranca.gol ? "⚽" : "❌"}</span>
                  <span class="penaltis-time-nome"><strong>${escapar(nomeTime)}</strong>${cobranca.jogador ? " (você)" : ""}</span>
                  <span class="penaltis-resultado ${cobranca.gol ? "gol" : "erro"}">${cobranca.gol ? "GOL" : "ERROU"}</span>
              `;
        lista.appendChild(div);
        lista.scrollTop = lista.scrollHeight;
        if (cobranca.gol) {
          if (ehCasa) golsCasa++;
          else golsFora++;
          placarCasa.textContent = golsCasa;
          placarFora.textContent = golsFora;
          const alvo = ehCasa ? placarCasa : placarFora;
          alvo.classList.remove("penaltis-pulso");
          // força reflow para reiniciar a animação
          void alvo.offsetWidth;
          alvo.classList.add("penaltis-pulso");
        }
        indice++;
        setTimeout(proximaCobranca, 550);
      };

      setTimeout(proximaCobranca, 350);
    });
  }

  function simularPartidaRapida(indice) {
    const partida = estado.partidas[indice];
    if (!partida || partida.status !== "agendada") return;
    const pelaSelecao = partida.tipo === "selecao";
    const meuClube = pelaSelecao
      ? SELECOES.find((selecao) => selecao.id === estado.nacionalidade) || {
          id: estado.nacionalidade,
          nome: estado.nacionalidade || "Seleção",
        }
      : clubesDisponiveis().find((clube) => clube.id === estado.clubeId);
    const adversario = partida.adversarioId
      ? pelaSelecao
        ? SELECOES.find((selecao) => selecao.id === partida.adversarioId) || {
            id: partida.adversarioId,
            nome: partida.adversarioNome || "Seleção adversária",
          }
        : clubesDisponiveis().find((clube) => clube.id === partida.adversarioId) ||
          (typeof CLUBES_REGIONAIS !== "undefined"
            ? CLUBES_REGIONAIS.find((clube) => clube.id === partida.adversarioId)
            : null) || {
            id: partida.adversarioId,
            nome: partida.adversarioNome || "Adversário",
            liga: estado.liga,
          }
      : null;

    if (!meuClube || (!pelaSelecao && !adversario)) {
      informar("Não foi possível localizar uma equipe do calendário.", true);
      return;
    }

    const visitante = adversario || {
      id: `${meuClube.id}-adversario`,
      nome: partida.adversarioNome || "Seleção adversária",
    };
    const casa = partida.casa ? meuClube : visitante;
    const fora = partida.casa ? visitante : meuClube;
    const forcaBaseMinhaEquipe = pelaSelecao
      ? Number(getConfig()?.selecao?.potencias?.[meuClube.id]) || 60
      : forcaClube(meuClube);
    const posicaoDefensiva = ["GOL", "ZCE", "ZCD", "LE", "LD"].includes(
      String(estado.posicao).toUpperCase(),
    );
    const impactoJogador = Math.max(
      -5,
      Math.min(
        8,
        ((Number(estado.overall) || 65) - 70) *
          0.3 *
          (posicaoDefensiva ? 1.35 : 1),
      ),
    );
    const forcaMinhaEquipe = Math.max(
      35,
      Math.min(99, forcaBaseMinhaEquipe + impactoJogador),
    );
    const forcaAdversaria = adversario
      ? pelaSelecao
        ? Number(getConfig()?.selecao?.potencias?.[adversario.id]) || 60
        : forcaClube(adversario)
      : 60 + Math.random() * 20;
    const vantagemCasa = partida.casa ? 0.22 : -0.22;
    const delta =
      (partida.casa
        ? forcaMinhaEquipe - forcaAdversaria
        : forcaAdversaria - forcaMinhaEquipe) /
        25 +
      vantagemCasa;
    let golsCasa = sortearPoisson(Math.max(0.25, 1.35 + delta * 0.55));
    let golsFora = sortearPoisson(Math.max(0.25, 1.15 - delta * 0.45));

    const disponibilidade = (estado.disponibilidade ||= disponibilidadeInicial());
    const chaveEquipe = pelaSelecao ? "selecao" : "clube";
    let motivoAusencia = "";
    if (disponibilidade.lesaoCarreira || disponibilidade.jogosLesao > 0) {
      motivoAusencia = disponibilidade.lesaoCarreira
        ? "fora por lesão gravíssima"
        : "fora por lesão";
      if (!disponibilidade.lesaoCarreira) disponibilidade.jogosLesao--;
    } else if (Number(disponibilidade.suspensoes?.[chaveEquipe]) > 0) {
      disponibilidade.suspensoes[chaveEquipe]--;
      motivoAusencia = "suspenso por cartão";
    }
    const posicao = String(estado.posicao || "CA").toUpperCase();
    const relacaoForca = Math.max(
      0.65,
      Math.min(1.55, 0.82 + (Number(estado.overall) - forcaBaseMinhaEquipe) * 0.018),
    );
    const chanceParticipar = Math.max(
      0.68,
      Math.min(
        0.99,
        0.9 + (Number(estado.overall) - forcaBaseMinhaEquipe) * 0.006,
      ),
    );
    const participou =
      !motivoAusencia && Math.random() < chanceParticipar;
    const janelaMinutosRapida = calcularJanelaMinutosJogador(
      Number(estado.relacaoTreinador ?? 60),
      Math.random() < 0.5,
    );
    const fatorMinutosRapido = janelaMinutosRapida.minutos / 90;
    const baseGols =
      posicao === "CA"
        ? 1.08
        : ["PE", "PD"].includes(posicao)
          ? 0.78
          : ["ME", "MC", "MD"].includes(posicao)
            ? 0.32
            : posicao === "GOL"
              ? 0.001
              : 0.09;
    const baseAssistencias = ["ME", "MC", "MD"].includes(posicao)
      ? 0.58
      : ["PE", "PD"].includes(posicao)
        ? 0.48
        : posicao === "CA"
          ? 0.32
          : posicao === "GOL"
            ? 0.001
            : 0.2;
    const golsSorteados = participou
      ? sortearPoisson(
          baseGols * relacaoForca * fatorMinutosRapido * fatorMoralJornal(),
        )
      : 0;
    const assistenciasSorteadas = participou
      ? sortearPoisson(
          baseAssistencias * relacaoForca * fatorMinutosRapido * fatorMoralJornal(),
        )
      : 0;
    const golsDoMeuTime = partida.casa ? golsCasa : golsFora;
    const golsJogador = participou
      ? Math.min(golsDoMeuTime, golsSorteados)
      : 0;
    const assistJogador = participou
      ? Math.min(
          Math.max(0, golsDoMeuTime - golsJogador),
          assistenciasSorteadas,
        )
      : 0;
    const ehMeia = ["ME", "MC", "MD"].includes(posicao);
    const ehPonta = ["PE", "PD"].includes(posicao);
    const ehDefensor = ["ZCE", "ZCD", "LE", "LD"].includes(posicao);
    const driblesCompletos = participou
      ? sortearPoisson(ehMeia || ehPonta ? 1.15 : ehDefensor ? 0.35 : 0.2)
      : 0;
    const desarmes = participou
      ? sortearPoisson(ehDefensor ? 1.7 : ehMeia ? 0.75 : 0.25)
      : 0;
    const defesas = participou && posicao === "GOL" ? sortearPoisson(2.1) : 0;
    const jogadasCriadas = participou
      ? sortearPoisson(ehMeia ? 1.25 : ehPonta ? 0.8 : 0.35)
      : 0;
    const hatTrick = golsJogador >= 3;
    const motm =
      participou && Math.random() < (hatTrick ? 0.9 : golsJogador > 0 ? 0.3 : 0.08);

    if (participou) {
      const prefixo = pelaSelecao ? "Selecao" : "Clube";
      const estatisticas = estado.estatisticas;
      estatisticas[`jogos${prefixo}`] =
        (estatisticas[`jogos${prefixo}`] || 0) + 1;
      estatisticas[`gols${prefixo}`] =
        (estatisticas[`gols${prefixo}`] || 0) + golsJogador;
      estatisticas[`assistencias${prefixo}`] =
        (estatisticas[`assistencias${prefixo}`] || 0) + assistJogador;
      estatisticas.driblesCompletos += driblesCompletos;
      estatisticas.desarmes += desarmes;
      estatisticas.defesas += defesas;
      estatisticas.jogadasCriadas += jogadasCriadas;
      if (motm) estatisticas.motm = (estatisticas.motm || 0) + 1;
      estatisticas.jogos++;
      estatisticas.minutosJogados =
        (Number(estatisticas.minutosJogados) || 0) +
        janelaMinutosRapida.minutos;
      if (janelaMinutosRapida.minutos >= 90)
        estatisticas.partidasCompletas =
          (Number(estatisticas.partidasCompletas) || 0) + 1;
      estatisticas.gols += golsJogador;
      estatisticas.assistencias += assistJogador;
      if (pelaSelecao) {
        const competicao = partida.competicao;
        estatisticas.jogosSelecaoPorCompeticao[competicao] =
          (estatisticas.jogosSelecaoPorCompeticao[competicao] || 0) + 1;
        estatisticas.golsSelecaoPorCompeticao[competicao] =
          (estatisticas.golsSelecaoPorCompeticao[competicao] || 0) +
          golsJogador;
      }
      const desempenho = (estado.desempenhoPosicional ||=
        desempenhoPosicionalInicial());
      desempenho.jogos++;
      desempenho.gols += golsJogador;
      desempenho.assistencias += assistJogador;
      if (golsDoMeuTime > (partida.casa ? golsFora : golsCasa))
        desempenho.vitorias++;
      if ((partida.casa ? golsFora : golsCasa) === 0)
        desempenho.jogosSemSofrer++;
    }
    atualizarRelacaoComPartida(
      participou,
      golsJogador,
      assistJogador,
      pelaSelecao,
      motm,
    );
    if (!pelaSelecao && partida.tipo !== "selecao") {
      atualizarTitularidadePorDesempenho(
        participou,
        golsJogador,
        assistJogador,
        motm,
      );
    }

    partida.casaId = partida.casa
      ? pelaSelecao
        ? estado.nacionalidade
        : estado.clubeId
      : partida.adversarioId;
    partida.foraId = partida.casa
      ? partida.adversarioId
      : pelaSelecao
        ? estado.nacionalidade
        : estado.clubeId;
    partida.casaNome = casa.nome;
    partida.foraNome = fora.nome;
    partida.golsCasa = golsCasa;
    partida.golsFora = golsFora;
    partida.participou = participou;
    partida.motivoAusencia = motivoAusencia;
    partida.golsJogador = golsJogador;
    partida.assistenciasJogador = assistJogador;
    partida.amarelo = 0;
    partida.vermelho = 0;
    partida.motmJogador = motm;
    partida.driblesCompletos = driblesCompletos;
    partida.desarmes = desarmes;
    partida.defesas = defesas;
    partida.jogadasCriadas = jogadasCriadas;
    partida.minutosJogador = participou ? janelaMinutosRapida.minutos : 0;
    partida.simulacaoRapida = true;
    partida.eventosIndividuais = [];
    if (hatTrick) {
      estado.eventos ||= [];
      estado.eventos.push({
        tipo: "hat-trick",
        jogo: estado.estatisticas.jogos,
        selecao: pelaSelecao,
      });
    }

    if (!pelaSelecao && partida.tipo === "liga") {
      registrarResultado(casa, fora, golsCasa, golsFora);
      if (!estado.simulacaoRapida) {
        gerarEventosIndividuaisLiga(
          `${estado.ano}:${partida.rodadaLiga}:${casa.id}:${fora.id}`,
          casa.id,
          fora.id,
          golsCasa,
          golsFora,
          {
            jogadorParticipou: participou,
            golsJogador,
            assistenciasJogador: assistJogador,
            partida,
          },
        );
      }
      const confrontoLiga = localizarConfrontoLiga(partida, casa.id, fora.id);
      if (confrontoLiga) {
        confrontoLiga.status = "concluido";
        confrontoLiga.golsCasa = golsCasa;
        confrontoLiga.golsFora = golsFora;
        confrontoLiga.eventosIndividuais = [];
        confrontoLiga.estatisticasColetivasPendentes = false;
        confrontoLiga.estatisticasColetivasProcessadas = true;
        confrontoLiga.estatisticasJogadorTemporarias = null;
      }
    } else if (!estado.simulacaoRapida) {
      gerarEventosIndividuaisLiga(
        `${estado.ano}:${partida.torneioId || partida.competicao}:${partida.numero}:${partida.casaId}:${partida.foraId}`,
        partida.casaId,
        partida.foraId,
        golsCasa,
        golsFora,
        {
          jogadorId: estado.carreiraId,
          clubeJogadorId: pelaSelecao ? estado.nacionalidade : estado.clubeId,
          nomeJogador: estado.nome,
          jogadorParticipou: participou,
          golsJogador,
          assistenciasJogador: assistJogador,
          partida,
        },
      );
    }

    partida.status = "concluida";
    if (partida.tipo === "liga") {
      if (
        (partida.casa && golsCasa > golsFora) ||
        (!partida.casa && golsFora > golsCasa)
      ) {
        estado.estatisticas.vitorias++;
      } else if (golsCasa === golsFora) {
        estado.estatisticas.empates++;
      } else {
        estado.estatisticas.derrotas++;
      }
      simularOutrosJogosDaRodada(partida.rodadaLiga);
    }

    let resumoTorneio = "";
    if (partida.tipo === "grupo" || partida.faseGrupo) {
      const jogosIA = estado.partidas.filter(
        (jogo) =>
          jogo.torneioId === partida.torneioId &&
          (partida.faseGrupo
            ? jogo.tipo === "selecao-grupo-ia"
            : jogo.tipo === "grupo-ia") &&
          jogo.rodadaGrupo === partida.rodadaGrupo &&
          jogo.status === "agendada",
      );
      jogosIA.forEach((jogoIA) => {
        if (jogoIA.tipo === "selecao-grupo-ia") {
          simularPartidaGrupoSelecaoIA(jogoIA);
          return;
        }
        const timeCasa = obterClube(jogoIA.casaId);
        const timeFora = obterClube(jogoIA.foraId);
        if (!timeCasa || !timeFora) return;
        const deltaIA = (forcaClube(timeCasa) - forcaClube(timeFora)) / 25;
        jogoIA.golsCasa = sortearPoisson(Math.max(0.25, 1.35 + deltaIA * 0.55));
        jogoIA.golsFora = sortearPoisson(Math.max(0.25, 1.15 - deltaIA * 0.45));
        jogoIA.status = "concluida";
        jogoIA.simulacaoRapida = true;
        if (!estado.simulacaoRapida) {
          gerarEventosIndividuaisLiga(
            `${estado.ano}:${jogoIA.torneioId}:${jogoIA.rodadaGrupo}:${jogoIA.casaId}:${jogoIA.foraId}`,
            jogoIA.casaId,
            jogoIA.foraId,
            jogoIA.golsCasa,
            jogoIA.golsFora,
            { partida: jogoIA },
          );
        }
      });
      resumoTorneio = partida.faseGrupo
        ? verificarClassificacaoGrupoSelecao(partida)
        : partida.competicao === "Copinha"
          ? verificarClassificacaoCopinha(partida)
          : verificarClassificacaoContinental(partida);
    } else {
      if (
        (partida.tipo === "mata-mata" ||
          (partida.tipo === "selecao" && partida.fase)) &&
        golsCasa === golsFora
      ) {
        partida.penaltis = simularDisputaPenaltis(
          partida,
          meuClube,
          visitante,
          { jogadorParticipa: participou },
        );
      }
      resumoTorneio = processarEliminatoria(partida, golsCasa, golsFora);
    }
    if (!estado?.simulacaoRapida) {
      invalidarCachesDerivados();
    }
    estado.rodada++;
    estado.ultima = {
      resumo: `${casa.nome} ${golsCasa} × ${golsFora} ${fora.nome}`,
      detalhes: `${estado.nome}: ${participou ? "estatísticas básicas registradas" : `não entrou em campo${motivoAusencia ? ` (${motivoAusencia})` : ""}`}.${resumoTorneio ? ` ${resumoTorneio}` : ""}`,
      competicao: partida.competicao,
      rodada: partida.numero,
      participou,
      minutos: participou ? janelaMinutosRapida.minutos : 0,
      golsJogador,
      assistJogador,
      driblesCompletos,
      desarmes,
      defesas,
      jogadasCriadas,
      motm,
      hatTrick,
      resumoTorneio,
    };
  }

  async function simularPartida(
    indice,
    mostrarResultado = true,
    interacao = null,
    opcoesPenaltis = null,
  ) {
    if (opcoesPenaltis?.simulacaoRapida) {
      simularPartidaRapida(indice);
      return;
    }
    const partida = estado.partidas[indice];
    if (!partida || partida.status !== "agendada") return;
    corrigirAdversariosMataMataSelecao(partida);
    const times = clubesDisponiveis();
    const pelaSelecao = partida.tipo === "selecao";
    const meuClube = pelaSelecao
      ? typeof SELECOES !== "undefined"
        ? SELECOES.find((s) => s.id === estado.nacionalidade) || {
            id: estado.nacionalidade,
            nome: estado.nacionalidade || "Seleção",
          }
        : null
      : times.find((c) => c.id === estado.clubeId);

    const adversario = partida.adversarioId
      ? pelaSelecao
        ? typeof SELECOES !== "undefined"
          ? SELECOES.find((s) => s.id === partida.adversarioId) || {
              id: partida.adversarioId,
              nome: partida.adversarioNome || "Seleção adversária",
            }
          : null
        : times.find((c) => c.id === partida.adversarioId) ||
          (typeof CLUBES_REGIONAIS !== "undefined"
            ? CLUBES_REGIONAIS.find((c) => c.id === partida.adversarioId)
            : null) || {
            id: partida.adversarioId,
            nome: partida.adversarioNome || "Adversário",
            liga: estado.liga,
          }
      : null;

    if (!meuClube || (!pelaSelecao && !adversario)) {
      informar("Não foi possível localizar uma equipe do calendário.", true);
      return;
    }
    const visitante = adversario || {
      id: `${meuClube.id}-adversario`,
      nome: partida.adversarioNome || "Seleção adversária",
    };
    const casa = partida.casa ? meuClube : visitante,
      fora = partida.casa ? visitante : meuClube;
    const vantagemCasa = partida.casa ? 0.22 : -0.22;
    const forcaBaseMinhaEquipe = pelaSelecao
      ? Number(getConfig()?.selecao?.potencias?.[meuClube.id]) || 60
      : forcaClube(meuClube);
    const posicaoDefensiva = ["GOL", "ZCE", "ZCD", "LE", "LD"].includes(
      String(estado.posicao).toUpperCase(),
    );
    const impactoBaseJogador = ((Number(estado.overall) || 65) - 70) * 0.3;
    const impactoJogador = Math.max(
      -5,
      Math.min(8, impactoBaseJogador * (posicaoDefensiva ? 1.35 : 1)),
    );
    const forcaMinhaEquipe = Math.max(
      35,
      Math.min(99, forcaBaseMinhaEquipe + impactoJogador),
    );
    const forcaAdversaria = adversario
      ? pelaSelecao
        ? Number(getConfig()?.selecao?.potencias?.[adversario.id]) || 60
        : forcaClube(adversario)
      : 60 + Math.random() * 20;
    const delta =
      (partida.casa
        ? forcaMinhaEquipe - forcaAdversaria
        : forcaAdversaria - forcaMinhaEquipe) /
        25 +
      vantagemCasa;
    const placarPrecalculado = interacao?.placarInicial;
    let golsCasa, golsFora;
    // DEV HOOK: vitória definitiva - força vitória do clube do usuário
    if (window.__footmainDevVitoriaDefinitiva) {
      window.__footmainDevVitoriaDefinitiva = false;
      const usuarioEhCasa = partida.casa;
      if (usuarioEhCasa) {
        golsCasa = 1;
        golsFora = 0;
      } else {
        golsCasa = 0;
        golsFora = 1;
      }
    } else {
      golsCasa = placarPrecalculado
        ? Math.max(0, Number(placarPrecalculado.golsCasa) || 0)
        : sortearPoisson(Math.max(0.25, 1.35 + delta * 0.55));
      golsFora = placarPrecalculado
        ? Math.max(0, Number(placarPrecalculado.golsFora) || 0)
        : sortearPoisson(Math.max(0.25, 1.15 - delta * 0.45));
    }
    const disponibilidade = (estado.disponibilidade ||=
      disponibilidadeInicial());
    estado.eventos ||= [];
    const chaveEquipe = pelaSelecao ? "selecao" : "clube";
    let motivoAusencia = "";
    let jogosSuspensaoCartao = 0;
    let suspensaoPorAmarelos = false;
    let eventoLesaoAtual = null;
    if (disponibilidade.lesaoCarreira || disponibilidade.jogosLesao > 0) {
      motivoAusencia = disponibilidade.lesaoCarreira
        ? "fora por lesão gravíssima"
        : "fora por lesão";
      if (!disponibilidade.lesaoCarreira) disponibilidade.jogosLesao--;
    } else if (Number(disponibilidade.suspensoes[chaveEquipe]) > 0) {
      disponibilidade.suspensoes[chaveEquipe]--;
      motivoAusencia = "suspenso por cartão";
    }
    const statsJogador = motivoAusencia
      ? {
          participou: false,
          minutos: 0,
          gols: 0,
          assistencias: 0,
          amarelo: 0,
          vermelho: 0,
          motm: false,
        }
      : sortearEstatisticasJogador(
          partida,
          meuClube,
          golsCasa,
          golsFora,
          interacao?.participou ?? null,
          interacao?.minutos ?? null,
        );
    // No modo interativo, gols e assistências do atleta vêm das decisões exibidas
    // no modal, mantendo o placar ao vivo idêntico ao resultado persistido.
    if (interacao?.placarInicial) {
      statsJogador.gols = 0;
      statsJogador.assistencias = 0;
    }
    const participou = statsJogador.participou;
    const posicao =
      typeof chavePosicaoCampo === "function"
        ? chavePosicaoCampo(estado.posicao)
        : String(estado.posicao || "").toUpperCase();
    const ehGoleiro = posicao === "GOL";
    const ehDefensor = ["ZCE", "ZCD", "LE", "LD"].includes(posicao);
    const ehMeiaOuAtacante = ["ME", "MC", "MD", "PE", "CA", "PD"].includes(
      posicao,
    );
    const estatisticasComplementares = {
      driblesCompletos:
        participou && ehMeiaOuAtacante ? sortearPoisson(0.8) : 0,
      desarmes: participou && ehDefensor ? sortearPoisson(1.7) : 0,
      defesas: participou && ehGoleiro ? sortearPoisson(0.9) : 0,
      jogadasCriadas: participou
        ? sortearPoisson(ehGoleiro ? 0.15 : ehDefensor ? 0.25 : 0.45)
        : 0,
    };
    if (participou && interacao) {
      estatisticasComplementares.driblesCompletos += Math.max(
        0,
        Number(interacao.driblesCompletos) || 0,
      );
      estatisticasComplementares.desarmes += Math.max(
        0,
        Number(interacao.desarmes) || 0,
      );
      estatisticasComplementares.defesas += Math.max(
        0,
        Number(interacao.defesas) || 0,
      );
      estatisticasComplementares.jogadasCriadas += Math.max(
        0,
        Number(interacao.jogadasCriadas) || 0,
      );
    }
    let golsJogador = statsJogador.gols;
    let assistJogador = statsJogador.assistencias;
    const golsEquipeCriados = Math.max(0, interacao?.golsEquipeCriados || 0);
    const {
      amarelo,
      vermelho,
      vermelhoDireto = false,
      motm = false,
    } = statsJogador;
    if (participou && interacao) {
      golsJogador += interacao.gols || 0;
      assistJogador += interacao.assistencias || 0;
      // O placar inicial já representa os gols efetivamente marcados na partida.
      // Defesas e desarmes são estatísticas individuais e não podem apagar gols
      // que já foram contabilizados no resultado-base.
    }
    if (participou) {
      const golsNecessarios = golsJogador + assistJogador + golsEquipeCriados;
      if (interacao?.placarInicial) {
        // No modo lance a lance, o placar exibido é a base oficial da partida.
        // As participações criadas nas decisões entram nesse placar sem novo sorteio.
        if (partida.casa) golsCasa += golsNecessarios;
        else golsFora += golsNecessarios;
      } else {
        if (partida.casa) golsCasa = Math.max(golsCasa, golsNecessarios);
        else golsFora = Math.max(golsFora, golsNecessarios);
      }
    }

    // ---------- DISPUTA DE PÊNALTIS (se for mata-mata e empatar) ----------
    let penaltis = null;

    const ehMataMata =
      partida.tipo === "mata-mata" ||
      (partida.tipo === "selecao" && partida.fase);

    // DEV HOOK: força empate no próximo mata-mata para testar a disputa de pênaltis
    if (ehMataMata && window.__footmainDevForcarPenaltis) {
      window.__footmainDevForcarPenaltis = false;
      golsCasa = 1;
      golsFora = 1;
    }

    if (ehMataMata && golsCasa === golsFora) {
      const interativo = !!opcoesPenaltis?.interativo;
      const adaptacao = normalizarAdaptacaoTreinador();
      const podeBater =
        adaptacao.fase === "confirmado" ||
        (adaptacao.fase === "avaliacao" && adaptacao.partidasClube >= 3) ||
        estado.relacaoTreinador >= 65;
      const jogadorDisponivel =
        participou && !motivoAusencia && podeBater;
      try {
        if (interativo) {
          penaltis = await executarDisputaPenaltisInterativa(
            partida,
            meuClube,
            visitante,
            jogadorDisponivel,
          );
        } else {
          penaltis = simularDisputaPenaltis(partida, meuClube, visitante, {
            jogadorParticipa: jogadorDisponivel,
            primeiroGolJogador: null,
          });
        }
        partida.penaltis = penaltis;
      } catch (erro) {
        console.error(
          "[FootMain] Falha na disputa de pênaltis; usando fallback:",
          erro,
        );
        partida.penaltis = null;
      }
    }

    const minutosGols = agruparMinutosGols(
      interacao?.minutosGols,
      golsCasa,
      golsFora,
    );
    if (!pelaSelecao && partida.tipo === "liga")
      registrarResultado(casa, fora, golsCasa, golsFora);
    if (!pelaSelecao && partida.tipo === "liga") {
      const partidaLigaId = `${estado.ano}:${partida.rodadaLiga}:${casa.id}:${fora.id}`;
      const eventosIndividuais = gerarEventosIndividuaisLiga(
        partidaLigaId,
        casa.id,
        fora.id,
        golsCasa,
        golsFora,
        {
          jogadorParticipou: participou && !motivoAusencia,
          golsJogador,
          assistenciasJogador: assistJogador,
          minutosGols,
          partida,
        },
      );
      partida.eventosIndividuais = eventosIndividuais;
      const confrontoLiga = localizarConfrontoLiga(partida, casa.id, fora.id);
      if (confrontoLiga) {
        confrontoLiga.status = "concluido";
        confrontoLiga.golsCasa = golsCasa;
        confrontoLiga.golsFora = golsFora;
        confrontoLiga.eventosIndividuais = eventosIndividuais;
        confrontoLiga.jogadoresParticipantes =
          partida.jogadoresParticipantes || [];
        if (partida.estatisticasColetivasPendentes) {
          confrontoLiga.estatisticasColetivasPendentes = true;
          confrontoLiga.estatisticasJogadorTemporarias = partida.estatisticasJogadorTemporarias;
        }
      }
      if (!partida.estatisticasColetivasPendentes) {
        golsJogador = eventosIndividuais.filter(
          (evento) => evento.autorId === estado.carreiraId,
        ).length;
        assistJogador = eventosIndividuais.filter(
          (evento) => evento.assistenteId === estado.carreiraId,
        ).length;
      }
    } else {
      const clubeCasaId = partida.casa
        ? pelaSelecao
          ? estado.nacionalidade
          : estado.clubeId
        : partida.adversarioId;
      const clubeForaId = partida.casa
        ? partida.adversarioId
        : pelaSelecao
          ? estado.nacionalidade
          : estado.clubeId;
      partida.casaId = clubeCasaId;
      partida.foraId = clubeForaId;
      const eventosIndividuais = gerarEventosIndividuaisLiga(
        `${estado.ano}:${partida.torneioId || partida.competicao}:${partida.numero}:${clubeCasaId}:${clubeForaId}`,
        clubeCasaId,
        clubeForaId,
        golsCasa,
        golsFora,
        {
          jogadorId: estado.carreiraId,
          clubeJogadorId: pelaSelecao ? estado.nacionalidade : estado.clubeId,
          nomeJogador: estado.nome,
          jogadorParticipou: participou && !motivoAusencia,
          golsJogador,
          assistenciasJogador: assistJogador,
          minutosGols,
          partida,
        },
      );
      partida.eventosIndividuais = eventosIndividuais;
      if (!partida.estatisticasColetivasPendentes) {
        golsJogador = eventosIndividuais.filter(
          (evento) => evento.autorId === estado.carreiraId,
        ).length;
        assistJogador = eventosIndividuais.filter(
          (evento) => evento.assistenteId === estado.carreiraId,
        ).length;
      }
    }
    if (participou) {
      const prefixo = pelaSelecao ? "Selecao" : "Clube";
      estado.estatisticas[`jogos${prefixo}`] =
        (estado.estatisticas[`jogos${prefixo}`] || 0) + 1;
      estado.estatisticas[`gols${prefixo}`] =
        (estado.estatisticas[`gols${prefixo}`] || 0) + golsJogador;
      estado.estatisticas[`assistencias${prefixo}`] =
        (estado.estatisticas[`assistencias${prefixo}`] || 0) + assistJogador;
      if (pelaSelecao) {
        const competicao = partida.competicao;
        const jogosPorCompeticao =
          estado.estatisticas.jogosSelecaoPorCompeticao;
        const golsPorCompeticao = estado.estatisticas.golsSelecaoPorCompeticao;
        jogosPorCompeticao[competicao] =
          (jogosPorCompeticao[competicao] || 0) + 1;
        golsPorCompeticao[competicao] =
          (golsPorCompeticao[competicao] || 0) + golsJogador;
      }
      estado.estatisticas.jogos++;
      estado.estatisticas.minutosJogados =
        (Number(estado.estatisticas.minutosJogados) || 0) +
        (Number(statsJogador.minutos) || 0);
      if (Number(statsJogador.minutos) >= 90)
        estado.estatisticas.partidasCompletas =
          (Number(estado.estatisticas.partidasCompletas) || 0) + 1;
      estado.estatisticas.gols += golsJogador;
      estado.estatisticas.assistencias += assistJogador;
      estado.estatisticas.driblesCompletos +=
        estatisticasComplementares.driblesCompletos;
      estado.estatisticas.desarmes += estatisticasComplementares.desarmes;
      estado.estatisticas.defesas += estatisticasComplementares.defesas;
      estado.estatisticas.jogadasCriadas +=
        estatisticasComplementares.jogadasCriadas;
      estado.estatisticas.amarelos += amarelo;
      estado.estatisticas.vermelhos += vermelho;
      if (motm) estado.estatisticas.motm = (estado.estatisticas.motm || 0) + 1;
      if (vermelho) {
        const jogosSuspensao = vermelhoDireto
          ? 1 + Math.floor(Math.random() * 2)
          : 1;
        disponibilidade.suspensoes[chaveEquipe] = Math.max(
          Number(disponibilidade.suspensoes[chaveEquipe]) || 0,
          jogosSuspensao,
        );
        disponibilidade.amarelos[chaveEquipe] = 0;
        estado.eventos.push({
          tipo: "cartao-vermelho",
          jogo: estado.estatisticas.jogos,
          jogosPerdidos: jogosSuspensao,
        });
        jogosSuspensaoCartao = jogosSuspensao;
      }
      if (amarelo && !vermelho) {
        const cfgCartoes = getConfig()?.cartoes || {};
        const limiteAmarelos = Math.max(
          1,
          Math.floor(Number(cfgCartoes.limiteAmarelosSuspensao) || 5),
        );
        disponibilidade.amarelos[chaveEquipe] =
          (Number(disponibilidade.amarelos[chaveEquipe]) || 0) + amarelo;
        if (disponibilidade.amarelos[chaveEquipe] >= limiteAmarelos) {
          disponibilidade.suspensoes[chaveEquipe] = Math.max(
            Number(disponibilidade.suspensoes[chaveEquipe]) || 0,
            1,
          );
          disponibilidade.amarelos[chaveEquipe] = 0;
          estado.eventos.push({
            tipo: "suspensao-amarelos",
            jogo: estado.estatisticas.jogos,
            jogosPerdidos: 1,
          });
          jogosSuspensaoCartao = 1;
          suspensaoPorAmarelos = true;
        }
      }
    }
    atualizarRelacaoComPartida(
      participou,
      golsJogador,
      assistJogador,
      !!pelaSelecao,
      motm,
    );
    if (!pelaSelecao && partida.tipo !== "selecao") {
      atualizarTitularidadePorDesempenho(
        participou,
        golsJogador,
        assistJogador,
        motm,
      );
    }

    if (participou) {
      const desempenho = (estado.desempenhoPosicional ||=
        desempenhoPosicionalInicial());
      const golsMeuTime = partida.casa ? golsCasa : golsFora;
      const golsAdversario = partida.casa ? golsFora : golsCasa;
      desempenho.jogos++;
      desempenho.gols += golsJogador;
      desempenho.assistencias += assistJogador;
      if (golsMeuTime > golsAdversario) desempenho.vitorias++;
      if (golsAdversario === 0) desempenho.jogosSemSofrer++;
    }
    if (partida.tipo === "liga") {
      if (
        (partida.casa && golsCasa > golsFora) ||
        (!partida.casa && golsFora > golsCasa)
      )
        estado.estatisticas.vitorias++;
      else if (golsCasa === golsFora) estado.estatisticas.empates++;
      else estado.estatisticas.derrotas++;
    }
    invalidarCachesDerivados();
    partida.status = "concluida";
    partida.golsCasa = golsCasa;
    partida.golsFora = golsFora;
    partida.participou = participou;
    partida.motivoAusencia = motivoAusencia;
    partida.golsJogador = golsJogador;
    partida.assistenciasJogador = assistJogador;
    partida.amarelo = amarelo;
    partida.vermelho = vermelho;
    partida.motmJogador = !!motm;
    partida.driblesCompletos = participou
      ? estatisticasComplementares.driblesCompletos
      : 0;
    partida.desarmes = participou ? estatisticasComplementares.desarmes : 0;
    partida.defesas = participou ? estatisticasComplementares.defesas : 0;
    partida.jogadasCriadas = participou
      ? estatisticasComplementares.jogadasCriadas
      : 0;
    if (typeof concluirColetivaImprensa === "function") {
      concluirColetivaImprensa(partida, estado);
    }
    partida.casaNome = casa.nome;
    partida.foraNome = fora.nome;

    estado.rodada++;

    let resumoTorneio = "";
    // Simula as partidas dos outros clubes do grupo
    if (partida.tipo === "grupo" || partida.faseGrupo) {
      const jogosIA = estado.partidas.filter(
        (p) =>
          p.torneioId === partida.torneioId &&
          (partida.faseGrupo
            ? p.tipo === "selecao-grupo-ia"
            : p.tipo === "grupo-ia") &&
          p.rodadaGrupo === partida.rodadaGrupo &&
          p.status === "agendada",
      );
      jogosIA.forEach((jogoIA) => {
        if (jogoIA.tipo === "selecao-grupo-ia") {
          simularPartidaGrupoSelecaoIA(jogoIA);
          return;
        }
        const timeCasa = obterClube(jogoIA.casaId);
        const timeFora = obterClube(jogoIA.foraId);
        if (timeCasa && timeFora) {
          const delta = (forcaClube(timeCasa) - forcaClube(timeFora)) / 25;
          jogoIA.golsCasa = sortearPoisson(Math.max(0.25, 1.35 + delta * 0.55));
          jogoIA.golsFora = sortearPoisson(Math.max(0.25, 1.15 - delta * 0.45));
          if (!estado?.simulacaoRapida) invalidarCachesDerivados();
          jogoIA.status = "concluida";
          jogoIA.eventosIndividuais = estado?.simulacaoRapida
            ? []
            : gerarEventosIndividuaisLiga(
            `${estado.ano}:${jogoIA.torneioId}:${jogoIA.rodadaGrupo}:${jogoIA.casaId}:${jogoIA.foraId}`,
            jogoIA.casaId,
            jogoIA.foraId,
            jogoIA.golsCasa,
            jogoIA.golsFora,
            { partida: jogoIA },
          );
        }
      });
      resumoTorneio = partida.faseGrupo
        ? verificarClassificacaoGrupoSelecao(partida)
        : partida.competicao === "Copinha"
          ? verificarClassificacaoCopinha(partida)
          : verificarClassificacaoContinental(partida);
    } else {
      resumoTorneio = processarEliminatoria(partida, golsCasa, golsFora);
      // ─── NOVO: conquista de troféu em mata-mata ───
      if (resumoTorneio.startsWith("Campeão:")) {
        enfileirarTrofeu(
          partida.competicao,
          partida.tipo === "selecao" ? "selecao" : "clube",
        );
      }
    }

    let resumo = `${casa.nome} ${golsCasa} × ${golsFora} ${fora.nome}`;

    if (partida.penaltis) {
      resumo += ` (pênaltis ${partida.penaltis.golsCasa} × ${partida.penaltis.golsFora})`;
    }
    const hatTrick = golsJogador >= 3;
    let detalheLesao = "";
    if (participou) {
      const cfgLesoes = getConfig()?.lesoes || {};
      const fatorIdade =
        estado.idade >= 33
          ? Number(cfgLesoes.fatorIdoso ?? 1.8)
          : estado.idade >= 29
            ? Number(cfgLesoes.fatorVeterano ?? 1.3)
            : estado.idade <= 24
              ? Number(cfgLesoes.fatorJovem ?? 0.8)
              : 1;
      const escalaLesao =
        Math.max(0, Number(cfgLesoes.multiplicador ?? 1)) *
        Math.max(0, fatorIdade);
      const chanceCarreira =
        Math.max(0, Number(cfgLesoes.chanceCarreira ?? 0.00003)) * escalaLesao;
      const chanceGrave =
        Math.max(0, Number(cfgLesoes.chanceGrave ?? 0.0003)) * escalaLesao;
      const chanceModerada =
        Math.max(0, Number(cfgLesoes.chanceModerada ?? 0.0015)) * escalaLesao;
      const chanceLeve =
        Math.max(0, Number(cfgLesoes.chanceLeve ?? 0.012)) * escalaLesao;
      const sorteioLesao = Math.random();
      let tipoLesao = "";
      let jogosLesao = 0;
      if (sorteioLesao < chanceCarreira) {
        tipoLesao = "lesao-carreira";
        disponibilidade.lesaoCarreira = true;
        jogosLesao = estado.partidas.filter(
          (p) => p.status === "agendada",
        ).length;
      } else if (sorteioLesao < chanceCarreira + chanceGrave) {
        tipoLesao = "lesao-grave";
        jogosLesao =
          estado.partidas.filter((p) => p.status === "agendada").length +
          Math.floor(Math.random() * 25);
      } else if (sorteioLesao < chanceCarreira + chanceGrave + chanceModerada) {
        tipoLesao = "lesao-moderada";
        jogosLesao = 8 + Math.floor(Math.random() * 13);
      } else if (
        sorteioLesao <
        chanceCarreira + chanceGrave + chanceModerada + chanceLeve
      ) {
        tipoLesao = "lesao";
        jogosLesao = 1 + Math.floor(Math.random() * 6);
      }
      if (tipoLesao) {
        if (
          tipoLesao !== "lesao-carreira" &&
          servicoPatrimonioAtivo(
            typeof obterCarreiraAtual === "function" ? obterCarreiraAtual() : {},
            "fisioterapia",
          )
        ) {
          jogosLesao = Math.max(1, Math.ceil(jogosLesao / 2));
        }
        disponibilidade.jogosLesao = Math.max(
          disponibilidade.jogosLesao,
          jogosLesao,
        );
        estado.eventos.push({
          tipo: tipoLesao,
          jogo: estado.estatisticas.jogos,
          jogosPerdidos: jogosLesao,
        });
        eventoLesaoAtual = { tipo: tipoLesao, jogosPerdidos: jogosLesao };
        detalheLesao = disponibilidade.lesaoCarreira
          ? " Lesão gravíssima: encerra a carreira."
          : ` Lesão: ficará fora das próximas ${jogosLesao} partidas do calendário.`;
      }
    }
    const penaltisTexto = partida.penaltis
      ? ` Decisão por pênaltis: ${partida.penaltis.golsCasa} × ${partida.penaltis.golsFora}.`
      : "";
    const minutosJogadosPartida = Number(statsJogador.minutos) || 0;
    const detalhes = participou
      ? `${estado.nome}: ${minutosJogadosPartida} min em campo · ${golsJogador} gol(s)${hatTrick ? " — HAT-TRICK!" : ""}, ${assistJogador} assistência(s)${motm ? ", MOTM (melhor em campo)" : ""}${amarelo ? ", cartão amarelo" : ""}${vermelho ? ", cartão vermelho" : ""}.${jogosSuspensaoCartao ? ` Suspenso por ${jogosSuspensaoCartao} próxima(s) partida(s)${suspensaoPorAmarelos ? " por acúmulo de amarelos" : ""}.` : ""}${detalheLesao}${penaltisTexto}${resumoTorneio ? ` ${resumoTorneio}` : ""}`
      : `${estado.nome} não entrou em campo${motivoAusencia ? ` (${motivoAusencia})` : ""}.${penaltisTexto}${resumoTorneio ? ` ${resumoTorneio}` : ""}`;
    partida.minutosJogador = minutosJogadosPartida;
    estado.ultima = {
      resumo,
      detalhes,
      minutos: minutosJogadosPartida,
      competicao: partida.competicao,
      rodada: partida.numero,
      participou,
      golsJogador,
      assistJogador,
      driblesCompletos: partida.driblesCompletos,
      desarmes: partida.desarmes,
      defesas: partida.defesas,
      jogadasCriadas: partida.jogadasCriadas,
      motm: !!motm,
      hatTrick,
      amarelo,
      vermelho,
      minutosGols: ["casa", "fora"].flatMap((lado) =>
        minutosGols[lado].map((minuto) => ({ lado, minuto })),
      ),
      eventosGols: (partida.eventosIndividuais || []).map((evento) => ({
        lado: evento.lado,
        minuto: evento.minuto,
        autorNome: evento.autorNome,
      })),
      penaltis: partida.penaltis || null,
      resumoTorneio,
      situacaoAdicional: [
        jogosSuspensaoCartao ? `Suspenso por ${jogosSuspensaoCartao} próxima(s) partida(s)${suspensaoPorAmarelos ? " por acúmulo de amarelos" : ""}` : "",
        detalheLesao ? detalheLesao.trim() : "",
        amarelo ? "Cartão amarelo" : "",
        vermelho ? "Cartão vermelho" : "",
        !participou && motivoAusencia ? `Não entrou em campo: ${motivoAusencia}` : "",
      ].filter(Boolean),
      coletiva: partida.coletivaPendente
        ? {
            categoria: partida.coletivaPendente.categoria,
            resposta: partida.coletivaPendente.resposta,
            impacto: Number(partida.coletivaResultado) || 0,
          }
        : null,
    };
    estado.eventos = estado.eventos || [];
    if (hatTrick)
      estado.eventos.push({
        tipo: "hat-trick",
        jogo: estado.estatisticas.jogos,
        selecao: pelaSelecao,
      });
    if (amarelo)
      estado.eventos.push({
        tipo: "cartao-amarelo",
        jogo: estado.estatisticas.jogos,
      });
    estado.feed.unshift({
      titulo: `${partida.competicao} · ${resumo}`,
      texto: detalhes,
    });
    if (partida.coletivaPendente) {
      const impacto = Number(partida.coletivaResultado) || 0;
      estado.feed.unshift({
        titulo: "Coletiva de imprensa",
        texto: `${partida.coletivaPendente.resposta} · ${impacto > 0 ? "+" : ""}${impacto} pontos de reputação`,
      });
    }
    estado.feed = estado.feed.slice(0, 12);
    if (partida.tipo === "liga") simularOutrosJogosDaRodada(partida.rodadaLiga);
    // Não recalcular estatísticas de todas as ligas a cada partida do usuário.
    // O ranking global é calculado sob demanda ao abrir o ranking ou ao premiar
    // a Bola de Ouro, e seu resultado fica em cache até mudar o número de jogos.

    // ─── NOVO: enfileirar eventos para modal (só quando o jogador está acompanhando) ───
    if (mostrarResultado) {
      if (hatTrick) {
        enfileirarEvento(
          "hat-trick",
          `Você marcou ${golsJogador} gols em uma única partida! Que atuação!`,
          "🎩",
        );
      }
      if (vermelho) {
        enfileirarEvento(
          "cartao-vermelho",
          `Você foi expulso${jogosSuspensaoCartao ? ` e ficará suspenso por ${jogosSuspensaoCartao} jogo(s)` : ""}.`,
          "🟥",
        );
      } else if (amarelo) {
        const cfgCartoes = getConfig()?.cartoes || {};
        const limiteA = Math.max(
          1,
          Math.floor(Number(cfgCartoes.limiteAmarelosSuspensao) || 5),
        );
        const acumulados = Number(disponibilidade.amarelos[chaveEquipe]) || 0;
        enfileirarEvento(
          "cartao-amarelo",
          `Cartão amarelo${amarelo > 1 ? " (dois amarelos no jogo)" : ""}${suspensaoPorAmarelos ? " — suspenso por acúmulo" : ` — ${acumulados}/${limiteA} acumulados`}.`,
          "🟨",
        );
      }
      if (suspensaoPorAmarelos && !vermelho) {
        enfileirarEvento(
          "suspensao-amarelos",
          "Você acumulou cartões amarelos e ficará suspenso pela próxima partida.",
          "🟨",
        );
      }
      if (eventoLesaoAtual) {
        const msgs = {
          lesao: `Lesão leve: você ficará de fora por ${eventoLesaoAtual.jogosPerdidos} jogo(s).`,
          "lesao-moderada": `Lesão moderada: você ficará de fora por ${eventoLesaoAtual.jogosPerdidos} jogo(s).`,
          "lesao-grave": `Lesão grave: você ficará de fora por ${eventoLesaoAtual.jogosPerdidos} jogo(s).`,
          "lesao-carreira": "Lesão gravíssima: sua carreira foi encerrada.",
        };
        enfileirarEvento(
          eventoLesaoAtual.tipo,
          msgs[eventoLesaoAtual.tipo] || "Você sofreu uma lesão.",
          "🩹",
        );
      }
      if (!estado.simulacaoRapida && !opcoesPenaltis?.simulacaoEmLote) {
        const edicaoJornal = avaliarEdicaoJornal(partida, {
          golsJogador,
          adversarioNome: adversario?.nome || partida.adversarioNome || "",
        });
        if (edicaoJornal)
          filaModaisPartida.push({ tipo: "jornal", edicao: edicaoJornal });
      }
    }
    if (mostrarResultado && !opcoesPenaltis?.simulacaoEmLote)
      filaModaisPartida.push({ tipo: "ultima-partida" });

    if (!opcoesPenaltis?.simulacaoEmLote) {
      salvar();
      renderizar();
    }

    // NOVO: se acabaram os seus jogos, mas a IA tem jogos pendentes, simula a IA na hora
    const temJogoMeu = estado.partidas.some(
      (p) => p.status === "agendada" && !ehPartidaDeIA(p),
    );
    if (!temJogoMeu && !estado.salvaOficialmente) {
      const jogosIARestantes = estado.partidas.filter(
        (p) => p.status === "agendada" && ehPartidaDeIA(p),
      );
      jogosIARestantes.forEach((jogoIA) => {
        if (jogoIA.tipo === "selecao-grupo-ia") {
          simularPartidaGrupoSelecaoIA(jogoIA);
          return;
        }
        const timeCasa = obterClube(jogoIA.casaId);
        const timeFora = obterClube(jogoIA.foraId);
        if (timeCasa && timeFora) {
          const delta = (forcaClube(timeCasa) - forcaClube(timeFora)) / 25;
          jogoIA.golsCasa = sortearPoisson(Math.max(0.25, 1.35 + delta * 0.55));
          jogoIA.golsFora = sortearPoisson(Math.max(0.25, 1.15 - delta * 0.45));
          if (!estado?.simulacaoRapida) invalidarCachesDerivados();
          jogoIA.status = "concluida";
          jogoIA.eventosIndividuais = estado?.simulacaoRapida
            ? []
            : gerarEventosIndividuaisLiga(
            `${estado.ano}:${jogoIA.torneioId}:${jogoIA.rodadaGrupo}:${jogoIA.casaId}:${jogoIA.foraId}`,
            jogoIA.casaId,
            jogoIA.foraId,
            jogoIA.golsCasa,
            jogoIA.golsFora,
            { partida: jogoIA },
          );
        }
      });
      await finalizarTemporadaOficial();
    } else if (mostrarResultado) {
      const totalValidas =
        estado.rodada +
        estado.partidas.filter(
          (p) => p.status === "agendada" && !ehPartidaDeIA(p),
        ).length;
      informar(
        `Partida ${estado.rodada}/${totalValidas} concluída. ${detalhes}`,
      );
    }

    // ─── NOVO: processar fila de modais (troféus e eventos) ───
    if (
      mostrarResultado &&
      !opcoesPenaltis?.adiarModais &&
      filaModaisPartida.length > 0
    ) {
      await processarFilaModais();
    }
  }

  function simularOutrosJogosDaRodada(indiceRodada) {
    const finalizarMedicao = window.FootMainPerformance?.start(
      "simulacao_outros_jogos_da_rodada",
    );
    const confrontos = estado.rodadas?.[indiceRodada] || [];
    const times = clubesDisponiveis();
    confrontos.forEach((j) => {
      if (
        j.status === "concluido" ||
        j.casaId === estado.clubeId ||
        j.foraId === estado.clubeId
      )
        return;
      const casa = times.find((t) => t.id === j.casaId),
        fora = times.find((t) => t.id === j.foraId);
      if (!casa || !fora) return;
      const delta = (forcaClube(casa) - forcaClube(fora)) / 25;
      const gc = sortearPoisson(Math.max(0.25, 1.3 + delta * 0.48));
      const gf = sortearPoisson(Math.max(0.25, 1.2 - delta * 0.42));
      registrarResultado(casa, fora, gc, gf);
      j.status = "concluido";
      j.simulacaoRapida = !!estado.simulacaoRapida;
      j.golsCasa = gc;
      j.golsFora = gf;
      j.eventosIndividuais = estado.simulacaoRapida
        ? []
        : gerarEventosIndividuaisLiga(
            `${estado.ano}:${indiceRodada}:${casa.id}:${fora.id}`,
            casa.id,
            fora.id,
            gc,
            gf,
            { partida: j },
          );
    });
    if (!estado.simulacaoRapida) {
      confrontos.forEach((j) => {
        if (
          j.status !== "concluido" ||
          j.casaId === estado.clubeId ||
          j.foraId === estado.clubeId ||
          j.estatisticasColetivasPendentes ||
          (j.jogadoresParticipantes || []).length > 0
        ) return;
        const casa = times.find((time) => time.id === j.casaId);
        const fora = times.find((time) => time.id === j.foraId);
        if (!casa || !fora) return;
        j.eventosIndividuais = gerarEventosIndividuaisLiga(
          `${estado.ano}:${indiceRodada}:${casa.id}:${fora.id}`,
          casa.id,
          fora.id,
          Number(j.golsCasa) || 0,
          Number(j.golsFora) || 0,
          { partida: j },
        );
      });
    }
    confrontos.forEach((j) => {
      if (j.casaId === estado.clubeId || j.foraId === estado.clubeId) {
        j.status = "concluido";
        j.simulacaoRapida = !!estado.simulacaoRapida;
      }
    });
    invalidarCachesDerivados();
    finalizarMedicao?.();
  }
  function criarLancesDaPartida() {
    const posicao =
      typeof chavePosicaoCampo === "function"
        ? chavePosicaoCampo(estado.posicao)
        : String(estado.posicao || "CA").toUpperCase();
    const normalizarOpcao = (opcao, tipo, atributo) => {
      if (opcao && typeof opcao === "object" && !Array.isArray(opcao)) {
        return { ...opcao, tipo, atributo };
      }
      const [texto, chance, direcao] = Array.isArray(opcao)
        ? opcao
        : [opcao, 0, undefined];
      return {
        texto,
        chance,
        tipo,
        atributo,
        ...(direcao !== undefined ? { direcao } : {}),
      };
    };
    const criarLance = (titulo, contexto, tipo, atributo, opcoes) => ({
      titulo,
      contexto,
      opcoes: opcoes.map((opcao) => normalizarOpcao(opcao, tipo, atributo)),
    });
    const finalizacao = criarLance(
      "Chance de gol",
      "Você recebe a bola perto da área. Como finaliza?",
      "finalizacao",
      "finalizacao",
      [
        ["Chutar colocado no canto", 0.58],
        ["Bater forte no meio do gol", 0.49],
        ["Tentar uma cavadinha", 0.4],
      ],
    );
    const passe = criarLance(
      "Passe decisivo",
      "Um companheiro dispara em direção à área. Qual passe você tenta?",
      "passe",
      "passe",
      [
        ["Enfiada entre os zagueiros", 0.57],
        ["Cruzamento na área", 0.51],
        ["Tabelar e avançar", 0.65],
      ],
    );
    const drible = criarLance(
      "Um contra um",
      "Um marcador fecha seu caminho. Como você tenta superá-lo?",
      "drible",
      "drible",
      [
        ["Cortar para dentro", 0.57],
        ["Tentar uma pedalada", 0.45],
        ["Proteger a bola e tocar", 0.72],
      ],
    );
    const opcoesAtaque = (titulo, contexto, atributo = "finalizacao") =>
      criarLance(titulo, contexto, "finalizacao", atributo, [
        ["Finalizar rápido", 0.59],
        ["Dominar e bater colocado", 0.55],
        ["Tentar o chute de primeira", 0.43],
      ]);
    const opcoesPasse = (titulo, contexto, opcoes) =>
      criarLance(titulo, contexto, "passe", "passe", opcoes);
    const opcoesDefesa = (titulo, contexto, atributo, opcoes) =>
      criarLance(titulo, contexto, "defesa", atributo, opcoes);
    const opcoesDesarme = (titulo, contexto, atributo, opcoes) => {
      const lance = opcoesDefesa(titulo, contexto, atributo, opcoes);
      return {
        ...lance,
        opcoes: lance.opcoes.map((opcao) => ({
          ...opcao,
          contaComoDesarme: true,
        })),
      };
    };
    const opcoesDrible = (titulo, contexto, opcoes) =>
      criarLance(titulo, contexto, "drible", "drible", opcoes);
    const penaltiComum = (titulo, contexto, lado = "meio") => {
      // Se o lado sorteado for "meio", usa esquerda/direita para manter 3 opções distintas
      const ladoChute =
        lado === "meio" ? (Math.random() < 0.5 ? "esquerda" : "direita") : lado;
      const ladoOposto = ladoChute === "esquerda" ? "direita" : "esquerda";
      return criarLance(titulo, contexto, "penalti", "finalizacao", [
        [`Chutar para a ${ladoChute}`, 0.72, ladoChute],
        ["Mandar no centro do gol", 0.68, "meio"],
        [`Tentar um chute rasteiro para a ${ladoOposto}`, 0.62, ladoOposto],
      ]);
    };
    const penaltiGoleiro = (titulo, contexto) =>
      criarLance(titulo, contexto, "penalti-defesa", "reflexos", [
        ["Defender para a esquerda", 0.66, "esquerda"],
        ["Defender para a direita", 0.66, "direita"],
        ["Esperar o chute e fechar o ângulo", 0.62, "centro"],
      ]);
    const posicoes = {
      GOL: [
        opcoesDefesa(
          "Cara a cara",
          "O atacante invade a área. Como você tenta defender?",
          "reflexos",
          [
            ["Fechar o ângulo", 0.76],
            ["Esperar o chute e reagir", 0.72],
            ["Sair nos pés do atacante", 0.62],
          ],
        ),
        opcoesDefesa(
          "Bola cruzada",
          "Um cruzamento fechado atravessa a pequena área. Qual decisão toma?",
          "reflexos",
          [
            ["Sair para encaixar", 0.7],
            ["Espalmar para longe", 0.77],
            ["Proteger o primeiro poste", 0.73],
          ],
        ),
        opcoesDesarme(
          "Saída da área",
          "Um atacante dispara nas costas da defesa e a bola fica fora da área. Como você intervém?",
          "velocidade",
          [
            ["Chegar primeiro e afastar para longe", 0.68],
            ["Antecipar o domínio e tocar para um lado", 0.64],
            ["Deslizar para cortar a bola com segurança", 0.56],
          ],
        ),
        opcoesDesarme(
          "Cobertura como último homem",
          "Um passe longo supera a defesa e você precisa agir longe do gol.",
          "defesa",
          [
            ["Afastar de primeira para a lateral", 0.72],
            ["Dominar e iniciar a saída", 0.62],
            ["Antecipar a disputa antes do atacante", 0.58],
          ],
        ),
        penaltiGoleiro(
          "Pênalti defendido",
          "O árbitro marca pênalti. Você precisa escolher o lado e a forma de defender.",
        ),
        criarLance(
          "Reposição do goleiro",
          "Após a defesa, você inicia a jogada. Como repõe a bola?",
          "reposicao",
          "passe",
          [
            ["Passe curto para o zagueiro", 0.77],
            ["Lançamento no contra-ataque", 0.51],
            ["Reposição rápida no espaço", 0.61],
          ],
        ),
      ],
      ZCE: [
        opcoesDefesa(
          "Cobertura central",
          "Um atacante tenta passar entre você e o outro zagueiro. Como fecha o espaço?",
          "defesa",
          [
            ["Antecipar a enfiada", 0.65],
            ["Acompanhar e bloquear o chute", 0.7],
            ["Dar o bote para desarmar", 0.55],
          ],
        ),
        opcoesDefesa(
          "Bola aérea",
          "A bola vem alta na área. Como disputa a jogada?",
          "fisico",
          [
            ["Subir para afastar de cabeça", 0.71],
            ["Ganhar posição e proteger", 0.74],
            ["Tentar dominar para sair jogando", 0.55],
          ],
        ),
        penaltiComum(
          "Pênalti para decidir",
          "Você é chamado para cobrar um pênalti. Qual escolha faz?",
          "esquerda",
        ),
        opcoesPasse(
          "Construção por dentro",
          "Seu time recupera a bola no campo defensivo. Qual saída escolhe?",
          [
            ["Passe vertical entre as linhas", 0.56],
            ["Inversão para o lado oposto", 0.64],
            ["Passe curto para manter a posse", 0.76],
          ],
        ),
      ],
      ZCD: [
        opcoesDefesa(
          "Proteção do lado direito",
          "O ponta adversário avança pela sua faixa. Como marca?",
          "defesa",
          [
            ["Conduzir o atacante para a lateral", 0.74],
            ["Desarmar no momento certo", 0.56],
            ["Bloquear o cruzamento", 0.69],
          ],
        ),
        opcoesDefesa(
          "Disputa pelo alto",
          "Um cruzamento busca o centroavante. Qual ação escolhe?",
          "fisico",
          [
            ["Atacar a bola de cabeça", 0.7],
            ["Fazer a cobertura do companheiro", 0.75],
            ["Afastar de primeira", 0.66],
          ],
        ),
        penaltiComum(
          "Pênalti para decidir",
          "Você é chamado para cobrar um pênalti. Qual escolha faz?",
          "direita",
        ),
        opcoesPasse(
          "Saída pelo lado direito",
          "Você recupera a bola e encontra espaço à frente.",
          [
            ["Passe para o lateral avançar", 0.72],
            ["Lançamento para o ponta", 0.54],
            ["Passe vertical no meio", 0.59],
          ],
        ),
      ],
      LE: [
        opcoesDefesa(
          "Duelo na lateral esquerda",
          "O ponta tenta avançar pela sua faixa. Como reage?",
          "defesa",
          [
            ["Fechar o corredor e esperar apoio", 0.75],
            ["Tentar o desarme", 0.58],
            ["Bloquear o cruzamento", 0.68],
          ],
        ),
        opcoesPasse(
          "Apoio pela esquerda",
          "Você encontra espaço para apoiar o ataque. O que faz?",
          [
            ["Cruzar na área", 0.55],
            ["Tocar por baixo para trás", 0.69],
            ["Conduzir até a linha de fundo", 0.59],
          ],
        ),
        penaltiComum(
          "Pênalti para decidir",
          "Você é chamado para cobrar um pênalti. Qual escolha faz?",
          "esquerda",
        ),
        opcoesDefesa(
          "Cobertura do zagueiro",
          "Um atacante aparece nas suas costas.",
          "velocidade",
          [
            ["Voltar em velocidade", 0.67],
            ["Fechar a linha de passe", 0.73],
            ["Fazer o corte antes do domínio", 0.61],
          ],
        ),
      ],
      LD: [
        opcoesDefesa(
          "Duelo na lateral direita",
          "O ponta adversário tenta ganhar a linha de fundo. Como defende?",
          "defesa",
          [
            ["Fechar o corredor", 0.75],
            ["Dar o bote por dentro", 0.56],
            ["Bloquear o cruzamento", 0.68],
          ],
        ),
        opcoesPasse(
          "Apoio pela direita",
          "Você passa pelo marcador e chega perto da área.",
          [
            ["Cruzar no segundo poste", 0.56],
            ["Tocar rasteiro para trás", 0.7],
            ["Buscar a tabela e invadir a área", 0.61],
          ],
        ),
        penaltiComum(
          "Pênalti para decidir",
          "Você é chamado para cobrar um pênalti. Qual escolha faz?",
          "direita",
        ),
        opcoesDefesa(
          "Recuperação defensiva",
          "Um contra-ataque ameaça o seu lado.",
          "velocidade",
          [
            ["Acompanhar o atacante", 0.68],
            ["Cortar a linha de passe", 0.72],
            ["Pressionar junto ao companheiro", 0.64],
          ],
        ),
      ],
      ME: [
        opcoesPasse(
          "Criação pelo lado esquerdo",
          "Você recebe entre o meio e a ponta. Como cria perigo?",
          [
            ["Enfiada para o atacante", 0.6],
            ["Cruzamento antecipado", 0.55],
            ["Inverter para o lado oposto", 0.68],
          ],
        ),
        opcoesDrible(
          "Progressão pela esquerda",
          "Há espaço para avançar com a bola.",
          [
            ["Cortar para o meio e finalizar", 0.55],
            ["Driblar pela linha lateral", 0.61],
            ["Proteger e esperar a ultrapassagem", 0.75],
          ],
        ),
        penaltiComum(
          "Pênalti para decidir",
          "Você é chamado para cobrar um pênalti. Qual escolha faz?",
          "esquerda",
        ),
        opcoesDefesa(
          "Pressão no meio-campo",
          "O adversário tenta sair jogando pela sua faixa.",
          "defesa",
          [
            ["Pressionar para forçar o erro", 0.61],
            ["Fechar o passe por dentro", 0.72],
            ["Tentar interceptar a bola", 0.64],
          ],
        ),
        opcoesDefesa(
          "Volta para recompor",
          "O adversário dispara em velocidade e seu time está em inferioridade numérica.",
          "velocidade",
          [
            ["Acompanhar o corredor e bloquear o passe", 0.7],
            ["Voltar até a área e fechar o chute", 0.66],
            ["Pressionar junto do lateral para recuperar", 0.61],
          ],
        ),
      ],
      MC: [
        opcoesPasse(
          "Passe entre linhas",
          "Você recebe de frente para a defesa adversária.",
          [
            ["Enfiada para deixar o atacante na cara do gol", 0.59],
            ["Virar o jogo para o lado livre", 0.69],
            ["Tabela curta para avançar", 0.66],
          ],
        ),
        opcoesDefesa(
          "Disputa no círculo central",
          "O adversário tenta iniciar um contra-ataque.",
          "defesa",
          [
            ["Antecipar o passe", 0.66],
            ["Pressionar o portador", 0.62],
            ["Recuar e proteger a defesa", 0.77],
          ],
        ),
        penaltiComum(
          "Pênalti para decidir",
          "Você é chamado para cobrar um pênalti. Qual escolha faz?",
          "meio",
        ),
        opcoesDrible(
          "Condução pelo centro",
          "Você encontra espaço para carregar a bola.",
          [
            ["Avançar entre os marcadores", 0.57],
            ["Proteger a posse e girar o jogo", 0.76],
            ["Tentar uma tabela rápida", 0.65],
          ],
        ),
        opcoesDefesa(
          "Cobertura dos zagueiros",
          "Um atacante recebe entre as linhas e ameaça avançar.",
          "defesa",
          [
            ["Recuar e fechar o espaço à frente da área", 0.74],
            ["Desarmar sem fazer falta", 0.58],
            ["Interceptar o passe para o centroavante", 0.65],
          ],
        ),
      ],
      MD: [
        opcoesPasse(
          "Criação pelo lado direito",
          "Você recebe aberto com espaço para avançar.",
          [
            ["Lançar o ponta em profundidade", 0.59],
            ["Cruzar na área", 0.56],
            ["Inverter a jogada", 0.68],
          ],
        ),
        opcoesDrible(
          "Progressão pela direita",
          "O marcador fecha a linha lateral.",
          [
            ["Cortar para dentro", 0.58],
            ["Passar em velocidade pela lateral", 0.62],
            ["Segurar a bola e buscar apoio", 0.75],
          ],
        ),
        penaltiComum(
          "Pênalti para decidir",
          "Você é chamado para cobrar um pênalti. Qual escolha faz?",
          "direita",
        ),
        opcoesDefesa(
          "Cobertura do meio",
          "O adversário tenta avançar pelo seu setor.",
          "defesa",
          [
            ["Pressionar para recuperar", 0.62],
            ["Fechar o passe central", 0.73],
            ["Acompanhar a ultrapassagem", 0.68],
          ],
        ),
        opcoesDefesa(
          "Recomposição pelo lado",
          "Seu lateral foi superado e o adversário acelera na sua direção.",
          "velocidade",
          [
            ["Voltar e dobrar a marcação", 0.7],
            ["Cortar o passe para a área", 0.66],
            ["Pressionar para recuperar a bola", 0.6],
          ],
        ),
      ],
      PE: [
        opcoesDrible(
          "Um contra um pela esquerda",
          "Você encara o lateral perto da área.",
          [
            ["Cortar para dentro e chutar", 0.57],
            ["Ganhar na velocidade pela linha", 0.62],
            ["Fingir o chute e buscar o passe", 0.56],
          ],
        ),
        opcoesPasse(
          "Ataque pela ponta esquerda",
          "Um companheiro entra na área enquanto você avança.",
          [
            ["Cruzar no primeiro poste", 0.55],
            ["Tocar rasteiro para trás", 0.7],
            ["Enfiar a bola entre lateral e zagueiro", 0.6],
          ],
        ),
        penaltiComum(
          "Pênalti para decidir",
          "Você é chamado para cobrar um pênalti. Qual escolha faz?",
          "esquerda",
        ),
        opcoesAtaque(
          "Finalização de ponta",
          "A defesa abre espaço para você finalizar.",
          "finalizacao",
        ),
        opcoesDefesa(
          "Volta para ajudar o lateral",
          "O adversário inicia um contra-ataque pelo seu lado.",
          "velocidade",
          [
            ["Acompanhar o ponta até a defesa", 0.7],
            ["Fechar a linha de passe e recuperar", 0.64],
            ["Pressionar para forçar o erro", 0.58],
          ],
        ),
      ],
      CA: [
        opcoesAtaque(
          "Bola na área",
          "O cruzamento chega e você precisa finalizar sob pressão.",
          "finalizacao",
        ),
        opcoesDrible(
          "Disputa com o zagueiro",
          "Você recebe de costas para o gol, marcado de perto.",
          [
            ["Girar rápido e chutar", 0.55],
            ["Proteger a bola até chegar apoio", 0.76],
            ["Tocar de primeira para a infiltração", 0.68],
          ],
        ),
        penaltiComum(
          "Pênalti para decidir",
          "Você é chamado para cobrar um pênalti. Qual escolha faz?",
          "meio",
        ),
        opcoesDrible(
          "Ataque à profundidade",
          "A defesa sobe e aparece espaço nas costas.",
          [
            ["Disparar para receber em velocidade", 0.64],
            ["Fazer o pivô para o meia", 0.74],
            ["Atacar o primeiro poste", 0.61],
          ],
        ),
        opcoesDefesa(
          "Pressão na saída de bola",
          "Os zagueiros adversários trocam passes e seu time precisa recuperar a bola.",
          "fisico",
          [
            ["Pressionar o portador e fechar o passe", 0.63],
            ["Perseguir a devolução para o goleiro", 0.57],
            ["Fechar a saída curta e forçar o lançamento", 0.7],
          ],
        ),
      ],
      PD: [
        opcoesDrible(
          "Um contra um pela direita",
          "Você encara o lateral perto da área.",
          [
            ["Cortar para dentro e chutar", 0.57],
            ["Ganhar na velocidade pela linha", 0.62],
            ["Fingir o chute e buscar o passe", 0.56],
          ],
        ),
        opcoesPasse(
          "Ataque pela ponta direita",
          "Um companheiro invade a área enquanto você avança.",
          [
            ["Cruzar no segundo poste", 0.56],
            ["Tocar rasteiro para trás", 0.7],
            ["Enfiar a bola entre lateral e zagueiro", 0.6],
          ],
        ),
        penaltiComum(
          "Pênalti para decidir",
          "Você é chamado para cobrar um pênalti. Qual escolha faz?",
          "direita",
        ),
        opcoesAtaque(
          "Finalização de ponta",
          "A defesa abre espaço para você finalizar.",
          "finalizacao",
        ),
        opcoesDefesa(
          "Recomposição pelo lado direito",
          "O time perde a bola e o adversário avança pela sua faixa.",
          "velocidade",
          [
            ["Voltar em velocidade e fechar o corredor", 0.7],
            ["Acompanhar a ultrapassagem", 0.66],
            ["Tentar o desarme por trás com cuidado", 0.55],
          ],
        ),
      ],
    };
    const pool = posicoes[posicao] || [finalizacao, passe, drible];
    const penaltiExtra = (() => {
      if (Math.random() > 0.18) return null;
      if (posicao === "GOL") {
        return penaltiGoleiro(
          "Pênalti defendido",
          "O árbitro marca pênalti. Você precisa escolher o lado e a forma de defender.",
        );
      }
      return penaltiComum(
        "Pênalti para decidir",
        "Você é chamado para cobrar um pênalti. Qual escolha faz?",
        ["esquerda", "meio", "direita"][Math.floor(Math.random() * 3)],
      );
    })();
    const poolComPenalti =
      penaltiExtra &&
      !pool.some((lance) =>
        lance?.opcoes?.some((opcao) =>
          ["penalti", "penalti-defesa"].includes(opcao.tipo),
        ),
      )
        ? [penaltiExtra, ...pool]
        : pool;
    const quantidade = 2 + Math.floor(Math.random() * 2);
    const embaralhados = [...poolComPenalti];
    for (let indice = embaralhados.length - 1; indice > 0; indice--) {
      const troca = Math.floor(Math.random() * (indice + 1));
      [embaralhados[indice], embaralhados[troca]] = [
        embaralhados[troca],
        embaralhados[indice],
      ];
    }
    return embaralhados.slice(0, Math.min(quantidade, embaralhados.length));
  }
  function obterPlacarAtualDecisao() {
    const fluxo = fluxoDecisao;
    return fluxo?.placarAoVivo || null;
  }

  function atualizarPlacarDecisao() {
    const base = fluxoDecisao?.placarInicial;
    const placar = obterPlacarAtualDecisao();
    const elemento = $("jja-decisao-placar");
    if (!base || !placar || !elemento) return;
    elemento.innerHTML = `
      <span class="jja-decisao-time">${escapar(base.casaNome)}</span>
      <strong>${placar.golsCasa} <small>×</small> ${placar.golsFora}</strong>
      <span class="jja-decisao-time">${escapar(base.foraNome)}</span>`;
    elemento.setAttribute("aria-label", `Placar: ${base.casaNome} ${placar.golsCasa}, ${base.foraNome} ${placar.golsFora}`);
  }

  function criarAgendaPartida(placarInicial, lances, janela = null) {
    const minutosOcupados = new Set();
    const agenda = [];
    const sortearMinuto = (minimo = 2, maximo = 88) => {
      const faixa = Math.max(1, maximo - minimo + 1);
      let minuto;
      let tentativas = 0;
      do {
        minuto = minimo + Math.floor(Math.random() * faixa);
        tentativas++;
      } while (minutosOcupados.has(minuto) && tentativas < 30);
      minutosOcupados.add(minuto);
      return minuto;
    };
    const inicioLance = janela
      ? Math.max(2, Math.min(88, Math.floor(janela.inicio) + 1))
      : 2;
    const fimLance = janela
      ? Math.max(inicioLance, Math.min(88, Math.floor(janela.fim)))
      : 88;

    lances.forEach(() => {
      agenda.push({ tipo: "lance", minuto: sortearMinuto(inicioLance, fimLance) });
    });
    ["casa", "fora"].forEach((lado) => {
      const gols = Math.max(0, Number(placarInicial[`gols${lado === "casa" ? "Casa" : "Fora"}`]) || 0);
      for (let indiceGol = 0; indiceGol < gols; indiceGol++) {
        agenda.push({ tipo: "gol", lado, minuto: sortearMinuto() });
      }
    });
    agenda.sort((a, b) => a.minuto - b.minuto);
    let indiceLance = 0;
    agenda.forEach((evento) => {
      if (evento.tipo === "lance") evento.indiceLance = indiceLance++;
    });
    return agenda;
  }

  function pararRelogioPartida() {
    if (fluxoDecisao?.relogio) {
      clearInterval(fluxoDecisao.relogio);
      fluxoDecisao.relogio = null;
    }
  }

  function atualizarRelogioPartida() {
    const fluxo = fluxoDecisao;
    if (!fluxo) return;
    $("jja-decisao-minuto").textContent = formatarMinutoPartida(fluxo.minuto);
  }

  function atualizarBotaoVelocidade() {
    const botao = $("jja-decisao-velocidade");
    const velocidade = fluxoDecisao?.velocidade || 1;
    botao.textContent = `${velocidade}×`;
    botao.setAttribute("aria-label", `Velocidade do relógio: ${velocidade}×`);
    botao.setAttribute("aria-pressed", String(velocidade === 2));
  }

  function iniciarRelogioPartida() {
    const fluxo = fluxoDecisao;
    if (!fluxo || fluxo.relogio) return;
    $("jja-decisao-status").textContent = "Partida em andamento";
    $("jja-decisao-titulo").textContent = "Partida em andamento";
    $("jja-decisao-contexto").textContent =
      fluxo.janela && fluxo.janela.inicio > 0
        ? `Você entrou em campo aos ${formatarMinutoPartida(fluxo.janela.inicio)}. Acompanhe o jogo. Uma chance aparecerá para você decidir.`
        : "Acompanhe o jogo. Uma chance aparecerá para você decidir.";
    $("jja-decisao-opcoes").hidden = true;
    $("jja-decisao-confirmar-lance").hidden = true;
    $("jja-decisao-feedback").textContent = "";
    $("jja-decisao-progresso").textContent = "Relógio da partida";
    atualizarPlacarDecisao();
    atualizarRelogioPartida();
    atualizarBotaoVelocidade();

    fluxo.relogio = setInterval(() => {
      const proximoMinuto = Math.min(90, fluxo.minuto + 1);
      const proximoEvento = fluxo.agenda[fluxo.indiceAgenda];
      fluxo.minuto =
        proximoEvento && proximoEvento.minuto <= proximoMinuto
          ? proximoEvento.minuto
          : proximoMinuto;
      atualizarRelogioPartida();
      while (
        fluxo.indiceAgenda < fluxo.agenda.length &&
        fluxo.agenda[fluxo.indiceAgenda].minuto <= fluxo.minuto
      ) {
        const evento = fluxo.agenda[fluxo.indiceAgenda];
        fluxo.indiceAgenda++;
        if (evento.tipo === "gol") {
          fluxo.placarAoVivo[evento.lado === "casa" ? "golsCasa" : "golsFora"]++;
          fluxo.golsPartida.push({ lado: evento.lado, minuto: evento.minuto });
          $("jja-decisao-feedback").textContent =
            `Gol do ${evento.lado === "casa" ? fluxo.placarInicial.casaNome : fluxo.placarInicial.foraNome}!`;
          atualizarPlacarDecisao();
          continue;
        }

        pararRelogioPartida();
        fluxo.indiceLance = evento.indiceLance;
        const lance = fluxo.lances[evento.indiceLance];
        $("jja-decisao-status").textContent = "Chance de gol";
        $("jja-decisao-progresso").textContent =
          `Lance ${evento.indiceLance + 1} de ${fluxo.lances.length} · ${formatarMinutoPartida(fluxo.minuto)}`;
        $("jja-decisao-titulo").textContent = lance.titulo;
        $("jja-decisao-contexto").textContent =
          "Uma oportunidade surgiu. Confirme para escolher sua ação.";
        $("jja-decisao-opcoes").hidden = true;
        const confirmarLance = $("jja-decisao-confirmar-lance");
        confirmarLance.disabled = false;
        confirmarLance.hidden = false;
        $("jja-decisao-confirmar-lance").focus();
        return;
      }

      const fimParticipacao = Number(fluxo.janela?.fim ?? 90);
      if (fluxo.minuto >= fimParticipacao && fimParticipacao < 90) {
        $("jja-decisao-status").textContent = "Fim da sua participação";
        $("jja-decisao-feedback").textContent =
          `Você saiu de campo aos ${formatarMinutoPartida(fimParticipacao)}.`;
        pararRelogioPartida();
        setTimeout(() => {
          if (fluxoDecisao === fluxo) encerrarDecisoesPartida(true);
        }, 1600);
        return;
      }

      if (fluxo.minuto >= 90) {
        fluxo.minuto = 90;
        atualizarRelogioPartida();
        $("jja-decisao-status").textContent = "Fim de jogo";
        pararRelogioPartida();
        encerrarDecisoesPartida(true);
      }
    }, 1000 / (3 * fluxo.velocidade));
  }

  function exibirLanceDecisao() {
    if (
      !fluxoDecisao ||
      !Array.isArray(fluxoDecisao.lances) ||
      !fluxoDecisao.lances.length
    ) {
      encerrarDecisoesPartida(true);
      return;
    }
    const lance = fluxoDecisao.lances[fluxoDecisao.indiceLance];
    const modal = $("jja-modal-decisao");
    const opcoes = $("jja-decisao-opcoes");
    $("jja-decisao-progresso").textContent =
      `Lance ${fluxoDecisao.indiceLance + 1} de ${fluxoDecisao.lances.length} · ${formatarMinutoPartida(fluxoDecisao.minuto)}`;
    $("jja-decisao-status").textContent = "Escolha sua ação";
    atualizarPlacarDecisao();
    $("jja-decisao-titulo").textContent = lance.titulo;
    $("jja-decisao-contexto").textContent = lance.contexto;
    $("jja-decisao-feedback").textContent = "";
    opcoes.innerHTML = lance.opcoes
      .map(
        (opcao, indice) =>
          `<button type="button" class="jja-decisao-opcao" data-opcao="${indice}">${escapar(opcao.texto)}</button>`,
      )
      .join("");
    opcoes.querySelectorAll("button").forEach((botao) => {
      botao.disabled = false;
    });
    opcoes.hidden = false;
    const confirmarLance = $("jja-decisao-confirmar-lance");
    confirmarLance.hidden = true;
    confirmarLance.disabled = true;
    $("jja-decisao-voltar").hidden = fluxoDecisao.escolhaConfirmada;
    modal.hidden = false;
    opcoes.querySelector("button")?.focus();
  }
  function resolverDecisao(opcao) {
    const atributo =
      Number(estado.atributos?.[opcao.atributo]) ||
      Number(estado.overall) ||
      50;
    const chance = Math.max(
      0.2,
      Math.min(
        0.92,
        opcao.chance +
          (Number(estado.overall) - 70) * 0.003 +
          (atributo - 60) * 0.004,
      ),
    );
    const sucesso = Math.random() < chance;
    const posicao =
      typeof chavePosicaoCampo === "function"
        ? chavePosicaoCampo(estado.posicao)
        : String(estado.posicao || "").toUpperCase();
    const ehGoleiro = posicao === "GOL";
    registrarAcaoPosicional(opcao, sucesso);

    if (opcao.tipo === "penalti") {
      const lado = String(opcao.direcao || "meio").toLowerCase();
      const variacaoDirecao =
        { esquerda: 0.08, meio: 0.0, direita: -0.08 }[lado] || 0;
      const chancePenalti = Math.max(
        0.42,
        Math.min(0.9, chance + variacaoDirecao),
      );
      const converteu = Math.random() < chancePenalti;
      if (converteu) {
        fluxoDecisao.resultado.gols++;
        return lado === "meio"
          ? "Pênalti convertido no meio do gol! Você marcou com categoria."
          : `Pênalti convertido para o ${lado}! O goleiro não conseguiu chegar.`;
      }
      return lado === "meio"
        ? "O goleiro adivinhou e defendeu o pênalti no centro."
        : `O goleiro chegou no lado ${lado} e falhou a sua escolha.`;
    }

    if (opcao.tipo === "penalti-defesa") {
      const lado = ["esquerdo", "direito", "centro"][
        Math.floor(Math.random() * 3)
      ];
      const defesa =
        Math.random() < Math.max(0.46, Math.min(0.88, chance + 0.12));
      if (defesa) {
        fluxoDecisao.resultado.golsEvitados++;
        fluxoDecisao.resultado.defesas++;
        return `Defesa! Você antecipou a direção ${lado} e segurou o pênalti.`;
      }
      return `O atacante marcou para o ${lado}. Você não conseguiu impedir a cobrança.`;
    }

    if (!sucesso) {
      return ["defesa", "reflexos", "fisico", "velocidade"].includes(
        opcao.atributo,
      )
        ? "O adversário conseguiu passar. A jogada continua perigosa."
        : "A defesa adversária leu a jogada e recuperou a bola.";
    }
    if (opcao.tipo === "finalizacao") {
      fluxoDecisao.resultado.gols++;
      return "GOL! Sua finalização encontrou o caminho da rede.";
    }
    if (opcao.tipo === "passe") {
      fluxoDecisao.resultado.jogadasCriadas++;
      if (Math.random() < 0.68) {
        fluxoDecisao.resultado.assistencias++;
        return "Passe perfeito! A jogada terminou em gol e você deu a assistência.";
      }
      return "Seu passe encontrou o companheiro e criou uma boa chance.";
    }
    if (opcao.tipo === "reposicao") {
      fluxoDecisao.resultado.jogadasCriadas++;
      if (Math.random() < 0.3) {
        fluxoDecisao.resultado.assistencias++;
        return "Reposição precisa! O contra-ataque terminou em gol e você deu a assistência.";
      }
      return "Sua reposição encontrou um companheiro e iniciou o contra-ataque.";
    }
    if (opcao.tipo === "drible") {
      fluxoDecisao.resultado.driblesCompletos++;
      const recompensa = Math.random();
      if (recompensa < 0.3) {
        fluxoDecisao.resultado.gols++;
        return "Você superou a marcação e marcou!";
      }
      if (recompensa < 0.68) {
        fluxoDecisao.resultado.assistencias++;
        return "Você venceu o marcador e serviu o companheiro para o gol.";
      }
      return "Você venceu o marcador e manteve a posse no ataque.";
    }
    if (ehGoleiro && !opcao.contaComoDesarme) fluxoDecisao.resultado.defesas++;
    else fluxoDecisao.resultado.desarmes++;
    fluxoDecisao.resultado.golsEvitados++;
    const acoesDefensivasBemSucedidas =
      fluxoDecisao.resultado.defesas + fluxoDecisao.resultado.desarmes;
    const chanceContraAtaqueBase = ehGoleiro ? 0.25 : 0.15;
    const chanceContraAtaque = Math.min(
      0.65,
      chanceContraAtaqueBase + acoesDefensivasBemSucedidas * 0.1,
    );
    if (Math.random() < chanceContraAtaque) {
      fluxoDecisao.resultado.golsEquipeCriados++;
      fluxoDecisao.resultado.jogadasCriadas++;
      if (opcao.contaComoDesarme)
        return "Você saiu da área, afastou a bola e ainda iniciou um contra-ataque perigoso.";
      if (opcao.atributo === "reflexos")
        return "Defesaça! Você evitou o gol e iniciou um contra-ataque que terminou em gol.";
      return "Ação defensiva perfeita! Você interrompeu o ataque e iniciou um contra-ataque que terminou em gol.";
    }
    if (opcao.contaComoDesarme)
      return "Boa saída! Você chegou antes do atacante e afastou o perigo para contar como desarme.";
    if (opcao.atributo === "reflexos")
      return "Defesaça! Você evitou o gol e manteve sua equipe na partida.";
    if (opcao.atributo === "fisico")
      return "Você ganhou a disputa e afastou o perigo da área.";
    if (opcao.atributo === "velocidade")
      return "Recuperação decisiva! Você chegou a tempo e cortou a jogada.";
    return "Ação defensiva perfeita! Você interrompeu o ataque adversário.";
  }

  function encerrarDecisoesPartida(jogarPartida) {
    const fluxo = fluxoDecisao;
    if (!fluxo || (!jogarPartida && fluxo.escolhaConfirmada)) return;
    pararRelogioPartida();
    $("jja-modal-decisao").hidden = true;
    fluxoDecisao = null;
    decisaoEmAndamento = false;
    renderizar();
    if (jogarPartida) {
      bloquearAcoesPartida();
      // Executa assíncrono; usa interativo=true para o jogador bater/defender a 1ª cobrança
      (async () => {
        try {
          await simularPartida(
            fluxo.indice,
            true,
            {
              participou: fluxo.participou,
              minutos: fluxo.janela?.minutos ?? null,
              ...fluxo.resultado,
              placarInicial: fluxo.placarInicial,
              minutosGols: fluxo.golsPartida,
            },
            { interativo: true },
          );
        } catch (erro) {
          console.error(
            "[FootMain] Falha ao concluir partida com decisões:",
            erro,
          );
          fluxoDecisao = null;
          decisaoEmAndamento = false;
          bloqueioAcoesPartida = false;
          informar(
            `Não foi possível concluir a partida: ${erro.message || erro}`,
            true,
          );
          renderizar();
        }
      })();
    }
  }

  function configurarDecisoesPartida() {
    $("jja-decisao-confirmar-lance")?.addEventListener("click", () => {
      if (!fluxoDecisao || fluxoDecisao.decisaoRespondida) return;
      const confirmarLance = $("jja-decisao-confirmar-lance");
      confirmarLance.hidden = true;
      confirmarLance.disabled = true;
      exibirLanceDecisao();
    });
    $("jja-decisao-opcoes")?.addEventListener("click", (evento) => {
      const botao = evento.target.closest("[data-opcao]");
      if (!botao || !fluxoDecisao) return;
      const lance = fluxoDecisao.lances[fluxoDecisao.indiceLance];
      const opcao = lance.opcoes[Number(botao.dataset.opcao)];
      if (!opcao || fluxoDecisao.decisaoRespondida) return;
      fluxoDecisao.decisaoRespondida = true;
      fluxoDecisao.escolhaConfirmada = true;
      const resultado = fluxoDecisao.resultado;
      const golsAntes =
        resultado.gols + resultado.assistencias + resultado.golsEquipeCriados;
      $("jja-decisao-feedback").textContent = resolverDecisao(opcao);
      const golsMarcados =
        resultado.gols + resultado.assistencias + resultado.golsEquipeCriados - golsAntes;
      if (golsMarcados > 0) {
        const lado = fluxoDecisao.placarInicial.meuLado;
        fluxoDecisao.placarAoVivo[
          lado === "casa" ? "golsCasa" : "golsFora"
        ] += golsMarcados;
        for (let indiceGol = 0; indiceGol < golsMarcados; indiceGol++)
          fluxoDecisao.golsPartida.push({
            lado,
            minuto: fluxoDecisao.minuto,
          });
      }
      atualizarPlacarDecisao();
      const opcoes = $("jja-decisao-opcoes");
      opcoes.hidden = true;
      opcoes.querySelectorAll("button").forEach((opcao) => {
        opcao.disabled = true;
      });
      $("jja-decisao-confirmar-lance").hidden = true;
      $("jja-decisao-confirmar-lance").disabled = true;
      $("jja-decisao-voltar").hidden = true;
      $("jja-decisao-status").textContent = "Ação concluída";
      const fluxo = fluxoDecisao;
      setTimeout(() => {
        if (fluxoDecisao !== fluxo) return;
        fluxo.decisaoRespondida = false;
        iniciarRelogioPartida();
      }, 1200);
    });
    $("jja-decisao-velocidade")?.addEventListener("click", () => {
      if (!fluxoDecisao) return;
      const relogioAtivo = !!fluxoDecisao.relogio;
      fluxoDecisao.velocidade = fluxoDecisao.velocidade === 1 ? 2 : 1;
      if (relogioAtivo) {
        pararRelogioPartida();
        iniciarRelogioPartida();
      } else {
        atualizarBotaoVelocidade();
      }
    });
    $("jja-decisao-voltar")?.addEventListener("click", () =>
      encerrarDecisoesPartida(false),
    );
    $("jja-modal-decisao")?.addEventListener("click", (evento) => {
      if (
        evento.target === evento.currentTarget &&
        !fluxoDecisao?.escolhaConfirmada
      )
        encerrarDecisoesPartida(false);
    });
    document.addEventListener("keydown", (evento) => {
      if (
        evento.key === "Escape" &&
        fluxoDecisao &&
        !fluxoDecisao.escolhaConfirmada
      )
        encerrarDecisoesPartida(false);
    });
  }

  function configurarModalProximaPartida() {
    const modal = $("jja-modal-proxima");
    const dialogo = modal?.querySelector('[role="dialog"]');
    let elementoAnterior = null;

    const fechar = () => {
      if (!modal || modal.hidden) return;
      modal.hidden = true;
      elementoAnterior?.focus();
    };

    $("jja-jogar")?.addEventListener("click", () => {
      if (!modal) return;
      elementoAnterior = document.activeElement;
      const jogosLesao = Number(estado?.disponibilidade?.jogosLesao) || 0;
      const botaoLesao = $("jja-proxima-lesao");
      if (botaoLesao) {
        botaoLesao.hidden =
          jogosLesao <= 0 || !!estado?.disponibilidade?.lesaoCarreira;
        botaoLesao.textContent = `Simular partidas até o fim da lesão (${jogosLesao})`;
      }
      $("jja-proxima-contexto").textContent =
        jogosLesao > 0
          ? `Você está lesionado e ficará fora das próximas ${jogosLesao} partidas. Como deseja avançar?`
          : "Como deseja avançar nesta partida?";
      modal.hidden = false;
      $("jja-proxima-jogar")?.focus();
    });
    $("jja-proxima-cancelar")?.addEventListener("click", fechar);
    $("jja-proxima-jogar")?.addEventListener("click", () => {
      fechar();
      simularProxima().catch((erro) => {
        console.error("[FootMain] Falha ao iniciar a partida:", erro);
        fluxoDecisao = null;
        decisaoEmAndamento = false;
        bloqueioAcoesPartida = false;
        ocultarCarregamento();
        informar(
          `Não foi possível iniciar a partida: ${erro.message || erro}`,
          true,
        );
        renderizar();
      });
    });
    $("jja-proxima-simular")?.addEventListener("click", () => {
      fechar();
      simularProximaAutomaticamente();
    });
    $("jja-proxima-lesao")?.addEventListener("click", () => {
      fechar();
      simularAteFimLesao();
    });
    modal?.addEventListener("click", (evento) => {
      if (evento.target === evento.currentTarget) fechar();
    });
    document.addEventListener("keydown", (evento) => {
      if (evento.key === "Escape" && modal && !modal.hidden) fechar();
      if (evento.key === "Tab" && modal && !modal.hidden && dialogo) {
        const botoes = [
          ...dialogo.querySelectorAll("button:not([disabled])"),
        ].filter((botao) => !botao.hidden);
        if (!botoes.length) return;
        const primeiro = botoes[0];
        const ultimo = botoes[botoes.length - 1];
        if (evento.shiftKey && document.activeElement === primeiro) {
          evento.preventDefault();
          ultimo.focus();
        } else if (!evento.shiftKey && document.activeElement === ultimo) {
          evento.preventDefault();
          primeiro.focus();
        }
      }
    });
  }

  function configurarModalOpcoesSimulacao() {
    const modal = $("jja-modal-simulacao");
    const dialogo = modal?.querySelector('[role="dialog"]');
    let elementoAnterior = null;

    const fechar = () => {
      if (!modal || modal.hidden) return;
      modal.hidden = true;
      elementoAnterior?.focus();
    };

    const abrir = (gatilho) => {
      if (!modal || gatilho?.disabled) return;
      elementoAnterior = gatilho;
      modal.hidden = false;
      const primeiraOpcao = [
        ...modal.querySelectorAll("button:not([disabled])"),
      ].find((botao) => !botao.hidden);
      (primeiraOpcao || dialogo)?.focus();
    };

    $("jja-opcoes-simulacao")?.addEventListener("click", (evento) =>
      abrir(evento.currentTarget),
    );
    $("mobile-action-options")?.addEventListener("click", (evento) =>
      abrir(evento.currentTarget),
    );
    $("jja-simulacao-cancelar")?.addEventListener("click", fechar);
    $("jja-simular-restantes")?.addEventListener("click", async () => {
      fechar();
      try {
        await simularRestantes(false, true, modoRapidoAtivo());
      } catch (erro) {
        console.error("[FootMain] Falha ao simular a temporada.", erro);
        informar(
          `A simulação foi interrompida: ${erro.message || erro}`,
          true,
        );
      }
    });
    $("jja-simular-carreira")?.addEventListener("click", () => {
      fechar();
      simularFimCarreira();
    });
    modal?.addEventListener("click", (evento) => {
      if (evento.target === evento.currentTarget) fechar();
    });
    document.addEventListener("keydown", (evento) => {
      if (evento.key === "Escape" && modal && !modal.hidden) fechar();
      if (evento.key !== "Tab" || !modal || modal.hidden || !dialogo) return;
      const botoes = [
        ...dialogo.querySelectorAll("button:not([disabled])"),
      ].filter((botao) => !botao.hidden);
      if (!botoes.length) return;
      const primeiro = botoes[0];
      const ultimo = botoes[botoes.length - 1];
      if (evento.shiftKey && document.activeElement === primeiro) {
        evento.preventDefault();
        ultimo.focus();
      } else if (!evento.shiftKey && document.activeElement === ultimo) {
        evento.preventDefault();
        primeiro.focus();
      }
    });
  }

  async function simularProximaAutomaticamente() {
    filaModaisPartida = [];
    if (bloqueioAcoesPartida || decisaoEmAndamento) return;
    if (!estado) {
      informar("Inicie sua carreira primeiro.", true);
      return;
    }

    const indice = estado.partidas.findIndex(
      (partida) => partida.status === "agendada" && !ehPartidaDeIA(partida),
    );
    if (indice < 0) {
      informar("A temporada já foi concluída.");
      return;
    }

    const partida = estado.partidas[indice];
    bloqueioAcoesPartida = true;
    renderizar();
    try {
      if (
        !partida.coletivaPendente &&
        !partida.coletivaProcessada &&
        typeof abrirColetivaImprensa === "function"
      ) {
        await abrirColetivaImprensa(partida, estado, false);
        salvar();
      }
      await simularPartidaComCarregamento(indice, "Simulando partida...");
    } finally {
      bloqueioAcoesPartida = false;
      renderizar();
    }
  }

  async function simularPartidaComCarregamento(
    indice,
    texto = "Simulando partida...",
    interacao = null,
  ) {
    await mostrarCarregamento(texto);
    try {
      await simularPartida(indice, true, interacao, {
        interativo: false,
        adiarModais: true,
      });
    } finally {
      ocultarCarregamento();
    }
    if (filaModaisPartida.length > 0) await processarFilaModais();
  }

  async function simularAteFimLesao() {
    filaModaisPartida = [];
    if (bloqueioAcoesPartida || decisaoEmAndamento) return;
    if (!estado) {
      informar("Inicie sua carreira primeiro.", true);
      return;
    }

    const disponibilidade = estado.disponibilidade || disponibilidadeInicial();
    if (
      disponibilidade.lesaoCarreira ||
      Number(disponibilidade.jogosLesao) <= 0
    ) {
      informar("Não há uma lesão com partidas restantes para simular.", true);
      return;
    }

    bloqueioAcoesPartida = true;
    let partidasSimuladas = 0;
    try {
      await mostrarCarregamento("Simulando partidas até o fim da lesão...");
      while (
        !estado.disponibilidade?.lesaoCarreira &&
        Number(estado.disponibilidade?.jogosLesao) > 0
      ) {
        const indice = estado.partidas.findIndex(
          (partida) => partida.status === "agendada" && !ehPartidaDeIA(partida),
        );
        if (indice < 0) break;

        const partida = estado.partidas[indice];
        await simularPartida(indice, false, null, { interativo: false });
        if (partida.status !== "concluida") {
          informar(
            "A simulação foi interrompida porque uma partida não pôde ser concluída.",
            true,
          );
          return;
        }
        partidasSimuladas++;
      }

      const jogosRestantes = Number(estado.disponibilidade?.jogosLesao) || 0;
      informar(
        estado.disponibilidade?.lesaoCarreira
          ? "A simulação foi interrompida porque uma lesão gravíssima encerrou a carreira."
          : jogosRestantes > 0
            ? `${partidasSimuladas} partida(s) simulada(s). Você segue lesionado por mais ${jogosRestantes} partida(s), que poderão ser simuladas na próxima temporada.`
            : `Lesão encerrada após simular ${partidasSimuladas} partida(s).`,
      );
    } finally {
      ocultarCarregamento();
      bloqueioAcoesPartida = false;
      renderizar();
    }
  }

  async function simularProxima() {
    filaModaisPartida = [];
    if (bloqueioAcoesPartida || decisaoEmAndamento) return;
    if (!estado) {
      informar("Inicie sua carreira primeiro.", true);
      return;
    }

    const indice = estado.partidas.findIndex(
      (p) => p.status === "agendada" && !ehPartidaDeIA(p),
    );
    if (indice < 0) {
      informar("A temporada já foi concluída.");
      return;
    }
    const partida = estado.partidas[indice];
    if (
      !partida.coletivaPendente &&
      !partida.coletivaProcessada &&
      typeof abrirColetivaImprensa === "function"
    ) {
      await abrirColetivaImprensa(partida, estado, false);
      salvar();
    }
    const pelaSelecao = partida.tipo === "selecao";
    const disponibilidade = estado.disponibilidade || disponibilidadeInicial();
    const chaveEquipe = pelaSelecao ? "selecao" : "clube";
    const indisponivel =
      disponibilidade.lesaoCarreira ||
      disponibilidade.jogosLesao > 0 ||
      Number(disponibilidade.suspensoes?.[chaveEquipe]) > 0;
    if (indisponivel) {
      bloquearAcoesPartida();
      await simularPartidaComCarregamento(indice);
      return;
    }
    const times = clubesDisponiveis();
    const meuClube = pelaSelecao
      ? typeof SELECOES !== "undefined"
        ? SELECOES.find((selecao) => selecao.id === estado.nacionalidade) || {
            id: estado.nacionalidade,
            nome: estado.nacionalidade || "Seleção",
          }
        : null
      : times.find((clube) => clube.id === estado.clubeId);
    const adversario =
      (pelaSelecao && typeof SELECOES !== "undefined"
        ? SELECOES.find((selecao) => selecao.id === partida.adversarioId)
        : null) ||
      times.find((clube) => clube.id === partida.adversarioId) ||
      (typeof CLUBES_REGIONAIS !== "undefined"
        ? CLUBES_REGIONAIS.find((clube) => clube.id === partida.adversarioId)
        : null) ||
      (pelaSelecao
        ? {
            id: partida.adversarioId || `${estado.nacionalidade}-adversario`,
            nome: partida.adversarioNome || "Seleção adversária",
          }
        : null);
    if (!meuClube || (!pelaSelecao && !adversario)) {
      bloquearAcoesPartida();
      await simularPartidaComCarregamento(indice);
      return;
    }
    const forcaTime = pelaSelecao
      ? Number(getConfig()?.selecao?.potencias?.[meuClube.id]) || 60
      : forcaClube(meuClube);
    const relacaoTreinador = Number(estado.relacaoTreinador ?? 60);
    const fatorRelacaoTreinador = relacaoTreinador < 20 ? 0.78 : relacaoTreinador < 35 ? 0.86 : relacaoTreinador < 50 ? 0.93 : 1;
    const chanceJogarBase = Math.max(
      0.68,
      Math.min(0.99, (0.9 + (estado.overall - forcaTime) * 0.006) * fatorRelacaoTreinador),
    );
    const chanceJogar = obterChanceJogarComDisputaPosicao(
      chanceJogarBase,
      partida,
      meuClube.id,
    );
    const participou = Math.random() < chanceJogar;
    if (!participou) {
      bloquearAcoesPartida();
      await simularPartidaComCarregamento(indice, "Preparando a partida...", {
        participou: false,
      });
      return;
    }
    const chanceTitular = Number(partida.chanceTitularJogador);
    const janelaMinutos = calcularJanelaMinutosJogador(
      relacaoTreinador,
      Math.random() < (Number.isFinite(chanceTitular) ? chanceTitular : 0.5),
    );
    await mostrarCarregamento("Preparando a partida...");
    try {
      const lancesCriados = criarLancesDaPartida();
      const lances = Array.isArray(lancesCriados)
        ? lancesCriados.slice(
            0,
            Math.max(1, Math.min(3, Math.round(janelaMinutos.minutos / 30))),
          )
        : lancesCriados;
      if (!Array.isArray(lances) || !lances.length) {
        await simularPartidaComCarregamento(indice, "Preparando a partida...", {
          participou: true,
        });
        return;
      }
      const forcaMinhaEquipe = pelaSelecao
        ? Number(getConfig()?.selecao?.potencias?.[meuClube.id]) || 60
        : forcaClube(meuClube);
      const forcaAdversaria = adversario
        ? pelaSelecao
          ? Number(getConfig()?.selecao?.potencias?.[adversario.id]) || 60
          : forcaClube(adversario)
        : 60 + Math.random() * 20;
      const deltaPlacar =
        (partida.casa
          ? forcaMinhaEquipe - forcaAdversaria
          : forcaAdversaria - forcaMinhaEquipe) / 25 +
        (partida.casa ? 0.22 : -0.22);
      const placarInicial = {
        golsCasa: sortearPoisson(Math.max(0.25, 1.35 + deltaPlacar * 0.55)),
        golsFora: sortearPoisson(Math.max(0.25, 1.15 - deltaPlacar * 0.45)),
        casaNome: partida.casa
          ? meuClube.nome || "Seleção"
          : adversario?.nome || partida.adversarioNome || "Adversário",
        foraNome: partida.casa
          ? adversario?.nome || partida.adversarioNome || "Adversário"
          : meuClube.nome || "Seleção",
        meuLado: partida.casa ? "casa" : "fora",
      };
      const agenda = criarAgendaPartida(placarInicial, lances, janelaMinutos);
      const placarAoVivo = { golsCasa: 0, golsFora: 0 };
      const golsPartida = [];
      let indiceAgenda = 0;
      while (
        indiceAgenda < agenda.length &&
        agenda[indiceAgenda].minuto <= janelaMinutos.inicio
      ) {
        const evento = agenda[indiceAgenda];
        if (evento.tipo === "gol") {
          placarAoVivo[evento.lado === "casa" ? "golsCasa" : "golsFora"]++;
          golsPartida.push({ lado: evento.lado, minuto: evento.minuto });
        }
        indiceAgenda++;
      }
      fluxoDecisao = {
        indice,
        participou: true,
        placarInicial,
        placarAoVivo,
        golsPartida,
        lances,
        indiceLance: 0,
        minuto: janelaMinutos.inicio,
        janela: janelaMinutos,
        velocidade: 1,
        agenda,
        indiceAgenda,
        relogio: null,
        escolhaConfirmada: false,
        decisaoRespondida: false,
        resultado: {
          gols: 0,
          assistencias: 0,
          golsEvitados: 0,
          golsEquipeCriados: 0,
          driblesCompletos: 0,
          desarmes: 0,
          defesas: 0,
          jogadasCriadas: 0,
        },
      };
      decisaoEmAndamento = true;
      renderizar();
    } finally {
      ocultarCarregamento();
    }
    $("jja-modal-decisao").hidden = false;
    iniciarRelogioPartida();
  }

  async function simularRestantes(
    simulacaoAutomatica = false,
    comLoading = false,
    simulacaoRapida = modoRapidoAtivo(),
  ) {
    if (decisaoEmAndamento || (bloqueioAcoesPartida && !simulacaoAutomatica))
      return;
    if (!estado) {
      informar("Inicie sua carreira primeiro.", true);
      return;
    }
    const existemPartidasAgendadas = estado.partidas.some(
      (partida) => partida.status === "agendada",
    );
    const existeDistribuicaoColetivaPendente =
      estado.modoSimulacaoTemporada === "coletiva" &&
      !estado.salvaOficialmente;
    if (!existemPartidasAgendadas && !existeDistribuicaoColetivaPendente) {
      informar("A temporada já foi concluída.");
      return;
    }

    filaModaisPartida = [];

    if (!simulacaoAutomatica && typeof confirmarAcao === "function") {
      const confirmado = await confirmarAcao(
        "A temporada será concluída automaticamente e todos os jogos restantes serão simulados.\n\nDeseja continuar?",
        "Confirmar simulação da temporada",
      );
      if (!confirmado) return;
    }

    if (comLoading)
      await mostrarCarregamento(
        simulacaoRapida
          ? "Simulação rápida: simulando o restante da temporada..."
          : "Simulando o restante da temporada...",
      );
    const finalizarMedicaoTemporada = window.FootMainPerformance?.start(
      "simular_temporada_completa",
    );
    simulandoTemporada = true;
    estado.modoSimulacaoTemporada = "coletiva";
    estado.simulacaoRapida = simulacaoRapida;
    if (simulacaoRapida) estado.rankingGlobalOutrasLigas = null;
    estado.estatisticasColetivasDistribuidas = false;
    estado.jogadoresDistribuicaoColetiva = {};
    adiarPromocaoBaseAteFim = !simulacaoAutomatica && !simulandoCarreira;
    promocaoBasePendente = null;
    bloqueioAcoesPartida = true;

    try {
      if (simulacaoRapida) gerarCandidatosBolaDeOuroRapida();
      let indice;
      let partidasSimuladas = 0;
      while (
        (indice = estado.partidas.findIndex(
          (p) => p.status === "agendada" && !ehPartidaDeIA(p),
        )) >= 0
      ) {
        const partida = estado.partidas[indice];
        if (
          !simulacaoRapida &&
          !partida.coletivaPendente &&
          !partida.coletivaProcessada &&
          typeof abrirColetivaImprensa === "function"
        ) {
          await abrirColetivaImprensa(partida, estado, true);
        }
        await simularPartida(indice, false, null, {
          interativo: false,
          simulacaoEmLote: true,
          simulacaoColetiva: true,
          simulacaoRapida,
        });
        if (partida.status === "agendada") {
          informar(
            `A simulação parou em ${partida.competicao || "uma competição"}: ${partida.adversarioNome || partida.adversarioId || "adversário não definido"}. O progresso anterior foi salvo; verifique os dados desta partida para continuar.`,
            true,
          );
          salvar();
          return;
        }
        partidasSimuladas++;
        if (partidasSimuladas % (simulacaoRapida ? 25 : 5) === 0) {
          const agendadas = estado.partidas.filter((p) => p.status === "agendada" && !ehPartidaDeIA(p)).length;
          atualizarProgressoCarregamento(
            Math.min(65, partidasSimuladas / Math.max(1, partidasSimuladas + agendadas) * 65),
            `${simulacaoRapida ? "Simulação rápida" : "Simulando a temporada"} ${estado.ano}... (${partidasSimuladas} partidas concluídas)`,
          );
          const textoCarregamento = loadingEl?.querySelector(
            ".footmain-loading-texto",
          );
          if (textoCarregamento) {
            textoCarregamento.textContent = `${simulacaoRapida ? "Simulação rápida" : "Simulando a temporada"} ${estado.ano}... (${partidasSimuladas} partidas concluídas)`;
          }
          salvar();
          await cederTempoAoNavegador();
        }
      }

      salvar();
      if (
        !estado.partidas.some((p) => p.status === "agendada") &&
        !estado.salvaOficialmente
      )
        await finalizarTemporadaOficial();
      if (estado.salvaOficialmente) {
        atualizarProgressoCarregamento(
          100,
          `Temporada ${estado.ano} concluída`,
        );
        await cederTempoAoNavegador();
      }
    } finally {
      finalizarMedicaoTemporada?.();
      bloqueioAcoesPartida = false;
      simulandoTemporada = false;
      adiarPromocaoBaseAteFim = false;
      if (comLoading) ocultarCarregamento();
      renderizar();
    }

    if (promocaoBasePendente) {
      const promocao = promocaoBasePendente;
      promocaoBasePendente = null;
      const aceitou = await perguntarPromocaoDaBase(
        promocao.temporada,
        promocao.clubeBase,
      );
      if (aceitou) {
        const carreira =
          typeof obterCarreiraAtual === "function" ? obterCarreiraAtual() : {};
        if (String(carreira.id) === String(promocao.carreiraId)) {
          carreira.subiuProfissional = true;
          carreira.clubeBaseDestinoPendente = "";
          if (typeof salvarCarreiraAtual === "function")
            salvarCarreiraAtual(carreira);
        }
      }
    }

    await processarFilaModaisTitulos();
    filaModaisPartida = [];
  }

  async function finalizarTemporadaOficial() {
    if (!estado || estado.salvaOficialmente || !estado.integrado) {
      return;
    }
    try {
      if (!estado.simulacaoRapida) {
        (estado.rodadas || []).forEach((_, indice) =>
          simularOutrosJogosDaRodada(indice),
        );
      }
      if (estado.modoSimulacaoTemporada === "coletiva") {
        if (estado.simulacaoRapida) {
          estado.estatisticasColetivasDistribuidas = true;
        } else {
          await distribuirEstatisticasColetivasTemporada();
        }
      }
      const carreira =
        typeof obterCarreiraAtual === "function" ? obterCarreiraAtual() : {};
      if (String(carreira.id) !== String(estado.carreiraId))
        throw new Error(
          "A carreira ativa mudou durante a temporada. Os resultados não foram anexados para evitar misturar carreiras.",
        );
      const historicoCompleto =
        typeof lerHistorico === "function" ? lerHistorico() : [];
      const historicoCarreira = historicoCompleto.filter(
        (t) => String(t.carreiraId) === String(estado.carreiraId),
      );
      if (historicoCarreira.some((t) => Number(t.ano) === Number(estado.ano))) {
        estado.salvaOficialmente = true;
        if (estado.modoSimulacaoTemporada === "coletiva") {
          estado.modoSimulacaoTemporada = "coletiva-finalizada";
        }
        delete estado.jogadoresDistribuicaoColetiva;
        salvar();
        return;
      }
      const clubeTemporada = obterClube(estado.clubeId);
      if (clubeTemporada && clubeTemporada.tipo !== "base") {
        atualizarProgressoCarregamento(
          80,
          `Fechando a temporada ${estado.ano}... preparando rankings globais`,
        );
        await cederTempoAoNavegador();
        if (estado.simulacaoRapida) {
          prepararRankingRapido();
        } else {
          await prepararRankingOutrasLigasCooperativo({ forcar: true });
        }
        atualizarProgressoCarregamento(
          90,
          `Fechando ${estado.ano}... iniciando títulos e prêmios`,
        );
        await cederTempoAoNavegador();
      }
      const posRadio = document.querySelector(
        `input[name="posicao"]#${estado.posicao}`,
      );
      const posicaoArg = posRadio ? posRadio.id : estado.posicao;
      const temporada =
        typeof criarTemporada === "function"
          ? criarTemporada(
              estado.nome,
              estado.idade,
              estado.ano,
              posicaoArg,
              historicoCarreira,
              estado.nacionalidade,
              estado.clubeId,
            )
          : null;
      if (!temporada)
        throw new Error("Não foi possível construir a temporada oficial.");
      const e = estado.estatisticas;
      aplicarDesempenhoPosicional(temporada);
      temporada.jogos = e.jogos;
      temporada.gols = e.gols;
      temporada.assistencias = e.assistencias;
      temporada.jogosClube = e.jogosClube || 0;
      temporada.golsClube = e.golsClube || 0;
      temporada.assistenciasClube = e.assistenciasClube || 0;
      temporada.jogosSelecao = e.jogosSelecao || 0;
      temporada.golsSelecao = e.golsSelecao || 0;
      temporada.assistenciasSelecao = e.assistenciasSelecao || 0;
      temporada.convocado = !!e.convocado;
      temporada.jogosSelecaoPorCompeticao = e.jogosSelecaoPorCompeticao || {};
      temporada.golsSelecaoPorCompeticao = e.golsSelecaoPorCompeticao || {};
      temporada.classificadoCopa = !!estado.classificadoCopa;
      temporada.posicaoEliminatorias =
        Number(estado.posicaoEliminatorias) || null;
      temporada.partidasEliminatorias = estado.partidas.filter(
        (p) =>
          p.competicao === "Eliminatórias da Copa do Mundo" &&
          p.status === "concluida",
      );
      temporada.cartaoAmarelo = e.amarelos;
      temporada.cartaoVermelho = e.vermelhos;
      temporada.motm = Number(e.motm) || 0;
      temporada.driblesCompletos = Number(e.driblesCompletos) || 0;
      temporada.desarmes = Number(e.desarmes) || 0;
      temporada.defesas = Number(e.defesas) || 0;
      temporada.jogadasCriadas = Number(e.jogadasCriadas) || 0;

      // Garante que o estado tem um array e que a temporada compartilha a mesma referência.
      estado.eventos = Array.isArray(estado.eventos) ? estado.eventos : [];
      temporada.eventos = estado.eventos;

      temporada.lesaoGrave = temporada.eventos.some(
        (evento) => evento.tipo === "lesao-grave",
      );
      temporada.lesaoCarreira = !!estado.disponibilidade?.lesaoCarreira;
      temporada.jogosForaProximaTemporada =
        Number(estado.disponibilidade?.jogosLesao) || 0;
      temporada.cleanSheets =
        estado.posicao === "GOL"
          ? Number(estado.desempenhoPosicional?.jogosSemSofrer) || 0
          : 0;
      temporada.penaltisDefendidos = 0;
      temporada.penaltisCometidos = 0;
      temporada.minutosJogados =
        Math.max(0, Math.round(Number(e.minutosJogados) || 0)) ||
        e.jogos * 90;
      temporada.partidasCompletas =
        Math.max(0, Math.floor(Number(e.partidasCompletas) || 0));
      temporada.clube = estado.clubeId;
      temporada.rankingLiga = estado.liga
        ? {
            ano: estado.ano,
            liga: estado.liga,
            ...obterRankingsLiga(),
          }
        : null;
      temporada.ano = estado.ano;
      temporada.idade = estado.idade;
      temporada.nome = estado.nome;
      temporada.nacionalidade = estado.nacionalidade;
      temporada.posicaoDetalhe = estado.posicao;
      temporada.posicao =
        (typeof POSICOES_CAMPO !== "undefined" &&
          POSICOES_CAMPO[estado.posicao]?.nome) ||
        estado.posicao;

      // --- Eventos sintéticos de defesa/goleiro -----------------------------
      // Entram em estado.eventos (jogo: 0 = "sem partida específica") e por isso
      // aparecem no resumo da temporada E são considerados nos prêmios.
      const eventosSinteticos = [];
      if (Number(e.defesas) >= 10 && Math.random() < 0.65)
        eventosSinteticos.push("defesa-ultimo-lance");
      if (Number(e.defesas) >= 20 && Math.random() < 0.55)
        eventosSinteticos.push("penalti-defendido");
      if (Number(e.desarmes) >= 30 && Math.random() < 0.6)
        eventosSinteticos.push("interceptacao-decisiva");
      if (Number(e.desarmes) >= 50 && Math.random() < 0.5)
        eventosSinteticos.push("contra-ataque-desarmado");

      eventosSinteticos.forEach((tipo) => {
        estado.eventos.push({ tipo, jogo: 0 });
      });

      // Passa a referência real (a função só faz .filter(), não muta).
      atualizarProgressoCarregamento(
        90,
        `Fechando a temporada ${estado.ano}... calculando títulos e prêmios`,
      );
      await cederTempoAoNavegador();
      const trofeusCalculados = gerarTrofeusTemporada(
        temporada.posicaoKey,
        e.jogos,
        e.gols,
        e.assistencias,
        estado.ano,
        estado.idade,
        historicoCarreira,
        estado.nacionalidade,
        estado.clubeId,
        estado.eventos,
        temporada.overall,
        estado.posicao,
        !!e.convocado,
        temporada.atributos,
        false,
        temporada.rankingLiga,
        estado.carreiraId,
      );

      const tabela = estado.tabela
        .filter((t) => !String(t.id).startsWith("__rodada__"))
        .sort(
          (a, b) => b.pts - a.pts || b.gp - b.gc - (a.gp - a.gc) || b.gp - a.gp,
        );
      const campeao =
        !ehClubeBase(estado.clubeId) && tabela[0]?.id === estado.clubeId;
      const nomesTrofeus =
        typeof obterNomesTrofeusClube === "function"
          ? obterNomesTrofeusClube(estado.clubeId)
          : { liga: estado.liga };

      const trofeusClube = [...(estado.trofeusClube || [])];
      if (campeao && !trofeusClube.includes(nomesTrofeus.liga || estado.liga)) {
        trofeusClube.push(nomesTrofeus.liga || estado.liga);
        enfileirarTrofeu(nomesTrofeus.liga || estado.liga, "clube"); // ← NOVO
      }

      const trofeusSelecao = [...(estado.trofeusSelecao || [])];
      temporada.trofeusClube = trofeusClube;
      temporada.trofeusSelecao = trofeusSelecao;
      temporada.trofeusColetivos = [
        ...new Set([...trofeusClube, ...trofeusSelecao]),
      ];
      temporada.base =
        typeof ehClubeBase === "function" && ehClubeBase(estado.clubeId);
      temporada.campeaoCopinha =
        temporada.base && trofeusClube.includes("Copinha");
      temporada.trofeusIndividuais = (
        trofeusCalculados.trofeusIndividuais || []
      ).filter((titulo) => titulo !== "Bola de Ouro");
      const rankingBolaDeOuro = temporada.base
        ? null
        : await premiarBolaDeOuro(temporada, e, historicoCarreira);
      temporada.posicaoBolaDeOuro =
        Number(rankingBolaDeOuro?.posicaoUsuario) || 0;
      temporada.posicaoChuteiraDeOuro =
        Number(rankingBolaDeOuro?.chuteiraPosicaoUsuario) || 0;
      if (!temporada.base) {
        const rankingsGlobais = obterRankingsCompeticao("global");
        temporada.posicaoArtilharia =
          rankingsGlobais.artilharia.findIndex(
            (jogador) => String(jogador.id) === String(estado.carreiraId),
          ) + 1 || 0;
        temporada.posicaoAssistencias =
          rankingsGlobais.assistencias.findIndex(
            (jogador) => String(jogador.id) === String(estado.carreiraId),
          ) + 1 || 0;
      }
      temporada.trofeusIndividuais
        .filter((titulo) => titulo !== "Bola de Ouro")
        .forEach(enfileirarPremioIndividual);
      const possuiDadosBolaDeOuro =
        !temporada.base &&
        ((rankingBolaDeOuro?.jogadores || []).length > 0 ||
          (rankingBolaDeOuro?.chuteira || []).length > 0);
      if (possuiDadosBolaDeOuro) {
        filaModaisPartida.push({
          tipo: "bola-de-ouro",
          ranking: rankingBolaDeOuro,
        });
      }
      atualizarProgressoCarregamento(
        96,
        `Fechando ${estado.ano}... finalizando prêmios e resultados`,
      );
      estado.trofeusColetivos = temporada.trofeusColetivos;
      estado.trofeusIndividuais = temporada.trofeusIndividuais;
      temporada.pontosReputacaoTemporada =
        (Number(estado.pontosReputacaoTemporada) || 0) +
        (servicoPatrimonioAtivo(carreira, "midia") ? 2 : 0);
      const reputacao =
        typeof consolidarReputacaoTemporada === "function"
          ? consolidarReputacaoTemporada(carreira, temporada)
          : typeof calcularReputacao === "function"
            ? calcularReputacao(carreira, [...historicoCarreira, temporada])
            : 0;
      temporada.coletivasTemporada = Number(estado.coletivasTemporada) || 0;
      temporada.reputacao = reputacao;
      temporada.valorMercado = temporada.base
        ? 0
        : typeof calcularValorMercado === "function"
          ? calcularValorMercado(
              temporada.overall,
              estado.idade,
              reputacao,
              carreira.anosContratoRestantes || 1,
            )
          : 0;
      temporada.salario = temporada.base
        ? 0
        : Number(carreira.salarioAtual) ||
          (typeof calcularSalario === "function"
            ? calcularSalario(temporada.valorMercado, reputacao, estado.clubeId)
            : 0);
      const agenteContratado = obterEmpresarioContratado(carreira);
      const agenteVigente =
        agenteContratado && !agenteContratado.contrato.vencido
          ? agenteContratado
          : null;
      if (agenteVigente && temporada.salario > 0) {
        temporada.salario = Math.round(
          temporada.salario * (1 + agenteVigente.bonusSalarial),
        );
      }

      temporada.anosContrato = Math.max(
        0,
        Number(carreira.anosContratoRestantes) || 0,
      );

      const competicoesClubeProxima = obterCompeticoesQualificadas(
        tabela,
        estado.liga,
      );
      temporada.competicoesQualificadas = estado.estatisticas.convocado
        ? obterCompeticoesSelecao(estado.nacionalidade, estado.ano)
        : [];

      const premiacaoTitulos =
        temporada.trofeusColetivos.length *
        Math.round(
          50000 +
            forcaClube(
              clubesDisponiveis().find((c) => c.id === estado.clubeId),
            ) *
              10000,
        );

      const premiacaoIndividual = temporada.trofeusIndividuais.length * 50000;
      temporada.premioFinanceiro = premiacaoTitulos + premiacaoIndividual;
      temporada.rendaTemporada =
        (Number(temporada.salario) || 0) + temporada.premioFinanceiro;
      carreira.saldo =
        Math.max(0, Number(carreira.saldo) || 0) + temporada.rendaTemporada;
      if (agenteVigente) {
        const avisoEmpresario = cobrarEmpresarioFimTemporada(
          carreira,
          agenteVigente,
          estado.clubeId,
        );
        informar(avisoEmpresario);
        if (Array.isArray(estado.feed)) {
          estado.feed.unshift({
            titulo: "Empresário",
            texto: avisoEmpresario,
          });
          estado.feed = estado.feed.slice(0, 12);
        }
      }
      estado.resumoFinanceiro = {
        reputacao,
        valorMercado: temporada.valorMercado,
        salario: temporada.salario,
        premioFinanceiro: temporada.premioFinanceiro,
        renda: temporada.rendaTemporada,
        saldo: carreira.saldo,
      };

      carreira.competicoesQualificadas = competicoesClubeProxima;
      carreira.clubeQualificado = estado.clubeId;

      carreira.nome = estado.nome;
      carreira.clube = estado.clubeId;
      carreira.posicaoDetalhe = estado.posicao;
      carreira.posicao = temporada.posicao;
      carreira.nacionalidade = estado.nacionalidade;
      const destaqueBase =
        !carreira.subiuProfissional &&
        typeof jogadorMerecePromocaoDaBase === "function" &&
        jogadorMerecePromocaoDaBase(temporada);
      const promovidoAgora =
        destaqueBase &&
        (simulandoCarreira ||
          (simulandoTemporada && !adiarPromocaoBaseAteFim) ||
          (!simulandoTemporada &&
            (await perguntarPromocaoDaBase(
              temporada,
              obterClube(estado.clubeId),
            ))));
      if (destaqueBase && adiarPromocaoBaseAteFim) {
        promocaoBasePendente = {
          temporada,
          clubeBase: obterClube(estado.clubeId),
          carreiraId: estado.carreiraId,
        };
      }
      if (promovidoAgora) carreira.subiuProfissional = true;
      let aposentarPorLimiteBase = false;
      if (!promovidoAgora && temporada.base && estado.idade >= 20) {
        const clubeDestino = sortearClubeFracoDaLigaDaBase(temporada.clube);
        const decisao =
          simulandoCarreira || simulandoTemporada
            ? "destino"
            : await perguntarDestinoOuAposentadoriaBase(
                temporada,
                clubeDestino,
              );
        if (decisao === "destino" && clubeDestino) {
          carreira.clubeBaseDestinoPendente = clubeDestino.id;
        } else {
          aposentarPorLimiteBase = true;
        }
      }
      carreira.anosContratoRestantes = Math.max(
        0,
        (Number(carreira.anosContratoRestantes) || 0) - 1,
      );
      carreira.salarioAtual =
        Number(temporada.salario) || Number(carreira.salarioAtual) || 0;
      if (window.FootMainPosicoes)
        window.FootMainPosicoes.concluirTemporada(carreira, temporada);
      const perfilContrato = $("perfil-contrato");
      if (perfilContrato)
        perfilContrato.textContent =
          carreira.anosContratoRestantes > 0
            ? `Contrato ativo · ${carreira.anosContratoRestantes} temporada(s)`
            : "Contrato encerrado; negociar na próxima temporada";
      if (perfilContrato)
        perfilContrato.textContent += ` · Confiança ${carreira.confiancaClube}/10`;
      atualizarResumoCarreira(carreira, historicoCarreira, temporada);
      const novoHistorico = [...historicoCompleto, temporada];
      atualizarProgressoCarregamento(
        98,
        `Fechando ${estado.ano}... salvando histórico e carreira`,
      );
      if (
        typeof salvarHistorico !== "function" ||
        !salvarHistorico(novoHistorico)
      )
        throw new Error("Falha ao salvar o Histórico oficial.");
      carreira.patrimonio = normalizarPatrimonioCarreira(null);
      if (typeof salvarCarreiraAtual === "function")
        salvarCarreiraAtual(carreira);
      estado.salvaOficialmente = true;
      atualizarProgressoCarregamento(
        100,
        `Temporada ${estado.ano} concluída`,
      );
      await cederTempoAoNavegador();
      if (estado.modoSimulacaoTemporada === "coletiva") {
        estado.modoSimulacaoTemporada = "coletiva-finalizada";
      }
      // Pools temporários servem apenas durante a distribuição; os eventos e
      // os rankings finais já guardam os dados persistentes necessários.
      delete estado.jogadoresDistribuicaoColetiva;
      salvar();
      if (typeof renderHistorico === "function") renderHistorico();
      if (typeof renderAtributos === "function") renderAtributos(temporada);
      const put = (id, value) => {
        const el = document.getElementById(id);
        if (el) el.textContent = String(value);
      };
      put("jogos", temporada.jogos);
      put("gols", temporada.gols);
      put("assi", temporada.assistencias);
      if (typeof atualizarDivisaoEstatisticasTemporada === "function")
        atualizarDivisaoEstatisticasTemporada(temporada);
      if (typeof atualizarVisibilidadeEstatisticasTemporada === "function")
        atualizarVisibilidadeEstatisticasTemporada();
      if (typeof atualizarTitulosResultados === "function")
        atualizarTitulosResultados(temporada);
      if (typeof atualizarMercadoResultados === "function")
        atualizarMercadoResultados(temporada);
      renderizar();
      const valor =
        typeof formatarValorEuro === "function" ? formatarValorEuro : String;
      put("perfil-nome", estado.nome);
      put("perfil-idade", estado.idade);
      put("perfil-ano", estado.ano + 1);
      const clubeFinal = clubesDisponiveis().find(
        (c) => c.id === estado.clubeId,
      );
      put("perfil-clube", clubeFinal?.nome || estado.clubeId);
      put("perfil-reputacao", temporada.reputacao);
      put("perfil-valor", valor(temporada.valorMercado));
      put("perfil-salario", valor(temporada.salario));
      put("perfil-saldo", valor(carreira.saldo));
      const selecaoNome =
        typeof SELECOES !== "undefined"
          ? SELECOES.find((s) => s.id === estado.nacionalidade)?.nome
          : "";
      put("perfil-selecao", selecaoNome || "Não definida");
      put(
        "perfil-caps",
        `${temporada.jogosSelecao} jogos · ${temporada.golsSelecao} gols`,
      );
      const carreiraEncerradaAgora =
        estado.idade >= estado.idadeLimite || temporada.lesaoCarreira;
      atualizarCampoAnoInicial(carreira, [...historicoCarreira, temporada]);
      if (carreiraEncerradaAgora && typeof mostrarResumoFinal === "function") {
        mostrarResumoFinal(
          estado.nome,
          estado.idadeLimite,
          estado.ano,
          [...historicoCarreira, temporada],
          temporada.posicao,
        );
        abrirModalFimCarreira();
      }
      if (
        aposentarPorLimiteBase &&
        typeof aposentarVoluntariamente === "function"
      ) {
        await aposentarVoluntariamente(true);
        atualizarCampoAnoInicial(carreira, [...historicoCarreira, temporada]);
        renderizar();
      }
      limparInformacao();
      if (
        !temporada.base &&
        estado.adaptacaoTreinador?.rompimentoSolicitado
      ) {
        filaModaisPartida.push({ tipo: "rompimento", temporada });
      }
      filaModaisPartida.push({ tipo: "resumo-temporada", temporada });
    } catch (erro) {
      console.error("Falha ao registrar temporada jogo a jogo:", erro);
      informar(
        `Temporada concluída, mas não foi possível registrar no Histórico: ${erro.message || erro}`,
        true,
      );
    }
  }
  function limparCamposConfiguracao() {
    const nome = $("nome");
    const idade = $("idade");
    const limite = $("idade-limite");
    const nacionalidade = $("nacionalidade");
    const baseClube = $("base-clube");
    const clubeAlvo = $("clube-alvo");
    const ano = $("ano-inicial-carreira");
    if (nome) nome.value = "";
    if (idade) idade.value = "18";
    if (limite)
      limite.value = String(
        typeof IDADE_LIMITE_PADRAO !== "undefined" ? IDADE_LIMITE_PADRAO : 40,
      );
    if (ano) {
      ano.value = String(
        typeof getConfig === "function"
          ? Number(getConfig()?.geral?.anoInicial) || 2026
          : 2026,
      );
      ano.disabled = false;
    }
    document.querySelectorAll('input[name="posicao"]').forEach((radio) => {
      radio.checked = false;
    });
    if (nacionalidade) nacionalidade.value = "";
    const filtroRegiao = $("filtro-regiao-nacionalidade");
    if (filtroRegiao) filtroRegiao.value = "";
    const posicaoSelecionada = $("posicao-selecionada");
    if (posicaoSelecionada)
      posicaoSelecionada.textContent = "Nenhuma posição selecionada";
    if (baseClube) {
      baseClube.innerHTML =
        '<option value="">Escolha a nacionalidade primeiro</option>';
      baseClube.disabled = true;
    }
    if (clubeAlvo) clubeAlvo.textContent = "Escolher clube-alvo";
    const painel = $("configuracao-jogador");
    if (painel) painel.open = false;
    $("jja-confirmar-inicio").hidden = false;
    $("jja-iniciar").hidden = false;
    $("jja-iniciar").textContent = "Iniciar";
    $("mobile-action-start").hidden = false;
    $("mobile-action-active").hidden = true;
  }

  function finalizarFluxoFimCarreira() {
    $("jja-modal-fim-carreira").hidden = true;
    $("resumo-final").hidden = true;
    $("resultados").hidden = false;
    const carreira =
      typeof obterCarreiraAtual === "function" ? obterCarreiraAtual() : {};
    carreira.nome = "";
    carreira.posicao = "Centroavante";
    carreira.posicaoDetalhe = "CA";
    carreira.posicaoInicial = "CA";
    carreira.posicaoAtual = "CA";
    carreira.historicoPosicoes = [];
    carreira.familiaridadePosicoes = { CA: 100 };
    carreira.familiaridadePosicao = 100;
    carreira.ultimaPosicaoEscolhida = "";
    carreira.nacionalidade = "";
    carreira.baseClube = "";
    carreira.clubeAlvo = "";
    if (typeof salvarCarreiraAtual === "function")
      salvarCarreiraAtual(carreira);
    estado = null;
    try {
      localStorage.removeItem(KEY);
    } catch (erro) {
      console.warn("Não foi possível limpar o progresso finalizado:", erro);
    }
    limparCamposConfiguracao();
    renderizar();
  }

  function abrirModalFimCarreira() {
    const modal = $("jja-modal-fim-carreira");
    if (modal) modal.hidden = false;
  }

  function informar(texto, erro = false) {
    const el = $("jja-status");
    if (el) {
      el.textContent = texto;
      el.hidden = false;
      el.classList.toggle("erro", erro);
    }
  }
  function limparInformacao() {
    const el = $("jja-status");
    if (el) {
      el.textContent = "";
      el.hidden = true;
      el.classList.remove("erro");
    }
  }
  function nomeFaseCompeticao(fase, totalFases) {
    const fasesPorQuantidade = {
      1: ["Final"],
      2: ["Semifinal", "Final"],
      3: ["Quartas de final", "Semifinal", "Final"],
      4: ["Oitavas de final", "Quartas de final", "Semifinal", "Final"],
      5: [
        "Fase preliminar",
        "Oitavas de final",
        "Quartas de final",
        "Semifinal",
        "Final",
      ],
    };
    return fasesPorQuantidade[totalFases]?.[fase - 1] || `Fase ${fase}`;
  }
  function venceuFaseCompeticao(partida, fases) {
    if (typeof partida.vencedorCasa === "boolean")
      return partida.casa === partida.vencedorCasa;
    if (partida.golsCasa !== partida.golsFora) {
      return partida.casa
        ? partida.golsCasa > partida.golsFora
        : partida.golsFora > partida.golsCasa;
    }
    const proximaFase = fases.find((fase) => fase.fase > partida.fase);
    if (proximaFase) return proximaFase.status !== "cancelada";
    const trofeus =
      partida.tipo === "selecao" ? estado.trofeusSelecao : estado.trofeusClube;
    return (trofeus || []).includes(partida.competicao);
  }

  /* ============================================================
     Zonas de classificação por liga.
     ============================================================ */
  function obterZonasClassificacao(liga) {
    if (liga === "Brasileirão")
      return [
        { ate: 4, tipo: "libertadores", nome: "Libertadores", cor: "#22c55e" },
        {
          ate: 5,
          tipo: "pre-libertadores",
          nome: "Pré-Libertadores",
          cor: "#60a5fa",
        },
        {
          ate: 11,
          tipo: "sul-americana",
          nome: "Copa Sul-Americana",
          cor: "#facc15",
        },
        {
          ultimos: 4,
          tipo: "rebaixamento",
          nome: "Rebaixamento",
          cor: "#ef4444",
        },
      ];
    if (
      [
        "Premier League",
        "La Liga",
        "Serie A",
        "Bundesliga",
        "Ligue 1",
      ].includes(liga)
    )
      return [
        { ate: 4, tipo: "champions", nome: "Champions League", cor: "#22c55e" },
        {
          ate: 6,
          tipo: "europa-league",
          nome: "Europa League",
          cor: "#60a5fa",
        },
        {
          ate: 7,
          tipo: "conference-league",
          nome: "Conference League",
          cor: "#a78bfa",
        },
        {
          ultimos: 3,
          tipo: "rebaixamento",
          nome: "Rebaixamento",
          cor: "#ef4444",
        },
      ];
    if (
      [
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
      ].includes(liga)
    )
      return [
        { ate: 2, tipo: "champions", nome: "Champions League", cor: "#22c55e" },
        {
          ate: 4,
          tipo: "europa-league",
          nome: "Europa League",
          cor: "#60a5fa",
        },
        {
          ate: 6,
          tipo: "conference-league",
          nome: "Conference League",
          cor: "#a78bfa",
        },
        {
          ultimos: 3,
          tipo: "rebaixamento",
          nome: "Rebaixamento",
          cor: "#ef4444",
        },
      ];
    if (
      [
        "Argentine Primera División",
        "Colombian Primera A",
        "Chilean Primera División",
        "Uruguayan Primera División",
        "Ecuadorian Serie A",
        "Paraguayan Primera División",
      ].includes(liga)
    )
      return [
        { ate: 4, tipo: "libertadores", nome: "Libertadores", cor: "#22c55e" },
        {
          ate: 8,
          tipo: "sul-americana",
          nome: "Copa Sul-Americana",
          cor: "#facc15",
        },
        {
          ultimos: 2,
          tipo: "rebaixamento",
          nome: "Rebaixamento",
          cor: "#ef4444",
        },
      ];
    if (["MLS", "Liga MX"].includes(liga))
      return [
        {
          ate: 4,
          tipo: "concacaf",
          nome: "CONCACAF Champions Cup",
          cor: "#22c55e",
        },
        { ate: 8, tipo: "playoffs", nome: "Playoffs", cor: "#60a5fa" },
      ];
    if (
      [
        "Saudi Pro League",
        "J1 League",
        "K League 1",
        "Chinese Super League",
      ].includes(liga)
    )
      return [
        { ate: 3, tipo: "afc", nome: "AFC Champions League", cor: "#22c55e" },
        {
          ate: 6,
          tipo: "afc-2",
          nome: "AFC Champions League 2",
          cor: "#60a5fa",
        },
        {
          ultimos: 3,
          tipo: "rebaixamento",
          nome: "Rebaixamento",
          cor: "#ef4444",
        },
      ];
    if (
      [
        "Egyptian Premier League",
        "South African Premier Division",
        "Moroccan Botola",
      ].includes(liga)
    )
      return [
        { ate: 2, tipo: "caf", nome: "CAF Champions League", cor: "#22c55e" },
        {
          ate: 5,
          tipo: "caf-conf",
          nome: "CAF Confederation Cup",
          cor: "#60a5fa",
        },
        {
          ultimos: 3,
          tipo: "rebaixamento",
          nome: "Rebaixamento",
          cor: "#ef4444",
        },
      ];
    if (liga === "Australian A-League")
      return [
        { ate: 2, tipo: "afc", nome: "AFC Champions League", cor: "#22c55e" },
        { ate: 6, tipo: "playoffs", nome: "Playoffs", cor: "#60a5fa" },
      ];
    return [];
  }

  function obterZonaPosicao(zonas, posicao, totalTimes) {
    for (const zona of zonas) {
      if (zona.ate !== undefined && posicao <= zona.ate) return zona;
      if (zona.ultimos !== undefined && posicao > totalTimes - zona.ultimos)
        return zona;
    }
    return null;
  }

  function renderizarLegendaZonas(zonas) {
    if (!zonas || !zonas.length) return "";
    return `<ul class="jja-legenda-zonas" aria-label="Legenda das zonas da classificação">
            ${zonas
              .map(
                (zona) => `<li class="jja-legenda-item">
                <span class="jja-legenda-cor" style="background:${zona.cor}" aria-hidden="true"></span>
                <span class="jja-legenda-texto">${escapar(zona.nome)}</span>
            </li>`,
              )
              .join("")}
        </ul>`;
  }

  function renderizarProgressoCompeticoes() {
    const partidas = estado.partidas.filter(
      (partida) =>
        partida.torneioId &&
        (partida.tipo === "grupo" ||
          partida.faseGrupo ||
          Number(partida.fase) > 0),
    );
    const competicoes = new Map();
    partidas.forEach((partida) => {
      if (!competicoes.has(partida.torneioId))
        competicoes.set(partida.torneioId, []);
      competicoes.get(partida.torneioId).push(partida);
    });
    if (!competicoes.size) {
      return '<section class="jja-competicoes"><h3>Outras competições da temporada</h3><p>Nenhuma outra competição nesta temporada.</p></section>';
    }

    const conteudo = [...competicoes.values()]
      .map((fases) => {
        // ---- Ordenação: grupo primeiro (por rodada), depois mata-mata (por fase) ----
        fases.sort((a, b) => {
          const aG = a.tipo === "grupo" || a.faseGrupo,
            bG = b.tipo === "grupo" || b.faseGrupo;
          if (aG && !bG) return -1;
          if (!aG && bG) return 1;
          if (aG && bG) return (a.rodadaGrupo || 0) - (b.rodadaGrupo || 0);
          return a.fase - b.fase;
        });

        const fasesGrupo = fases.filter(
          (p) => p.tipo === "grupo" || p.faseGrupo,
        );
        const fasesMataMata = fases.filter((p) => p.fase && !p.faseGrupo);

        // Total de fases do mata-mata (0 se ainda não houver mata-mata).
        const totalFases = fasesMataMata.length
          ? Number(fasesMataMata[0].totalFases) || fasesMataMata.length
          : 0;

        // ---- Resumo da fase de grupos ----
        let resumoGrupoHtml = "";
        let eliminadoNoGrupo = false;
        let grupoEmAndamento = false;
        const ehFaseLiga = !!fasesGrupo[0]?.faseLiga;
        if (fasesGrupo.length) {
          const concluidosGrupo = fasesGrupo.filter(
            (p) => p.status === "concluida",
          ).length;
          let pontos = 0,
            saldo = 0;
          fasesGrupo.forEach((p) => {
            if (p.status !== "concluida") return;
            const gm = p.casa ? p.golsCasa : p.golsFora;
            const ga = p.casa ? p.golsFora : p.golsCasa;
            saldo += gm - ga;
            if (gm > ga) pontos += 3;
            else if (gm === ga) pontos += 1;
          });
          const grupoCompleto = concluidosGrupo === fasesGrupo.length;
          const mataMataCancelado =
            fasesMataMata.length > 0 &&
            fasesMataMata.every((p) => p.status === "cancelada");
          eliminadoNoGrupo = grupoCompleto && mataMataCancelado;
          grupoEmAndamento = !grupoCompleto;
          const saldoTexto = `${saldo >= 0 ? "+" : ""}${saldo}`;
          resumoGrupoHtml = `<p class="jja-grupo-resumo"><strong>${ehFaseLiga ? "Fase liga" : "Fase de grupos"}:</strong> ${concluidosGrupo}/${fasesGrupo.length} jogos · ${pontos} pts · saldo ${saldoTexto}</p>`;
        }

        // ---- Mata-mata ----
        const faseEliminacao = fasesMataMata.find(
          (partida) =>
            partida.status === "concluida" &&
            !venceuFaseCompeticao(partida, fasesMataMata),
        );
        const nomeEliminador = faseEliminacao
          ? clubesDisponiveis().find(
              (clube) => clube.id === faseEliminacao.adversarioId,
            )?.nome ||
            (typeof CLUBES_REGIONAIS !== "undefined"
              ? CLUBES_REGIONAIS.find(
                  (clube) => clube.id === faseEliminacao.adversarioId,
                )?.nome
              : "") ||
            (typeof SELECOES !== "undefined"
              ? SELECOES.find(
                  (selecao) => selecao.id === faseEliminacao.adversarioId,
                )?.nome
              : "") ||
            faseEliminacao.adversarioNome
          : "";
        const campeao = fasesMataMata.some(
          (partida) =>
            partida.status === "concluida" &&
            partida.fase === totalFases &&
            venceuFaseCompeticao(partida, fasesMataMata),
        );
        const proximaFase = fasesMataMata.find(
          (partida) => partida.status === "agendada",
        );
        const bloqueada = fasesMataMata.some(
          (partida) => partida.status === "bloqueada",
        );
        const concluidasMataMata = fasesMataMata.filter(
          (p) => p.status === "concluida",
        ).length;

        // ---- Resumo da competição ----
        let resumo;
        if (grupoEmAndamento) {
          resumo = ehFaseLiga
            ? "Fase liga em andamento"
            : "Fase de grupos em andamento";
        } else if (eliminadoNoGrupo) {
          resumo = ehFaseLiga
            ? "Eliminado na fase liga"
            : "Eliminado na fase de grupos";
        } else if (campeao) {
          resumo = "Campeão";
        } else if (faseEliminacao) {
          resumo = `Eliminado na ${nomeFaseCompeticao(faseEliminacao.fase, totalFases)}${nomeEliminador ? ` por ${nomeEliminador}` : ""}`;
        } else if (proximaFase) {
          resumo = `${nomeFaseCompeticao(proximaFase.fase, totalFases)} em andamento`;
        } else if (bloqueada) {
          resumo = "Aguardando classificação";
        } else if (!fasesMataMata.length) {
          resumo = fasesGrupo.length
            ? ehFaseLiga
              ? "Fase liga"
              : "Fase de grupos"
            : "Competição concluída";
        } else {
          resumo = "Competição concluída";
        }

        // ---- Etapas do mata-mata ----
        const etapas = fasesMataMata
          .map((partida) => {
            const venceu =
              partida.status === "concluida" &&
              venceuFaseCompeticao(partida, fasesMataMata);
            const status =
              partida.status === "concluida"
                ? venceu
                  ? partida.fase === totalFases
                    ? "Campeão"
                    : "Classificado"
                  : "Eliminado"
                : partida.status === "cancelada"
                  ? faseEliminacao
                    ? `Eliminado na ${nomeFaseCompeticao(faseEliminacao.fase, totalFases)}`
                    : eliminadoNoGrupo
                      ? ehFaseLiga
                        ? "Eliminado na fase liga"
                        : "Eliminado na fase de grupos"
                      : "Não disputada"
                  : partida.status === "bloqueada"
                    ? "Aguardando classificação"
                    : partida === proximaFase
                      ? "Próxima fase"
                      : "Aguardando avanço";
            const classe =
              partida.status === "concluida"
                ? venceu
                  ? "concluida"
                  : "eliminada"
                : partida.status === "cancelada"
                  ? "eliminada"
                  : partida.status === "bloqueada"
                    ? "bloqueada"
                    : partida === proximaFase
                      ? "atual"
                      : "pendente";
            const resultado =
              partida.status === "concluida"
                ? `<strong>${escapar(`${partida.golsCasa}–${partida.golsFora}${partida.decidePenaltis ? " · pênaltis" : ""}`)}</strong>`
                : "";
            return `<li class="jja-fase jja-fase--${classe}"><span>${escapar(nomeFaseCompeticao(partida.fase, totalFases))}</span><small>${escapar(status)}</small>${resultado}</li>`;
          })
          .join("");

        const etapasHtml = etapas
          ? `<ol class="jja-fases">${etapas}</ol>`
          : fasesGrupo.length
            ? `<p class="jja-competicao__vazio">Mata-mata ainda não definido.</p>`
            : "";

        // ---- Progresso total = grupo + mata-mata ----
        const totalEtapas = fasesGrupo.length + fasesMataMata.length;
        const etapasConcluidas =
          fasesGrupo.filter((p) => p.status === "concluida").length +
          concluidasMataMata;
        const progresso =
          totalEtapas > 0
            ? Math.round((etapasConcluidas / totalEtapas) * 100)
            : 0;

        // ... (código de ordenação e contagem de pontos anterior)

        // Tabela do Grupo (ou da Fase Liga)
        let tabelaGrupoHtml = "";
        if (fasesGrupo.length > 0 && fasesGrupo[0].grupo) {
          tabelaGrupoHtml = fasesGrupo[0].faseGrupo
            ? renderizarTabelaGrupoSelecao(
                fasesGrupo[0].torneioId,
                fasesGrupo[0].grupo,
                fasesGrupo[0].competicao,
              )
            : renderizarTabelaContinental(
                fasesGrupo[0].torneioId,
                fasesGrupo[0].grupo,
              );
        }

        const aberto = grupoEmAndamento || !!proximaFase || (!campeao && !faseEliminacao && !eliminadoNoGrupo && etapasConcluidas < totalEtapas);
        const statusClasse = campeao ? "campeao" : (eliminadoNoGrupo || faseEliminacao) ? "eliminado" : (grupoEmAndamento || proximaFase) ? "ativo" : "ok";
        const detalhesInternos = `${resumoGrupoHtml}${tabelaGrupoHtml}${etapasHtml}<p class="jja-competicao__etapas">${etapasConcluidas} de ${totalEtapas} etapas concluídas</p>`;

        return `<details class="jja-competicao jja-competicao--${statusClasse}"${aberto ? " open" : ""}>
                <summary class="jja-competicao__sumario">
                    <div class="jja-competicao__topo">
                        <h4>${escapar(fases[0].competicao)}</h4>
                        <strong class="jja-competicao__fase-atual">${escapar(resumo)}</strong>
                    </div>
                    <div class="jja-competicao__progresso" role="meter" aria-label="Progresso em ${escapar(fases[0].competicao)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progresso}"><span style="width:${progresso}%"></span></div>
                    <span class="jja-competicao__toggle" aria-hidden="true"></span>
                </summary>
                <div class="jja-competicao__corpo">${detalhesInternos}</div>
            </details>`;
      })
      .join("");
    return `<section class="jja-competicoes"><h3>Outras competições da temporada</h3>${conteudo}</section>`;
  }

  function setorPosicaoElenco(posicao) {
    const codigo = String(posicao || "").trim().toUpperCase();
    if (["GOL", "G"].includes(codigo)) return "gol";
    if (["ZCE", "ZCD", "ZAG", "ZC", "LE", "LD", "DF"].includes(codigo)) return "def";
    if (["PE", "PD", "CA", "SA", "ATA"].includes(codigo)) return "ata";
    return "mei";
  }

  function atribuirNumerosCamisa(jogadores, reservados = [], titularesExplicito = null) {
    const reservadosValidos = (Array.isArray(reservados) ? reservados : [])
      .map((n) => Number(n))
      .filter((n) => Number.isInteger(n) && n >= 1 && n <= 99);
    const idUsuario = String(estado?.carreiraId);
    const idUsuarioSelecao = `usuario:${idUsuario}`;
    jogadores.forEach((j) => {
      const ehReal = String(j.id).startsWith("real:") || j.real === true;
      if (
        (String(j.id) === idUsuario || String(j.id) === idUsuarioSelecao) &&
        reservadosValidos.length
      ) {
        j.camisa = [reservadosValidos[0]];
        delete j.camisaAutomatica;
        return;
      }
      if (!ehReal || j.camisaAutomatica) delete j.camisa;
    });
    const reais = jogadores.filter(
      (j) => String(j.id).startsWith("real:") || j.real === true,
    );
    const preferencia = [
      ...reais,
      ...jogadores.filter((j) => !reais.includes(j)),
    ];
    const vistos = new Map();
    preferencia.forEach((j) => {
      if (!j.camisa) return;
      const n = Number(Array.isArray(j.camisa) ? j.camisa[0] : j.camisa);
      if (!Number.isInteger(n) || n < 1 || n > 99) {
        delete j.camisa;
      } else if (vistos.has(n)) {
        delete j.camisa;
      } else {
        vistos.set(n, j);
      }
    });
    const numerosOcupados = new Set([...reservadosValidos, ...vistos.keys()]);
    const faixaPorPosicao = (jogador) => {
      const pos = String(jogador.posicao || "").toUpperCase().trim();
      if (["GOL", "G", "GOLEIRO"].includes(pos)) return [1];
      if (["ZCE", "ZCD", "ZAG", "ZC", "LE", "LD", "DEF", "DEFENSOR"].includes(pos)) return [2, 3, 4, 13, 14];
      if (["ME", "MC", "MD", "MEI", "MEIA", "VOL", "MO"].includes(pos)) return [5, 6, 7, 8, 18, 20];
      if (["PE", "PD", "CA", "SA", "ATA", "ATACANTE"].includes(pos)) return [9, 10, 11, 17, 19];
      return [];
    };
    const livresEm = (inicio, fim) => {
      const livres = [];
      for (let n = inicio; n <= fim; n++) {
        if (!numerosOcupados.has(n)) livres.push(n);
      }
      return livres;
    };
    const atribuir = (jogador, candidatos) => {
      const numero = candidatos.find((n) => !numerosOcupados.has(n));
      if (numero === undefined) return false;
      numerosOcupados.add(numero);
      jogador.camisa = [numero];
      jogador.camisaAutomatica = true;
      return true;
    };

    const titularesBase = Array.isArray(titularesExplicito)
      ? titularesExplicito
      : jogadores.filter((j) => j.statusElenco === "titular");
    const idsTitulares = new Set(
      (titularesBase.length ? titularesBase : jogadores.slice(0, 11)).map(
        (j) => String(typeof j === "object" ? j.id : j),
      ),
    );

    jogadores
      .filter((j) => !j.camisa && idsTitulares.has(String(j.id)))
      .forEach((jogador) => {
        const faixa = faixaPorPosicao(jogador).filter((n) => n <= 11);
        if (!atribuir(jogador, faixa)) atribuir(jogador, livresEm(1, 11));
      });

    jogadores
      .filter((j) => !j.camisa && !idsTitulares.has(String(j.id)))
      .forEach((jogador) => {
        const faixa = faixaPorPosicao(jogador).filter((n) => n >= 12);
        if (!atribuir(jogador, faixa)) atribuir(jogador, livresEm(12, 99));
      });

    jogadores.forEach((jogador) => {
      if (jogador.camisa) return;
      const faixa = faixaPorPosicao(jogador);
      if (!atribuir(jogador, faixa.length ? faixa : livresEm(1, 99))) {
        atribuir(jogador, livresEm(1, 99));
      }
    });
  }

  function obterOcupantesCamisaDoClube(clubeId) {
    const mapa = new Map();
    if (!clubeId) return mapa;
    if (
      estado &&
      typeof titularidadeProfissionalAtiva === "function" &&
      titularidadeProfissionalAtiva(clubeId)
    ) {
      prepararElencosLiga([clubeId]);
    }
    const elenco = estado?.elencosLiga?.[clubeId] || [];
    elenco.forEach((j) => {
      if (String(j.id) === String(estado?.carreiraId)) return;
      if (!j.camisa) return;
      const n = Number(Array.isArray(j.camisa) ? j.camisa[0] : j.camisa);
      if (Number.isInteger(n) && n >= 1 && n <= 99 && !mapa.has(n)) {
        mapa.set(n, {
          nome: j.nome || "companheiro",
          posicao: j.posicao || "CA",
          real: String(j.id).startsWith("real:") || j.real === true,
          pesoRanking: Number(j.pesoRanking) || 1,
        });
      }
    });
    return mapa;
  }

  window.FootMainCamisa = {
    obterOcupantes: obterOcupantesCamisaDoClube,
    obterLivre(clubeId, posicao) {
      const ocupados = [...obterOcupantesCamisaDoClube(clubeId).keys()];
      return typeof obterNumeroCamisaPadrao === "function"
        ? obterNumeroCamisaPadrao(posicao, ocupados)
        : 10;
    },
    cederNumero(clubeId, numero, novoNumero) {
      const elenco = estado?.elencosLiga?.[clubeId] || [];
      const dono = elenco.find((j) => {
        if (String(j.id) === String(estado?.carreiraId)) return false;
        const n = Array.isArray(j.camisa) ? j.camisa[0] : j.camisa;
        return Number(n) === Number(numero);
      });
      if (!dono) return null;
      delete dono.camisa;
      if (
        Number.isInteger(Number(novoNumero)) &&
        Number(novoNumero) >= 1 &&
        Number(novoNumero) <= 99 &&
        !obterOcupantesCamisaDoClube(clubeId).has(Number(novoNumero))
      ) {
        dono.camisa = [Number(novoNumero)];
      }
      return { nome: dono.nome || "companheiro", id: dono.id };
    },
  };

  function renderCardsElenco(jogadores, opcoes) {
    if (!jogadores.length)
      return '<p class="jja-elenco-vazio">Sem jogadores neste grupo.</p>';
    const cards = jogadores
      .map((jogador) => {
        const posicao = opcoes.obterPosicao(jogador) || "-";
        const real =
          String(jogador.id).startsWith("real:") || jogador.real === true;
        const usuario = opcoes.ehUsuario(jogador);
        const estatisticas = opcoes.obterEstatisticas(jogador);
        const statsHtml = estatisticas
          .map(
            (item) =>
              `<span class="jja-elenco-stat"><small>${escapar(item.label)}</small><strong>${item.valor}</strong></span>`,
          )
          .join("");
        const numeroCamisa = jogador.camisa ? (Array.isArray(jogador.camisa) ? jogador.camisa[0] : jogador.camisa) : (jogador.camisaAtribuido || obterNumeroCamisaPadrao(jogador.posicao));
        return `<article class="jja-elenco-card${usuario ? " meu-elenco" : ""}">
          <div class="jja-elenco-card-topo">
            <span class="jja-elenco-pos jja-elenco-pos--${setorPosicaoElenco(posicao)}">${escapar(posicao)}</span>
            <span class="jja-elenco-card-marcadores">${usuario ? '<span class="jja-elenco-voce">Você</span>' : ""}${numeroCamisa ? `<span class="jja-elenco-camisa" title="Número da camisa">${numeroCamisa}</span>` : ""}</span>
          </div>
          <div class="jja-elenco-card-nome" title="${escapar(jogador.nome)}">${escapar(jogador.nome)}${real ? '<span class="jja-elenco-real-pequeno" title="Jogador real">★</span>' : ""}</div>
          <div class="jja-elenco-card-stats">${statsHtml}</div>
        </article>`;
      })
      .join("");
    return `<div class="jja-elenco-cards">${cards}</div>`;
  }

  function renderGrupoElenco(titulo, jogadores, opcoes, recolhivel = false) {
    const cabecalho = `<h3>${titulo} <span class="jja-elenco-contador">${jogadores.length}</span></h3>`;
    const conteudo = renderCardsElenco(jogadores, opcoes);
    if (recolhivel) {
      const abrirNoPc = window.matchMedia("(min-width: 901px)").matches ? " open" : "";
      return `<details class="jja-elenco-grupo jja-elenco-grupo--recolhivel"${abrirNoPc}><summary>${cabecalho}<span class="jja-elenco-setinha" aria-hidden="true">▾</span></summary>${conteudo}</details>`;
    }
    return `<section class="jja-elenco-grupo">${cabecalho}${conteudo}</section>`;
  }

  function renderizarElencoClube() {
    const secao = $("jja-elenco-clube");
    const painel = $("jja-elenco-painel");
    const resumo = $("jja-elenco-resumo");
    if (!secao || !painel || !resumo) return;
    const clube = clubesDisponiveis().find(
      (item) => item.id === estado?.clubeId,
    );
    const abaElencos = document.getElementById('jja-painel-elencos');
    if (!estado || !clube) { secao.hidden = true; return; }
    if (abaElencos && abaElencos.hidden) return;

    prepararElencosLiga();
    const elenco = [...(estado.elencosLiga?.[estado.clubeId] || [])];
    // O painel do elenco só precisa das estatísticas da liga atual.
    // Usar "global" aqui disparava a simulação de todas as outras ligas
    // ao abrir o elenco, mesmo sem o usuário ter disputado uma partida.
    const rankings = obterRankingsCompeticao("clube");
    const estatisticas = new Map();
    [...rankings.artilharia, ...rankings.assistencias].forEach((jogador) => {
      if (jogador.clubeId !== estado.clubeId) return;
      const atual = estatisticas.get(jogador.id) || { gols: 0, assistencias: 0 };
      atual.gols = Math.max(atual.gols, Number(jogador.gols) || 0);
      atual.assistencias = Math.max(
        atual.assistencias,
        Number(jogador.assistencias) || 0,
      );
      estatisticas.set(jogador.id, atual);
    });
    const partidasClube = new Map();
    [
      ...(estado.rodadas || []).flat(),
      ...(estado.partidas || []),
    ].forEach((partida) => {
      if (partida.status !== "concluida" && partida.status !== "concluido")
        return;
      const casaId = partida.casaId || partida.clubeCasaId;
      const foraId = partida.foraId || partida.clubeForaId;
      if (
        String(casaId) !== String(estado.clubeId) &&
        String(foraId) !== String(estado.clubeId)
      ) return;
      const chave = `${partida.torneioId || partida.competicao || estado.liga}:${casaId}:${foraId}`;
      const existente = partidasClube.get(chave);
      if (
        !existente ||
        (partida.eventosIndividuais || []).length >
          (existente.eventosIndividuais || []).length
      ) partidasClube.set(chave, partida);
    });
    const estatisticasEventos = new Map();
    const registrarEventoClube = (id, nome, posicao, metrica) => {
      if (!id) return;
      const chave = String(id);
      if (!elenco.some((jogador) => String(jogador.id) === chave)) {
        elenco.push({
          id,
          nome: nome || "Jogador",
          posicao: String(posicao || "CA").toUpperCase(),
          clubeId: estado.clubeId,
          statusElenco: "reserva",
          pesoRanking: 1,
        });
      }
      const atual = estatisticasEventos.get(chave) || {
        gols: 0,
        assistencias: 0,
      };
      atual[metrica]++;
      estatisticasEventos.set(chave, atual);
    };
    partidasClube.forEach((partida) => {
      const casaId = partida.casaId || partida.clubeCasaId;
      const foraId = partida.foraId || partida.clubeForaId;
      (partida.eventosIndividuais || []).forEach((evento) => {
        const clubeEventoId =
          evento.clubeId ||
          (evento.lado === "casa" ? casaId : evento.lado === "fora" ? foraId : "");
        if (String(clubeEventoId) !== String(estado.clubeId)) return;
        registrarEventoClube(
          evento.autorId,
          evento.autorNome,
          evento.autorPosicao,
          "gols",
        );
        registrarEventoClube(
          evento.assistenteId,
          evento.assistenteNome,
          evento.assistentePosicao,
          "assistencias",
        );
      });
    });

    let golsDoTime = 0;
    partidasClube.forEach((partida) => {
      const casaId = partida.casaId || partida.clubeCasaId;
      const foraId = partida.foraId || partida.clubeForaId;
      if (String(casaId) === String(estado.clubeId))
        golsDoTime += Number(partida.golsCasa) || 0;
      if (String(foraId) === String(estado.clubeId))
        golsDoTime += Number(partida.golsFora) || 0;
    });

    let somaGolsExibidos = 0;
    const jogosPorId = new Map();
    partidasClube.forEach((partida) => {
      const idsDaPartida = new Set();
      (Array.isArray(partida.jogadoresParticipantes)
        ? partida.jogadoresParticipantes
        : []
      ).forEach((jogador) => {
        if (!jogador?.id) return;
        if (String(jogador.clubeId) !== String(estado.clubeId)) return;
        const chave = String(jogador.id);
        if (idsDaPartida.has(chave)) return;
        idsDaPartida.add(chave);
        jogosPorId.set(chave, (jogosPorId.get(chave) || 0) + 1);
      });
    });
    const calendarioNpcClube = obterEstatisticasCalendarioNpc("clube");
    const jogosRapidosPorId = new Map();
    const profissional = titularidadeProfissionalAtiva(estado.clubeId);
    const resultadoTatico = profissional
      ? obterEscalacaoTatica(elenco, estado.clubeId)
      : null;
    const posicoesTaticas = new Map(
      (resultadoTatico?.escalacao || [])
        .filter((vaga) => vaga.jogador)
        .map((vaga) => [String(vaga.jogador.id), vaga.posicaoTatica]),
    );
    const idsTitulares = new Set(posicoesTaticas.keys());
    const titulares = profissional
      ? (resultadoTatico?.escalacao || [])
          .filter((vaga) => vaga.jogador)
          .map((vaga) => vaga.jogador)
      : elenco.filter((jogador) => jogador.statusElenco === "titular");
    const reservas = profissional
      ? elenco.filter((jogador) => !idsTitulares.has(String(jogador.id)))
      : elenco.filter((jogador) => jogador.statusElenco !== "titular");

    const totalGolsEventos = [...estatisticasEventos.values()].reduce(
      (total, jogador) => total + jogador.gols,
      0,
    );
    const usarEventosComoFonte =
      !modoRapidoAtivo() && totalGolsEventos === golsDoTime;
    if (modoRapidoAtivo()) {
      estatisticas.clear();
      const golsUsuario = Math.max(
        0,
        Math.min(
          golsDoTime,
          Number(
            estado.estatisticas?.golsClube ?? estado.estatisticas?.gols,
          ) || 0,
        ),
      );
      const assistenciasUsuario = Math.max(
        0,
        Number(
          estado.estatisticas?.assistenciasClube ??
            estado.estatisticas?.assistencias,
        ) || 0,
      );
      const jogadoresPorIdElenco = new Map(
        elenco.map((jogador) => [String(jogador.id), jogador]),
      );
      const jogadoresRapidos = distribuirRankingNpcRapido(clube, {
        gols: Math.max(0, golsDoTime - golsUsuario),
        jogos: contarJogosConcluidosTemporada(),
        jogosLiga: contarJogosConcluidosTemporada(),
        jogosReferencia: obterJogosReferenciaClube(estado.clubeId),
        vitorias: 0,
        jogosSemSofrer: 0,
        desarmes: 0,
        defesas: 0,
      });
      jogadoresRapidos.forEach((jogador) => {
        if (jogador?.id != null)
          jogosRapidosPorId.set(String(jogador.id), Number(jogador.jogos) || 0);
        const jogadorExibido =
          jogadoresPorIdElenco.get(String(jogador.id)) ||
          elenco.find(
            (item) =>
              String(item.posicao || "").toUpperCase() ===
              String(jogador.posicao || "").toUpperCase(),
          ) ||
          elenco[0];
        if (!jogadorExibido) return;
        const atual = estatisticas.get(jogadorExibido.id) || {
          gols: 0,
          assistencias: 0,
        };
        atual.gols += Number(jogador.gols) || 0;
        atual.assistencias += Number(jogador.assistencias) || 0;
        estatisticas.set(jogadorExibido.id, atual);
      });
      const atualUsuario = estatisticas.get(estado.carreiraId) || {
        gols: 0,
        assistencias: 0,
      };
      // O usuário exibe exatamente os gols da temporada: o rateio NPC já
      // cobre golsDoTime - golsUsuario, então um "max" aqui inflava a soma.
      atualUsuario.gols = golsUsuario;
      atualUsuario.assistencias = assistenciasUsuario;
      estatisticas.set(estado.carreiraId, atualUsuario);
    }
    const camisaUsuario = obterCamisaUsuario();
    atribuirNumerosCamisa(elenco, camisaUsuario ? [camisaUsuario] : [], titulares);
    const ordenarElenco = (jogadores) =>
      jogadores
        .slice()
        .sort(
          (a, b) =>
            POSICOES_ELENCO_LIGA.indexOf(
              posicoesTaticas?.get(String(a.id)) || a.posicao,
            ) -
              POSICOES_ELENCO_LIGA.indexOf(
                posicoesTaticas?.get(String(b.id)) || b.posicao,
              ) ||
            a.nome.localeCompare(b.nome, "pt-BR"),
        );
    const opcoesClube = {
      obterPosicao: (jogador) =>
        posicoesTaticas?.get(String(jogador.id)) || jogador.posicao,
      ehUsuario: (jogador) => jogador.id === estado.carreiraId,
      obterEstatisticas: (jogador) => {
        const dadosRanking = estatisticas.get(jogador.id) || {
          gols: 0,
          assistencias: 0,
        };
        const dadosEventos = estatisticasEventos.get(String(jogador.id)) || {
          gols: 0,
          assistencias: 0,
        };
        const dados = usarEventosComoFonte
          ? dadosEventos
          : {
              gols: Math.max(dadosRanking.gols, dadosEventos.gols),
              assistencias: Math.max(
                dadosRanking.assistencias,
                dadosEventos.assistencias,
              ),
            };
        somaGolsExibidos += Number(dados.gols) || 0;
        const chave = String(jogador.id);
        const jogos =
          jogosPorId.get(chave) ??
          jogosRapidosPorId.get(chave) ??
          calendarioNpcClube.get(chave)?.jogos ??
          0;
        return [
          { label: "Jogos", valor: jogos },
          { label: "Gols", valor: dados.gols },
          { label: "Ass.", valor: dados.assistencias },
        ];
      },
    };
    painel.innerHTML =
      renderGrupoElenco("Titulares", ordenarElenco(titulares), opcoesClube) +
      renderGrupoElenco("Reservas", ordenarElenco(reservas), opcoesClube, true);
    // A mensagem usa a soma dos números exibidos nos cards, não uma lista
    // parcial do ranking (que podia acusar divergência falsa).
    const consistencia =
      somaGolsExibidos === golsDoTime
        ? "Dados consistentes com os gols do clube."
        : somaGolsExibidos > golsDoTime
          ? `Atenção: elenco soma ${somaGolsExibidos} gols; o clube marcou ${golsDoTime}.`
          : `Estatísticas do elenco cobrem ${somaGolsExibidos} dos ${golsDoTime} gols do clube.`;

    const formacao = profissional
      ? resultadoTatico.formacao.nome
      : "4-3-3";
    resumo.textContent = `${clube.nome} · Temporada ${estado.ano} · Formação ${formacao} · ${titulares.length} titulares · ${reservas.length} reservas · ${consistencia}`;
  }

  function renderizarElencoSelecao() {
    const secao = $("jja-elenco-selecao");
    const painel = $("jja-elenco-selecao-painel");
    const resumo = $("jja-elenco-selecao-resumo");
    if (!secao || !painel || !resumo) return;
    const selecao = (typeof SELECOES !== "undefined" ? SELECOES : []).find(
      (item) => item.id === estado?.nacionalidade,
    );
    const clubeAtual = estado
      ? clubesDisponiveis().find((clube) => clube.id === estado.clubeId)
      : null;
    const jogadorNaBase = !!estado && (
      clubeAtual?.tipo === "base" ||
      (typeof ehClubeBase === "function" && ehClubeBase(estado.clubeId))
    );
    const abaElencos = document.getElementById('jja-painel-elencos');
    if (!estado || !selecao || jogadorNaBase) { secao.hidden = true; return; }
    if (abaElencos && abaElencos.hidden) return;

    const { elenco, jogadorUsuario } = obterElencoSelecao(selecao);
    const botaoPedirCamisa = secao.querySelector("[data-pedir-camisa='selecao']");
    if (botaoPedirCamisa) {
      botaoPedirCamisa.disabled = !jogadorUsuario;
      botaoPedirCamisa.title = jogadorUsuario
        ? "Pedir outro número de camisa na seleção"
        : "Você precisa ser convocado para pedir camisa na seleção";
    }
    const quantidadeReais = elenco.filter((jogador) => jogador.real).length;
    const quantidadeGerados = elenco.filter(
      (jogador) => !jogador.real && !jogador.usuario,
    ).length;
    const opcoesSelecao = {
      obterPosicao: (jogador) => jogador.posicao,
      ehUsuario: (jogador) => !!jogador.usuario,
      obterEstatisticas: (jogador) => [
        { label: "Jogos", valor: jogador.jogos },
        { label: "Gols", valor: jogador.gols },
        { label: "Ass.", valor: jogador.assistencias },
      ],
    };
    const titulares = elenco.slice(0, 11);
    const reservas = elenco.slice(11);
    resumo.textContent = `${selecao.nome} · Temporada ${estado.ano} · ${elenco.length} convocados (${quantidadeReais} reais, ${quantidadeGerados} gerados para completar os titulares${jogadorUsuario ? ", incluindo você" : ""}) · estatísticas simuladas por jogador e ano.`;
    painel.innerHTML =
      renderGrupoElenco("Titulares", titulares, opcoesSelecao) +
      renderGrupoElenco("Reservas", reservas, opcoesSelecao, true);
  }

  function obterElencoSelecao(selecao) {
    const estatisticasUsuario = estado.estatisticas || {};
    const usuarioConvocado =
      estado.nacionalidade === selecao.id &&
      (estatisticasUsuario.convocado || Number(estatisticasUsuario.jogosSelecao) > 0);
    const jogadorUsuario = usuarioConvocado
      ? {
          id: `usuario:${estado.carreiraId || "carreira"}`,
          nome: estado.nome,
          posicao: String(
            estado.posicaoSelecao ||
            estado.posicao ||
            "CA",
          ).toUpperCase(),
          jogos: Number(estatisticasUsuario.jogosSelecao) || 0,
          gols: Number(estatisticasUsuario.golsSelecao) || 0,
          assistencias: Number(estatisticasUsuario.assistenciasSelecao) || 0,
          pesoRanking: Math.max(1, (Number(estado.overall) || 50) / 10),
          camisa: obterCamisaUsuario() ? [obterCamisaUsuario()] : undefined,
          real: false,
          usuario: true,
        }
      : null;
    const elenco = obterJogadoresReaisDaSelecao(
      selecao.id,
      estado.ano,
      jogadorUsuario,
    );
    const camisaUsuario = obterCamisaUsuario();
    const usuarioNaSelecao = elenco.some((jogador) => !!jogador.usuario);
    atribuirNumerosCamisa(
      elenco,
      camisaUsuario && usuarioNaSelecao ? [camisaUsuario] : [],
      elenco.slice(0, 11),
    );
    return { elenco, jogadorUsuario };
  }

  function obterOcupantesCamisaDaSelecao() {
    const mapa = new Map();
    const selecao = (typeof SELECOES !== "undefined" ? SELECOES : []).find(
      (item) => item.id === estado?.nacionalidade,
    );
    if (!selecao) return mapa;
    const { elenco } = obterElencoSelecao(selecao);
    elenco.forEach((jogador) => {
      if (jogador.usuario || String(jogador.id) === String(estado?.carreiraId))
        return;
      const n = Number(
        Array.isArray(jogador.camisa) ? jogador.camisa[0] : jogador.camisa,
      );
      if (Number.isInteger(n) && n >= 1 && n <= 99 && !mapa.has(n)) {
        mapa.set(n, {
          nome: jogador.nome,
          posicao: jogador.posicao,
          real: !!jogador.real,
          pesoRanking: Number(jogador.pesoRanking) || 1,
        });
      }
    });
    return mapa;
  }

  function obterDadosPedidoCamisa(tipo) {
    const carreira =
      typeof obterCarreiraAtual === "function" ? obterCarreiraAtual() : null;
    const temporadas =
      carreira && typeof obterTemporadasDaCarreira === "function"
        ? obterTemporadasDaCarreira(carreira)
        : [];
    const valor =
      Number(temporadas.at(-1)?.valorMercado) ||
      Number(carreira?.valorMercado) ||
      Number(carreira?.salarioAtual) ||
      0;
    const fama =
      Number(carreira?.reputacaoGeral) || Number(estado?.reputacaoGeral) || 0;
    const confiancaBruta = Number(carreira?.confiancaClube);
    const confianca = Number.isFinite(confiancaBruta) ? confiancaBruta : 5;
    const posicaoUsuario = String(
      estado?.posicao || carreira?.posicao || "CA",
    ).toUpperCase();
    if (tipo === "selecao") {
      const selecao = (typeof SELECOES !== "undefined" ? SELECOES : []).find(
        (item) => item.id === estado?.nacionalidade,
      );
      const ocupantes = obterOcupantesCamisaDaSelecao();
      return {
        nome: selecao?.nome ? `A seleção ${selecao.nome}` : "A seleção",
        ocupantes,
        obterLivre: (posicao) =>
          obterNumeroCamisaPadrao(posicao, [...ocupantes.keys()]),
        fama,
        confianca,
        valor,
        posicaoUsuario,
      };
    }
    const clube = obterClube(estado?.clubeId);
    const ocupantes = obterOcupantesCamisaDoClube(estado.clubeId);
    return {
      nome: clube?.nome || "O clube",
      ocupantes,
      obterLivre: (posicao) =>
        typeof window.FootMainCamisa?.obterLivre === "function"
          ? window.FootMainCamisa.obterLivre(estado.clubeId, posicao)
          : obterNumeroCamisaPadrao(posicao, [...ocupantes.keys()]),
      fama,
      confianca,
      valor,
      posicaoUsuario,
    };
  }

  async function abrirModalPedirCamisa(tipo) {
    if (typeof aguardarCarregamentosFootMain === "function")
      await aguardarCarregamentosFootMain();
    const overlay = $("modal-confirmacao");
    const caixa = overlay?.querySelector(".modal-caixa");
    const tituloEl = $("modal-titulo");
    const mensagemEl = $("modal-mensagem");
    const cancelar = $("modal-cancelar");
    const confirmar = $("modal-confirmar");
    const acoes = caixa?.querySelector(".modal-acoes");
    if (
      !overlay || !caixa || !tituloEl || !mensagemEl || !cancelar ||
      !confirmar || !acoes
    ) return null;

    const dados = obterDadosPedidoCamisa(tipo);
    const atual = obterCamisaUsuario();
    const livres = [];
    for (let n = 1; n <= 99; n++) if (!dados.ocupantes.has(n)) livres.push(n);
    tituloEl.textContent = "Pedir camisa";
    mensagemEl.innerHTML =
      `<p>Escolha o número que deseja pedir em <strong>${escapar(dados.nome)}</strong>.${atual ? ` Você usa a <span class="modal-numero-camisa">${atual}</span> atualmente.` : ""} Se o número já for de outro jogador, o pedido segue os mesmos critérios de aceitação do contrato.</p>`;

    const formulario = document.createElement("div");
    formulario.className = "jja-pedir-camisa";
    formulario.innerHTML = `
      <label class="contrato-negociacao__campo" for="jja-pedir-camisa-numero">
        <span>Número desejado (1 a 99)</span>
        <input id="jja-pedir-camisa-numero" type="number" min="1" max="99" step="1" value="${atual || livres[0] || 10}">
      </label>
      <p class="jja-pedir-camisa-dica">Livres: ${livres.slice(0, 14).join(", ")}${livres.length > 14 ? "…" : ""}</p>`;
    caixa.insertBefore(formulario, acoes);

    return new Promise((resolve) => {
      const fechar = (resultado) => {
        formulario.remove();
        overlay.hidden = true;
        document.removeEventListener("keydown", aoTeclar);
        cancelar.removeEventListener("click", aoCancelar);
        confirmar.removeEventListener("click", aoConfirmar);
        overlay.removeEventListener("click", aoClicarFora);
        resolve(resultado);
      };
      const aoCancelar = () => fechar(null);
      const aoConfirmar = () => {
        const valor = Number(formulario.querySelector("#jja-pedir-camisa-numero")?.value);
        if (!Number.isInteger(valor) || valor < 1 || valor > 99) return;
        fechar(valor);
      };
      const aoClicarFora = (evento) => {
        if (evento.target === overlay) fechar(null);
      };
      const aoTeclar = (evento) => {
        if (evento.key === "Escape") fechar(null);
        else if (evento.key === "Enter") aoConfirmar();
      };
      cancelar.addEventListener("click", aoCancelar);
      confirmar.addEventListener("click", aoConfirmar);
      overlay.addEventListener("click", aoClicarFora);
      document.addEventListener("keydown", aoTeclar);
      overlay.hidden = false;
      formulario.querySelector("#jja-pedir-camisa-numero")?.focus();
    });
  }

  function definirCamisaUsuario(numero) {
    estado.camisa = numero;
    const elenco = estado.elencosLiga?.[estado.clubeId] || [];
    const usuario = elenco.find(
      (jogador) => String(jogador.id) === String(estado.carreiraId),
    );
    if (usuario) usuario.camisa = [numero];
    salvar();
    try {
      const carreira =
        typeof obterCarreiraAtual === "function" ? obterCarreiraAtual() : null;
      if (carreira) {
        carreira.camisa = numero;
        if (typeof salvarCarreiraAtual === "function")
          salvarCarreiraAtual(carreira);
      }
    } catch {}
  }

  async function pedirCamisaElenco(tipo) {
    if (!estado?.carreiraId) return;
    if (tipo === "selecao") {
      const selecao = (typeof SELECOES !== "undefined" ? SELECOES : []).find(
        (item) => item.id === estado?.nacionalidade,
      );
      if (!selecao || !obterElencoSelecao(selecao).jogadorUsuario) return;
    }
    const numeroPedido = await abrirModalPedirCamisa(tipo);
    if (numeroPedido == null) return;
    const resultado = await window.FootMainAvaliarPedidoCamisa?.(
      numeroPedido,
      obterDadosPedidoCamisa(tipo),
    );
    if (!resultado) return;
    if (resultado.aceito && tipo === "clube" && resultado.novoNumeroDono) {
      window.FootMainCamisa?.cederNumero(
        estado.clubeId,
        numeroPedido,
        resultado.novoNumeroDono,
      );
    }
    definirCamisaUsuario(resultado.camisa);
    renderizarElencos();
  }

  function renderizarElencos() {
    const elencos = $("jja-elencos");
    const botaoClube = elencos?.querySelector("[data-elenco-tipo='clube']");
    const botaoSelecao = elencos?.querySelector("[data-elenco-tipo='selecao']");
    const secaoClube = $("jja-elenco-clube");
    const secaoSelecao = $("jja-elenco-selecao");
    if (!elencos || !botaoClube || !botaoSelecao || !secaoClube || !secaoSelecao)
      return;

    // Disponibilidade baseada em estado (não no hidden atual do DOM)
    const clubeObj = clubesDisponiveis().find((item) => item.id === estado?.clubeId);
    const selecaoObj = (typeof SELECOES !== "undefined" ? SELECOES : []).find(
      (item) => item.id === estado?.nacionalidade,
    );
    const jogadorNaBase = !!estado && (
      clubeObj?.tipo === "base" ||
      (typeof ehClubeBase === "function" && ehClubeBase(estado?.clubeId))
    );
    const clubeDisponivel = !!estado && !!clubeObj;
    const selecaoDisponivel = !!estado && !!selecaoObj && !jogadorNaBase;

    botaoClube.hidden = !clubeDisponivel;
    botaoSelecao.hidden = !selecaoDisponivel;
    elencos.hidden = !clubeDisponivel && !selecaoDisponivel;
    if (elencos.hidden) return;

    let ativo = botaoSelecao.classList.contains("is-active") ? "selecao" : "clube";
    if (ativo === "clube" && !clubeDisponivel) ativo = "selecao";
    if (ativo === "selecao" && !selecaoDisponivel) ativo = "clube";

    [botaoClube, botaoSelecao].forEach((botao) => {
      const selecionado = botao.dataset.elencoTipo === ativo;
      botao.classList.toggle("is-active", selecionado);
      botao.setAttribute("aria-pressed", String(selecionado));
    });

    const mostrarClube = ativo === "clube";
    const mostrarSelecao = ativo === "selecao";

    secaoClube.hidden = !mostrarClube;
    secaoSelecao.hidden = !mostrarSelecao;
    const painelClube = $("jja-elenco-painel");
    const painelSelecao = $("jja-elenco-selecao-painel");
    if (painelClube) painelClube.hidden = !mostrarClube;
    if (painelSelecao) painelSelecao.hidden = !mostrarSelecao;

    if (mostrarClube) renderizarElencoClube();
    if (mostrarSelecao) renderizarElencoSelecao();
  }

  function renderizarRankingLiga() {
    const secao = $("jja-ranking-liga");
    if (!secao) return;
    const clube = clubesDisponiveis().find(
      (item) => item.id === estado?.clubeId,
    );
    secao.hidden = !estado || !clube;
    const painel = document.getElementById('jja-painel-elencos');
    if (secao.hidden) return;
    if (painel && painel.hidden) return;

    const seletor = $("jja-ranking-competicao");
    const competicaoAtual = seletor?.value || "global";
    if (seletor) {
      const competicoes = [
        ...new Set(
          [
            estado.liga,
            ...(estado.partidas || []).map((partida) => partida.competicao),
          ].filter(Boolean),
          ),
        ];
      const valorAnterior =
        competicoes.includes(competicaoAtual) || competicaoAtual === "global"
          ? competicaoAtual
          : "global";
      seletor.innerHTML = [
        '<option value="global">Geral</option>',
        ...competicoes.map(
          (nome) =>
            `<option value="${escapar(nome)}">${escapar(nome)}</option>`,
        ),
      ].join("");
      seletor.value = valorAnterior;
    }
    const competicao = seletor?.value || "global";
    const cacheRankingGlobalValido =
      estado.rankingGlobalOutrasLigas?.versao === 22 &&
      estado.rankingGlobalOutrasLigas?.ano === estado.ano &&
      !!estado.rankingGlobalOutrasLigas?.modoRapido === modoRapidoAtivo() &&
      estado.rankingGlobalOutrasLigas?.rodadasUsuario ===
        contarRodadasConcluidasTemporada() &&
      Array.isArray(estado.rankingGlobalOutrasLigas?.jogadores);
    if (
      competicao === "global" &&
      contarJogosConcluidosTemporada() > 0 &&
      !cacheRankingGlobalValido
    ) {
      const painel = $("jja-ranking-painel");
      if (painel) {
        painel.innerHTML =
          '<p class="jja-ranking-vazio" role="status">Preparando o ranking mundial...</p>';
      }
      if (!rankingOutrasLigasPendente) {
        const estadoPreparacao = estado;
        const anoPreparacao = estado.ano;
        rankingOutrasLigasPendente = prepararRankingOutrasLigasCooperativo({
          atualizarProgresso: false,
        })
          .then(() => {
            if (
              estado === estadoPreparacao &&
              estado?.ano === anoPreparacao &&
              !document.getElementById('jja-painel-elencos')?.hidden &&
              ($("jja-ranking-competicao")?.value || "global") === "global"
            ) renderizarRankingLiga();
          })
          .catch((erro) => {
            console.error(
              "[FootMain] Não foi possível preparar o ranking mundial.",
              erro,
            );
            if (estado === estadoPreparacao && $("jja-ranking-painel")) {
              $("jja-ranking-painel").innerHTML =
                '<p class="jja-ranking-vazio" role="alert">Não foi possível carregar o ranking mundial. Tente abrir novamente.</p>';
            }
          })
          .finally(() => {
            rankingOutrasLigasPendente = null;
          });
      }
      return;
    }
    const rankings = obterRankingsCompeticao(competicao);
    const metricaSelecionada =
      secao.querySelector("[data-ranking-metrica].is-active")?.dataset
        .rankingMetrica || "artilharia";
    const metrica =
      metricaSelecionada === "assistencias" ? "assistencias" : "gols";
    const rotulo = metrica === "gols" ? "Nº" : "Nº";
    const renderTabela = (lista) =>
      lista.length
        ? `<div class="jja-ranking-wrap"><table class="jja-ranking-tabela"><thead><tr><th>#</th><th>Jogador</th><th>Clube</th><th>${rotulo}</th></tr></thead><tbody>${lista
            .map((jogador) => {
              const sigla = jogador.clube
                .split(/\s+/)
                .map((parte) => parte[0] || "")
                .slice(0, 3)
                .join("")
                .toUpperCase();
              const clubeRanking = CLUBES.find(
                (item) =>
                  item.nome.toLocaleLowerCase("pt-BR") ===
                  String(jogador.clube).toLocaleLowerCase("pt-BR"),
              );
              const marcadorReal = String(jogador.id).startsWith("real:")
                ? ' <span class="jja-elenco-real" title="Jogador real">★</span>'
                : "";
              return `<tr><td>${jogador.posicao}</td><td>${escapar(jogador.nome)}${marcadorReal}</td><td><span class="jja-ranking-clube" title="${escapar(jogador.clube)}">${htmlEscudoClube(clubeRanking || { nome: jogador.clube }, "mini")}<span>${escapar(jogador.clube)}</span></span></td><td><strong>${jogador[metrica]}</strong></td></tr>`;
            })
            .join("")}</tbody></table></div>`
        : `<p class="jja-ranking-vazio">Nenhum ${rotulo.toLowerCase()} registrado nesta temporada.</p>`;
    $("jja-ranking-painel").innerHTML = renderTabela(
      rankings[metricaSelecionada],
    );
  }

  function renderizarCalendarioTemporada(calendarioEl) {
    const partidas = estado.partidas.filter((partida) => !ehPartidaDeIA(partida));
    const clube = clubesDisponiveis().find((item) => item.id === estado.clubeId);
    const equipeSelecao =
      typeof SELECOES !== "undefined"
        ? SELECOES.find((item) => item.id === estado.nacionalidade)
        : null;
    const obterDataPartida = (partida) => {
      const valor = partida?.data;
      if (valor == null || valor === "") return null;
      const texto = String(valor).trim();
      const timestamp = typeof valor === "number"
        ? valor
        : /^\d{10,}$/.test(texto)
          ? Number(texto)
          : Date.parse(texto);
      const data = new Date(timestamp);
      return Number.isFinite(data.getTime()) ? data : null;
    };
    const partidasComData = partidas
      .map((partida) => ({ partida, data: obterDataPartida(partida) }))
      .filter((item) => item.data);
    const datas = partidasComData.map((item) => item.data);
    const primeiroMes = datas.length
      ? Math.min(...datas.map((data) => data.getUTCFullYear() * 12 + data.getUTCMonth()))
      : Number(estado.ano) * 12;
    const ultimoMes = datas.length
      ? Math.max(...datas.map((data) => data.getUTCFullYear() * 12 + data.getUTCMonth()))
      : primeiroMes;
    const proximaPartida = partidasComData
      .filter(({ partida }) =>
        partida.status !== "cancelada" && partida.status !== "bloqueada",
      )
      .sort((a, b) => a.data - b.data)[0];
    const mesInicial = proximaPartida
      ? proximaPartida.data.getUTCFullYear() * 12 +
        proximaPartida.data.getUTCMonth()
      : primeiroMes;
    let mesAtual = Number(calendarioEl.dataset.mes);
    if (!Number.isFinite(mesAtual)) mesAtual = mesInicial;
    mesAtual = Math.max(primeiroMes, Math.min(ultimoMes, mesAtual));
    calendarioEl.dataset.mes = String(mesAtual);

    const ano = Math.floor(mesAtual / 12);
    const mes = mesAtual % 12;
    const primeiroDia = new Date(Date.UTC(ano, mes, 1));
    const diasNoMes = new Date(Date.UTC(ano, mes + 1, 0)).getUTCDate();
    const deslocamento = (primeiroDia.getUTCDay() + 6) % 7;
    const quantidadeCelulas = Math.ceil((deslocamento + diasNoMes) / 7) * 7;
    const partidasPorDia = new Map();
    partidasComData.forEach(({ partida, data }) => {
      if (data.getUTCFullYear() !== ano || data.getUTCMonth() !== mes) return;
      const chave = data.getUTCDate();
      if (!partidasPorDia.has(chave)) partidasPorDia.set(chave, []);
      partidasPorDia.get(chave).push(partida);
    });

    const celulas = Array.from({ length: quantidadeCelulas }, (_, indice) => {
      const dia = indice - deslocamento + 1;
      if (dia < 1 || dia > diasNoMes) return '<div class="jja-cal-dia jja-cal-dia--vazio" aria-hidden="true"></div>';
      const eventos = (partidasPorDia.get(dia) || []).map((partida) => {
        const anterior = Number(partida.fase) > 1
          ? partidas.find((item) =>
              item.torneioId === partida.torneioId &&
              Number(item.fase) === Number(partida.fase) - 1,
            )
          : null;
        const confrontoOculto =
          partida.status === "bloqueada" ||
          (anterior && anterior.status !== "concluida");
        const adversario = partida.tipo === "selecao"
          ? SELECOES.find((item) => item.id === partida.adversarioId)
          : clubesDisponiveis().find((clubeItem) => clubeItem.id === partida.adversarioId);
        const nomeMeuTime = partida.tipo === "selecao"
          ? equipeSelecao?.nome || "Seleção"
          : clube?.nome || "Clube";
        const nomeAdv = adversario?.nome || partida.adversarioNome || "Adversário";
        const resultado = partida.status === "concluida"
          ? `${partida.golsCasa}–${partida.golsFora}${partida.penaltis ? ` · Pên. ${partida.penaltis.golsCasa}–${partida.penaltis.golsFora}` : ""}${partida.motmJogador ? " · MOTM" : ""}${partida.motivoAusencia ? ` · Ausente: ${partida.motivoAusencia}` : ""}`
          : partida.status === "cancelada"
            ? "Eliminado"
            : confrontoOculto
              ? "Aguardando classificação"
              : "Agendado";
        const escudoAdversario = confrontoOculto
          ? `<span class="jja-cal-adversario-pendente" role="img" aria-label="Adversário a definir">?</span>`
          : htmlEscudoClube(
              adversario || { id: partida.adversarioId, nome: nomeAdv },
              "mini",
              "jja-cal-adversario-escudo",
            );
        const rotuloAdversario = confrontoOculto ? "Adversário a definir" : `Adversário: ${nomeAdv}`;
        return `<div class="jja-cal-evento${partida.status === "concluida" ? " jja-cal-evento--feito" : ""}${confrontoOculto ? " jja-cal-evento--oculto" : ""}" title="${escapar(partida.competicao)} · ${escapar(rotuloAdversario)}">
          <strong>${ehPartidaFinal(partida) ? "🏆 " : ""}${escapar(partida.competicao)}</strong>
          <div class="jja-cal-adversario" aria-label="${escapar(rotuloAdversario)}">${escudoAdversario}</div>
          <small>${escapar(resultado)}</small>
        </div>`;
      }).join("");
      return `<div class="jja-cal-dia${eventos ? " jja-cal-dia--com-jogo" : ""}"><span class="jja-cal-numero">${dia}</span><div class="jja-cal-eventos">${eventos}</div></div>`;
    }).join("");

    const nomeMes = primeiroDia.toLocaleDateString("pt-BR", {
      month: "long",
      timeZone: "UTC",
    });
    calendarioEl.innerHTML = `<div class="jja-cal-controles">
      <button type="button" data-calendario-passo="-1" aria-label="Mês anterior" ${mesAtual <= primeiroMes ? "disabled" : ""}>‹</button>
      <h3>${nomeMes} ${ano}</h3>
      <button type="button" data-calendario-passo="1" aria-label="Próximo mês" ${mesAtual >= ultimoMes ? "disabled" : ""}>›</button>
    </div>
    <div class="jja-cal-grade" role="grid" aria-label="Calendário de partidas de ${nomeMes} ${ano}">
      ${["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"].map((dia) => `<div class="jja-cal-semana" role="columnheader">${dia}</div>`).join("")}
      ${celulas}
    </div>`;
  }

  function formatarDinheiroPatrimonio(valor) {
    return typeof formatarValorEuro === "function"
      ? formatarValorEuro(Math.max(0, Number(valor) || 0))
      : `€${Math.round(Number(valor) || 0).toLocaleString("pt-BR")}`;
  }

  function renderizarPatrimonio() {
    const lista = $("jja-patrimonio-lista");
    if (!lista) return;
    const carreira =
      typeof obterCarreiraAtual === "function" ? obterCarreiraAtual() : {};
    const saldo = Math.max(0, Number(carreira.saldo) || 0);
    const saldoEl = $("jja-patrimonio-saldo");
    if (saldoEl) saldoEl.textContent = formatarDinheiroPatrimonio(saldo);
    const temporadaAtiva = !!estado;
    lista.innerHTML = SERVICOS_PATRIMONIO.map((servico) => {
      const ativo = servicoPatrimonioAtivo(carreira, servico.id);
      const custo = custoServicoPatrimonio(servico, carreira);
      const podePagar = saldo >= custo;
      const rotulo = ativo
        ? "Contratado nesta temporada"
        : !temporadaAtiva
          ? "Inicie uma temporada"
          : podePagar
            ? "Contratar"
            : "Saldo insuficiente";
      return `<article class="jja-patrimonio-item${ativo ? " jja-patrimonio-item--ativo" : ""}">
                <span class="jja-patrimonio-item__sigla" aria-hidden="true">${servico.sigla || ""}</span>
                <div class="jja-patrimonio-item__texto">
                    <strong>${servico.nome}</strong>
                    <small>${servico.descricao}</small>
                    ${
                      servico.id === "treinoFocado"
                        ? `<select class="jja-patrimonio-item__treino" data-treino-atributo aria-label="Atributo do treino focado"${ativo ? "" : " disabled"}>
                            ${Object.entries(ATRIBUTOS_NOMES).map(([chave, nome]) => `<option value="${chave}"${carreira.treinoFocado === chave ? " selected" : ""}>${nome}</option>`).join("")}
                        </select>`
                        : ""
                    }
                </div>
                <span class="jja-patrimonio-item__custo">${ativo ? "Ativo" : formatarDinheiroPatrimonio(custo)}</span>
                <button type="button" data-patrimonio-servico="${servico.id}"${ativo || !temporadaAtiva || !podePagar ? " disabled" : ""}>${rotulo}</button>
            </article>`;
    }).join("");
    renderizarEmpresario();
  }

  function contratarServicoPatrimonio(servicoId) {
    if (!estado) return;
    const servico = SERVICOS_PATRIMONIO.find((item) => item.id === servicoId);
    if (!servico) return;
    const carreira =
      typeof obterCarreiraAtual === "function" ? obterCarreiraAtual() : {};
    if (servicoPatrimonioAtivo(carreira, servicoId)) {
      informar("Este serviço já foi contratado nesta temporada.", true);
      return;
    }
    const custo = custoServicoPatrimonio(servico, carreira);
    const saldo = Math.max(0, Number(carreira.saldo) || 0);
    if (saldo < custo) {
      informar("Saldo insuficiente para contratar este serviço.", true);
      return;
    }
    carreira.saldo = saldo - custo;
    carreira.patrimonio = normalizarPatrimonioCarreira(carreira.patrimonio);
    carreira.patrimonio[servicoId] = true;
    if (
      servicoId === "treinoFocado" &&
      typeof ATRIBUTOS_NOMES === "object" &&
      !ATRIBUTOS_NOMES[carreira.treinoFocado]
    ) {
      const categoria = categoriaPosicao(estado.posicao);
      carreira.treinoFocado =
        (ATRIBUTOS_PRINCIPAIS_POSICAO[categoria] || ["finalizacao"])[0];
    }
    if (
      servicoId === "fisioterapia" &&
      !estado.disponibilidade?.lesaoCarreira &&
      Number(estado.disponibilidade?.jogosLesao) > 0
    ) {
      estado.disponibilidade.jogosLesao = Math.max(
        1,
        Math.ceil(Number(estado.disponibilidade.jogosLesao) / 2),
      );
    }
    if (typeof salvarCarreiraAtual === "function")
      salvarCarreiraAtual(carreira);
    salvar();
    const perfilSaldo = $("perfil-saldo");
    if (perfilSaldo)
      perfilSaldo.textContent = formatarDinheiroPatrimonio(carreira.saldo);
    informar(
      `${servico.nome}: contratado por ${formatarDinheiroPatrimonio(custo)}.`,
    );
    renderizarPatrimonio();
  }

  function cobrarEmpresarioFimTemporada(carreira, agente, clubeAtualId) {
    carreira.empresario = normalizarEmpresarioCarreira(carreira.empresario);
    carreira.empresario.temporadasRestantes = Math.max(
      0,
      carreira.empresario.temporadasRestantes - 1,
    );
    if (carreira.empresario.temporadasRestantes <= 0) {
      carreira.empresario.vencido = true;
      return `O contrato de 5 temporadas com ${agente.nome} terminou. Acesse Patrimônio → Empresário para renovar ou contratar outro.`;
    }
    const taxa = custoAnualEmpresario(agente, carreira);
    if (carreira.saldo < taxa) {
      carreira.empresario.vencido = true;
      carreira.empresario.temporadasRestantes = 0;
      return `Sem saldo para a taxa anual de ${agente.nome}. O contrato foi encerrado; acesse Patrimônio → Empresário.`;
    }
    carreira.saldo -= taxa;
    if (agente.estilo === "ambicioso") {
      carreira.empresario.clubeSugerido = sortearClubeSugeridoEmpresario(
        agente,
        clubeAtualId,
      );
    }
    const restantes = carreira.empresario.temporadasRestantes;
    return `Taxa anual de ${agente.nome}: ${formatarDinheiroPatrimonio(taxa)} · ${restantes} ${restantes === 1 ? "temporada restante" : "temporadas restantes"}.`;
  }

  function renderizarEmpresario() {
    const atualEl = $("jja-empresario-atual");
    const listaEl = $("jja-empresario-lista");
    if (!atualEl || !listaEl) return;
    const carreira =
      typeof obterCarreiraAtual === "function" ? obterCarreiraAtual() : {};
    const saldo = Math.max(0, Number(carreira.saldo) || 0);
    const temporadaAtiva = !!estado;
    const contrato = obterEmpresarioContratado(carreira);
    const agenteAtual =
      contrato && !contrato.contrato.vencido ? contrato : null;
    const agenteVencido =
      contrato && contrato.contrato.vencido ? contrato : null;

    if (!contrato) {
      atualEl.innerHTML = `<div class="jja-empresario__vazio">Nenhum empresário contratado. Contrate um profissional para melhorar as propostas de clubes e o salário nas temporadas de destaque.</div>`;
    } else {
      const agente = contrato;
      const taxa = custoAnualEmpresario(agente, carreira);
      const clubeAlvo = obterClube(agente.clubeAlvo);
      const rodape = contrato.contrato.vencido
        ? `<div class="jja-empresario-item__rodape">
              <span class="jja-empresario-item__custo">${formatarDinheiroPatrimonio(taxa)} / temporada</span>
              <button type="button" data-empresario-renovar="1"${!temporadaAtiva || saldo < taxa ? " disabled" : ""}>${!temporadaAtiva ? "Inicie uma temporada" : saldo < taxa ? "Saldo insuficiente" : "Renovar por 5 temporadas"}</button>
           </div>`
        : `<div class="jja-empresario-item__rodape">
              <span class="jja-empresario-item__custo">${formatarDinheiroPatrimonio(taxa)} / temporada</span>
              <span class="jja-empresario-item__nota">Contrato vigente · não pode ser trocado antes do vencimento</span>
           </div>`;
      atualEl.innerHTML = `<article class="jja-empresario-item jja-empresario-item--atual${contrato.contrato.vencido ? " jja-empresario-item--vencido" : ""}">
          <div class="jja-empresario-item__topo">
              <span class="jja-empresario-item__nivel">N${agente.nivel}</span>
              <div class="jja-empresario-item__identidade">
                  <strong>${escaparHTML(agente.nome)}</strong>
                  <small>${contrato.contrato.vencido ? "Contrato encerrado · renovação disponível" : `Contrato vigente · ${contrato.contrato.temporadasRestantes} de 5 temporadas restantes`} · ${rotuloEstiloEmpresario(agente.estilo)} · +${Math.round(agente.bonusSalarial * 100)}% salário</small>
                  ${agente.estilo === "ambicioso" && !contrato.contrato.vencido ? `<small>Sugestão atual: ${escaparHTML(obterClube(carreira.empresario?.clubeSugerido || agente.clubeAlvo)?.nome || clubeAlvo?.nome || "—")}</small>` : ""}
              </div>
              ${htmlEscudoClube(clubeAlvo, "pequeno")}
          </div>
          ${rodape}
      </article>`;
    }

    listaEl.innerHTML = [1, 2, 3]
      .map((nivel) => {
        const agentes = EMPRESARIOS.filter((agente) => agente.nivel === nivel);
        const itens = agentes
          .map((agente) => {
            const custo = custoAnualEmpresario(agente, carreira);
            const clubeAlvo = obterClube(agente.clubeAlvo);
            const ehAtual = agenteAtual?.id === agente.id;
            let rotulo = "Contratar (5 temporadas)";
            let desabilitado = false;
            if (ehAtual) {
              rotulo = `Contratado · ${agenteAtual.contrato.temporadasRestantes} restantes`;
              desabilitado = true;
            } else if (agenteAtual) {
              rotulo = "Contrato vigente";
              desabilitado = true;
            } else if (!temporadaAtiva) {
              rotulo = "Inicie uma temporada";
              desabilitado = true;
            } else if (saldo < custo) {
              rotulo = "Saldo insuficiente";
              desabilitado = true;
            }
            return `<article class="jja-empresario-item${ehAtual ? " jja-empresario-item--ativo" : ""}">
                <div class="jja-empresario-item__topo">
                    <span class="jja-empresario-item__nivel">N${agente.nivel}</span>
                    <div class="jja-empresario-item__identidade">
                        <strong>${escaparHTML(agente.nome)}</strong>
                        <small>${rotuloEstiloEmpresario(agente.estilo)} · ${escaparHTML(clubeAlvo?.nome || "")} · +${Math.round(agente.bonusSalarial * 100)}% salário</small>
                    </div>
                    ${htmlEscudoClube(clubeAlvo, "pequeno")}
                </div>
                <p class="jja-empresario-item__descricao">${escaparHTML(agente.descricao)}</p>
                <div class="jja-empresario-item__rodape">
                    <span class="jja-empresario-item__custo">${formatarDinheiroPatrimonio(custo)} / temporada</span>
                    <button type="button" data-empresario-contratar="${agente.id}"${desabilitado ? " disabled" : ""}>${rotulo}</button>
                </div>
            </article>`;
          })
          .join("");
        return `<section class="jja-empresario__grupo">
            <h4>Nível ${nivel}</h4>
            <div class="jja-empresario__grade">${itens}</div>
        </section>`;
      })
      .join("");
    if (agenteVencido) {
      listaEl.querySelectorAll("[data-empresario-contratar]").forEach((botao) => {
        botao.disabled = true;
        botao.textContent = "Contrato encerrado · renove ou troque";
      });
    }
  }

  function contratarEmpresario(agenteId) {
    if (!estado) return;
    const agente = obterEmpresario(agenteId);
    if (!agente) return;
    const carreira =
      typeof obterCarreiraAtual === "function" ? obterCarreiraAtual() : {};
    const contrato = obterEmpresarioContratado(carreira);
    if (contrato && !contrato.contrato.vencido) {
      informar("Encerre ou renove o contrato atual antes de trocar de empresário.", true);
      return;
    }
    const custo = custoAnualEmpresario(agente, carreira);
    const saldo = Math.max(0, Number(carreira.saldo) || 0);
    if (saldo < custo) {
      informar("Saldo insuficiente para contratar este empresário.", true);
      return;
    }
    carreira.saldo = saldo - custo;
    carreira.empresario = {
      id: agente.id,
      temporadasRestantes: 5,
      vencido: false,
      clubeSugerido: sortearClubeSugeridoEmpresario(agente, estado.clubeId),
    };
    if (typeof salvarCarreiraAtual === "function")
      salvarCarreiraAtual(carreira);
    salvar();
    const perfilSaldo = $("perfil-saldo");
    if (perfilSaldo)
      perfilSaldo.textContent = formatarDinheiroPatrimonio(carreira.saldo);
    informar(
      `${agente.nome} contratado por 5 temporadas (${formatarDinheiroPatrimonio(custo)}/ano).`,
    );
    renderizarPatrimonio();
  }

  function renovarEmpresario() {
    if (!estado) return;
    const carreira =
      typeof obterCarreiraAtual === "function" ? obterCarreiraAtual() : {};
    const contrato = obterEmpresarioContratado(carreira);
    if (!contrato || !contrato.contrato.vencido) return;
    const agente = contrato;
    const custo = custoAnualEmpresario(agente, carreira);
    const saldo = Math.max(0, Number(carreira.saldo) || 0);
    if (saldo < custo) {
      informar("Saldo insuficiente para renovar com este empresário.", true);
      return;
    }
    carreira.saldo = saldo - custo;
    carreira.empresario = {
      id: agente.id,
      temporadasRestantes: 5,
      vencido: false,
      clubeSugerido: sortearClubeSugeridoEmpresario(agente, estado.clubeId),
    };
    if (typeof salvarCarreiraAtual === "function")
      salvarCarreiraAtual(carreira);
    salvar();
    const perfilSaldo = $("perfil-saldo");
    if (perfilSaldo)
      perfilSaldo.textContent = formatarDinheiroPatrimonio(carreira.saldo);
    informar(
      `Contrato com ${agente.nome} renovado por mais 5 temporadas (${formatarDinheiroPatrimonio(custo)}/ano).`,
    );
    renderizarPatrimonio();
  }

  function obterResumoDesempenhoEmAndamento() {
    const carreira =
      typeof obterCarreiraAtual === "function" ? obterCarreiraAtual() : {};
    const trofeusClube = [...new Set(estado.trofeusClube || [])];
    const trofeusSelecao = [...new Set(estado.trofeusSelecao || [])];
    const trofeusColetivos = [
      ...new Set([
        ...(estado.trofeusColetivos || []),
        ...trofeusClube,
        ...trofeusSelecao,
      ]),
    ];
    const temporada = {
      ano: estado.ano,
      idade: estado.idade,
      overall: estado.overall,
      jogos: Number(estado.estatisticas?.jogos) || 0,
      gols: Number(estado.estatisticas?.gols) || 0,
      assistencias: Number(estado.estatisticas?.assistencias) || 0,
      motm: Number(estado.estatisticas?.motm) || 0,
      trofeusClube,
      trofeusSelecao,
      trofeusColetivos,
      trofeusIndividuais: [...(estado.trofeusIndividuais || [])],
      base: typeof ehClubeBase === "function" && ehClubeBase(estado.clubeId),
      pontosReputacaoTemporada:
        (Number(estado.pontosReputacaoTemporada) || 0) +
        (servicoPatrimonioAtivo(carreira, "midia") ? 2 : 0),
    };
    const carreiraParaCalculo = { ...carreira };
    if (typeof consolidarReputacaoTemporada === "function") {
      temporada.reputacao = consolidarReputacaoTemporada(
        carreiraParaCalculo,
        temporada,
      );
    } else {
      const reputacaoBase =
        typeof calcularReputacao === "function"
          ? calcularReputacao(carreiraParaCalculo)
          : Number(carreiraParaCalculo.reputacaoGeral) || 0;
      temporada.reputacao = Math.max(
        0,
        Math.min(100, reputacaoBase + temporada.pontosReputacaoTemporada),
      );
      temporada.variacaoReputacao = temporada.reputacao - reputacaoBase;
    }
    temporada.valorMercado = temporada.base
      ? 0
      : typeof calcularValorMercado === "function"
        ? calcularValorMercado(
            temporada.overall,
            temporada.idade,
            temporada.reputacao,
            carreira.anosContratoRestantes || 1,
          )
        : 0;
    temporada.salario = temporada.base
      ? 0
      : Number(carreira.salarioAtual) ||
        (typeof calcularSalario === "function"
          ? calcularSalario(
              temporada.valorMercado,
              temporada.reputacao,
              estado.clubeId,
            )
          : 0);
    return temporada;
  }

  function renderizar() {
    if (simulandoCarreira) return;
    if (typeof configurarInterfaceProfissionalPosicoes === "function")
      configurarInterfaceProfissionalPosicoes();
    const ativo = !!estado;
    if (ativo) {
      const estatisticas = estado.estatisticas || {};
      const valoresDesempenho = [
        ["jogos", Number(estatisticas.jogos) || 0],
        ["gols", Number(estatisticas.gols) || 0],
        ["assi", Number(estatisticas.assistencias) || 0],
      ];
      valoresDesempenho.forEach(([id, valor]) => {
        const elemento = document.getElementById(id);
        if (!elemento) return;
        elemento.textContent = String(valor);
        const cartao = elemento.closest(".resultado-estatistica");
        if (cartao) cartao.hidden = false;
      });
      if (typeof atualizarDivisaoEstatisticasTemporada === "function")
        atualizarDivisaoEstatisticasTemporada(estatisticas);
    }
    if (ativo && !estado.salvaOficialmente) {
      const temporadaAtual = obterResumoDesempenhoEmAndamento();
      if (typeof atualizarTitulosResultados === "function")
        atualizarTitulosResultados(temporadaAtual, true);
      if (typeof atualizarMercadoResultados === "function")
        atualizarMercadoResultados(temporadaAtual, true);
    }

    const proxima = ativo
      ? estado.partidas.find(
          (p) => p.status === "agendada" && !ehPartidaDeIA(p),
        )
      : null;
    const carreira =
      typeof obterCarreiraAtual === "function" ? obterCarreiraAtual() : {};
    const historicoCarreira = obterHistoricoCarreira(carreira);
    renderizarPatrimonio();
    if (window.FootMainPosicoes)
      window.FootMainPosicoes.renderizar(carreira, historicoCarreira);
    const encerrada = carreiraEncerrada(carreira, historicoCarreira);
    const emAndamento = temporadaEmAndamento(carreira);
    const temporadaConcluida = historicoCarreira.length > 0 && !emAndamento;
    // Informações específicas da temporada só aparecem depois que uma carreira
    // foi iniciada. Mantém os painéis visíveis entre temporadas, mas os recolhe
    // ao encerrar e voltar à tela inicial.
    const conteudoTemporada = $("jja-conteudo-temporada");
    if (conteudoTemporada) {
      conteudoTemporada.hidden = !(
        ativo ||
        (historicoCarreira.length > 0 && !!carreira.nome)
      );
    }
    const botaoIniciar = $("jja-iniciar");
    botaoIniciar.textContent = encerrada
      ? "Iniciar"
      : historicoCarreira.length
        ? "Próxima temporada"
        : "Iniciar";
    botaoIniciar.hidden = emAndamento;
    botaoIniciar.disabled =
      bloqueioAcoesPartida ||
      emAndamento ||
      (!!estado && !estado.salvaOficialmente && !proxima);
    const botaoAposentar = $("jja-aposentar");

    const proximoCard = $("jja-proximo");
    if (proximoCard) {
      proximoCard.classList.toggle("tem-proxima-partida", !!proxima);
      proximoCard.classList.toggle(
        "proxima-e-final",
        !!proxima && ehPartidaFinal(proxima),
      ); // ← NOVO
    }

    botaoAposentar.hidden = !historicoCarreira.length || encerrada;
    botaoAposentar.disabled = !historicoCarreira.length || encerrada;
    botaoIniciar.disabled =
      bloqueioAcoesPartida ||
      emAndamento ||
      (!!estado && !estado.salvaOficialmente && !proxima) ||
      decisaoEmAndamento;
    $("jja-jogar").disabled =
      decisaoEmAndamento || bloqueioAcoesPartida || !ativo || !proxima;
    $("jja-simular-restantes").disabled =
      decisaoEmAndamento || bloqueioAcoesPartida || !ativo || !proxima;
    $("jja-simular-carreira").disabled =
      decisaoEmAndamento || bloqueioAcoesPartida || encerrada;
    const inicioPendente = !ativo && !historicoCarreira.length;
    $("jja-jogar").hidden = inicioPendente || encerrada || !emAndamento;
    $("jja-simular-restantes").hidden = inicioPendente || encerrada || !proxima;
    const botaoOpcoesSimulacao = $("jja-opcoes-simulacao");
    botaoOpcoesSimulacao.disabled =
      $("jja-simular-restantes").disabled &&
      $("jja-simular-carreira").disabled;
    botaoOpcoesSimulacao.hidden = inicioPendente || encerrada;
    botaoAposentar.disabled =
      decisaoEmAndamento ||
      bloqueioAcoesPartida ||
      !historicoCarreira.length ||
      encerrada;

    // A barra mobile deve espelhar o estado FINAL dos botões originais.
    // Esta sincronização fica depois de todas as regras de disabled acima.
    const mobileBar = $("mobile-action-bar");
    const mobileActive = $("mobile-action-active");
    const mobileStart = $("mobile-action-start");
    const mobileIsActive =
      !encerrada &&
      !temporadaConcluida &&
      (!!estado || historicoCarreira.length > 0);
    if (mobileBar) mobileBar.hidden = false;
    if (mobileActive) mobileActive.hidden = !mobileIsActive;
    if (mobileStart) {
      mobileStart.hidden = mobileIsActive;
      mobileStart.textContent = botaoIniciar.textContent;
      mobileStart.disabled = botaoIniciar.disabled;
    }
    const mobilePlay = $("mobile-action-play");
    const mobileOptions = $("mobile-action-options");
    const mobileRetire = $("mobile-action-retire");
    if (mobilePlay) {
      mobilePlay.disabled = $("jja-jogar").disabled;
      mobilePlay.hidden = $("jja-jogar").hidden;
    }
    if (mobileOptions)
      mobileOptions.disabled = botaoOpcoesSimulacao.disabled;
    if (mobileRetire) mobileRetire.disabled = botaoAposentar.disabled;

    if (!ativo) {
      const ranking = $("jja-ranking-liga");
      if (ranking) ranking.hidden = true;
      return;
    }
    // manter aba ativa atualizada
    const abaAtiva = document.querySelector('[data-jja-aba].is-active')?.dataset.jjaAba || 'partidas';
    if (abaAtiva === 'elencos') { renderizarElencos(); renderizarRankingLiga(); }
    if (abaAtiva === 'patrimonio') renderizarPatrimonio();

    const clube = clubesDisponiveis().find((c) => c.id === estado.clubeId);
    const equipeSelecao =
      typeof SELECOES !== "undefined"
        ? SELECOES.find((s) => s.id === estado.nacionalidade)
        : null;
    const nomeMeuTime =
      proxima?.tipo === "selecao"
        ? equipeSelecao?.nome || "Seleção"
        : clube?.nome || "Clube";
    const nomeAdversario = proxima
      ? clubesDisponiveis().find((c) => c.id === proxima.adversarioId)?.nome ||
        proxima.adversarioNome ||
        "Adversário"
      : "";
    const estatisticasTemporada = estado.estatisticas || {};

    const estatisticaTemporadaHtml = `<p>Defesas: ${Number(estatisticasTemporada.defesas) || 0} · Desarmes: ${Number(estatisticasTemporada.desarmes) || 0} · Dribles completos: ${Number(estatisticasTemporada.driblesCompletos) || 0} · Jogadas criadas: ${Number(estatisticasTemporada.jogadasCriadas) || 0}</p>`;
    const faseProxima =
      proxima && Number(proxima.fase) > 0 && Number(proxima.totalFases) > 0
        ? nomeFaseCompeticao(proxima.fase, proxima.totalFases)
        : "";
    const ehFinalProxima = ehPartidaFinal(proxima);
    const rotuloCompeticaoProxima = proxima
      ? `${ehFinalProxima ? "🏆 FINAL" : "PRÓXIMA PARTIDA"} · ${escapar(proxima.competicao)}${faseProxima ? ` · ${escapar(faseProxima)}` : ""}`
      : "";

    $("jja-proximo").innerHTML = proxima
      ? `<div class="jja-proximo-topo"><span>${rotuloCompeticaoProxima}</span><span>${proxima.data ? new Date(proxima.data).toLocaleDateString("pt-BR") : `Temporada ${estado.ano}`}</span></div><div class="jja-confronto"><strong>${escapar(proxima.casa ? nomeMeuTime : nomeAdversario)}</strong><span>VS</span><strong>${escapar(proxima.casa ? nomeAdversario : nomeMeuTime)}</strong></div><p>${proxima.casa ? "Jogo em casa" : "Jogo fora de casa"} · Temporada ${estado.ano}</p>`
      : `<div class="jja-concluida"><h3>Temporada encerrada</h3><p>Todos os jogos deste calendário foram concluídos.</p>${estatisticaTemporadaHtml}</div>`;

    const e = estado.estatisticas;
    const ultimaPartida = estado.ultima;
    const partidaSalva = ultimaPartida
      ? estado.partidas.find(
          (partida) => Number(partida.numero) === Number(ultimaPartida.rodada),
        )
      : null;
    const ultimaDribles =
      Number(
        ultimaPartida?.driblesCompletos ?? partidaSalva?.driblesCompletos,
      ) || 0;
    const ultimaDesarmes =
      Number(ultimaPartida?.desarmes ?? partidaSalva?.desarmes) || 0;
    const ultimaDefesas =
      Number(ultimaPartida?.defesas ?? partidaSalva?.defesas) || 0;
    const ultimaJogadas =
      Number(ultimaPartida?.jogadasCriadas ?? partidaSalva?.jogadasCriadas) ||
      0;
    const ultimaMinutos =
      Number(ultimaPartida?.minutos ?? partidaSalva?.minutosJogador) || 0;
    const estatisticaUltimaPartida = `
      <section class="jja-resumo-secao" aria-label="Estatísticas da partida">
        <h4>Desempenho na partida</h4>
        <div class="jja-resumo-estatisticas">
          <div class="jja-resumo-stat"><strong>${ultimaMinutos}</strong><span>Minutos</span></div>
          <div class="jja-resumo-stat"><strong>${ultimaDefesas}</strong><span>Defesas</span></div>
          <div class="jja-resumo-stat"><strong>${ultimaDesarmes}</strong><span>Desarmes</span></div>
          <div class="jja-resumo-stat"><strong>${ultimaDribles}</strong><span>Dribles</span></div>
          <div class="jja-resumo-stat"><strong>${ultimaJogadas}</strong><span>Jogadas criadas</span></div>
        </div>
      </section>`;
    const coletivaUltima =
      ultimaPartida?.coletiva || partidaSalva?.coletivaPendente;
    const impactoColetiva = Number(
      ultimaPartida?.coletiva?.impacto ?? partidaSalva?.coletivaResultado,
    ) || 0;
    const feedbackColetiva = coletivaUltima
      ? `<section class="jja-resumo-secao jja-resumo-coletiva">
          <h4>Coletiva de imprensa</h4>
          <p>${escapar(coletivaUltima.resposta)}</p>
          <strong class="coletiva-feedback-valor ${impactoColetiva > 0 ? "coletiva-feedback--positivo" : impactoColetiva < 0 ? "coletiva-feedback--negativo" : "coletiva-feedback--neutro"}">${impactoColetiva > 0 ? "+" : ""}${impactoColetiva} reputação</strong>
        </section>`
      : "";

    // ---------- NOVO: bloco de pênaltis na última partida ----------
    const penaltisUltima =
      ultimaPartida?.penaltis || partidaSalva?.penaltis || null;
    let blocoPenaltisUltima = "";
    if (penaltisUltima) {
      const venceuCasa = !!penaltisUltima.vencedorCasa;
      const partidaReferencia = partidaSalva || ultimaPartida;
      const euSouCasa = !!partidaReferencia?.casa;
      const meuVenceu =
        (euSouCasa && venceuCasa) || (!euSouCasa && !venceuCasa);
      const resultadoTexto = meuVenceu
        ? "✅ Vitória nos pênaltis"
        : "❌ Derrota nos pênaltis";
      blocoPenaltisUltima = `<p class="jja-penaltis-resumo"><strong>Pênaltis:</strong> ${penaltisUltima.golsCasa} × ${penaltisUltima.golsFora} · ${resultadoTexto}</p>`;
    }
    const eventosGolsUltima = ultimaPartida?.eventosGols?.length
      ? ultimaPartida.eventosGols
      : partidaSalva?.eventosIndividuais?.length
        ? partidaSalva.eventosIndividuais
        : Array.isArray(ultimaPartida?.minutosGols)
          ? ultimaPartida.minutosGols
          : null;
    const golsDaUltimaPartida = (eventosGolsUltima || [])
      .filter((gol) => gol?.lado === "casa" || gol?.lado === "fora")
      .map((gol) => ({
        lado: gol.lado,
        minuto: Math.floor(Number(gol.minuto)),
        autorNome: String(gol.autorNome || "").trim(),
      }))
      .filter((gol) => Number.isFinite(gol.minuto) && gol.minuto >= 1 && gol.minuto <= 90)
      .sort((a, b) => a.minuto - b.minuto)
    const golsCasaUltimaPartida = golsDaUltimaPartida.filter(
      (gol) => gol.lado === "casa",
    );
    const golsForaUltimaPartida = golsDaUltimaPartida.filter(
      (gol) => gol.lado === "fora",
    );
    const nomesTimesUltimaPartida = {
      casa: partidaSalva?.casaNome || "Casa",
      fora: partidaSalva?.foraNome || "Fora",
    };
    const renderizarGol = (gol, lado) => {
      const minuto = `<span class="jja-resumo-gol-minuto">${formatarMinutoPartida(gol.minuto)}</span>`;
      const autor = gol.autorNome
        ? `<span class="jja-resumo-gol-autor" title="${escapar(gol.autorNome)}">${escapar(gol.autorNome)}</span>`
        : "";
      return `<div class="jja-resumo-gol-linha jja-resumo-gol-linha--${lado}">${lado === "casa" ? `${minuto}${autor}` : `${autor}${minuto}`}</div>`;
    };
    const listaGolsRolavel =
      golsCasaUltimaPartida.length > 3 || golsForaUltimaPartida.length > 3;
    const blocoMinutosGols = eventosGolsUltima
      ? `<section class="jja-resumo-secao jja-resumo-gols" aria-label="Gols da partida">
          <h4>Gols</h4>
          <div class="jja-resumo-gols-times">
            <strong>${escapar(nomesTimesUltimaPartida.casa)}</strong>
            <span class="jja-resumo-gols-divisor" aria-hidden="true"></span>
            <strong>${escapar(nomesTimesUltimaPartida.fora)}</strong>
          </div>
          <div class="jja-resumo-gols-eventos${listaGolsRolavel ? " jja-resumo-gols-eventos--rolavel" : ""}">
            ${golsDaUltimaPartida.length
              ? `<div class="jja-resumo-gols-coluna jja-resumo-gols-coluna--casa">${golsCasaUltimaPartida.map((gol) => renderizarGol(gol, "casa")).join("")}</div>
                 <span class="jja-resumo-gols-divisor" aria-hidden="true"></span>
                 <div class="jja-resumo-gols-coluna jja-resumo-gols-coluna--fora">${golsForaUltimaPartida.map((gol) => renderizarGol(gol, "fora")).join("")}</div>`
              : `<p class="jja-resumo-gols-vazio">Sem gols</p>`}
          </div>
        </section>`
      : "";

    $("jja-ultima").innerHTML = ultimaPartida
      ? `<div class="jja-resumo-placar">${escapar(ultimaPartida.resumo)}</div>
         ${blocoMinutosGols}
         <section class="jja-resumo-secao">
           <h4>${ultimaPartida.participou ? "Sua atuação" : "Participação"}</h4>
           <div class="jja-resumo-estatisticas jja-resumo-estatisticas-destaque">
             <div class="jja-resumo-stat"><strong>${Number(ultimaPartida.golsJogador) || 0}</strong><span>Gols</span></div>
             <div class="jja-resumo-stat"><strong>${Number(ultimaPartida.assistJogador) || 0}</strong><span>Assistências</span></div>
           </div>
           ${ultimaPartida.hatTrick || ultimaPartida.motm ? `<p class="jja-resumo-destaques">${[ultimaPartida.hatTrick ? "Hat-trick" : "", ultimaPartida.motm ? "Melhor em campo" : ""].filter(Boolean).join(" · ")}</p>` : ""}
         </section>
         ${ultimaPartida.participou ? estatisticaUltimaPartida : ""}
         ${ultimaPartida.resumoTorneio || ultimaPartida.situacaoAdicional?.length ? `<section class="jja-resumo-secao jja-resumo-situacao"><h4>Situação</h4>${ultimaPartida.resumoTorneio ? `<p>${escapar(ultimaPartida.resumoTorneio)}</p>` : ""}${(ultimaPartida.situacaoAdicional || []).map(item => `<p>${escapar(item)}</p>`).join("")}</section>` : ""}
         ${blocoPenaltisUltima}${feedbackColetiva}`
      : "Nenhuma partida disputada.";

    $("jogos").textContent = String(Number(e.jogos) || 0);
    $("gols").textContent = String(Number(e.gols) || 0);
    $("assi").textContent = String(Number(e.assistencias) || 0);
    const trofeusColetivos = new Set([
      ...(estado.trofeusColetivos || []),
      ...(estado.trofeusClube || []),
      ...(estado.trofeusSelecao || []),
    ]);
    $("prem").textContent = String(
      trofeusColetivos.size + (estado.trofeusIndividuais || []).length,
    );
    $("jja-motm").textContent = String(Number(e.motm) || 0);
    $("jja-minutos").textContent = String(Number(e.minutosJogados) || 0);
    $("jja-partidas-completas").textContent = String(
      Number(e.partidasCompletas) || 0,
    );
    $("jja-amarelos").textContent = String(Number(e.amarelos) || 0);
    $("jja-vermelhos").textContent = String(Number(e.vermelhos) || 0);
    $("jja-hattricks").textContent = String(
      estado.partidas.filter((p) => Number(p.golsJogador) >= 3).length,
    );
    $("jja-dribles").textContent = String(Number(e.driblesCompletos) || 0);
    $("jja-desarmes").textContent = String(
      (Number(e.desarmes) || 0) + (Number(e.defesas) || 0),
    );
    $("jja-jogadas-criadas").textContent = String(
      Number(e.jogadasCriadas) || 0,
    );
    const variacaoReputacao = Math.round(
      Number(estado.pontosReputacaoTemporada) || 0,
    );
    const variacaoReputacaoEl = $("jja-variacao-reputacao");
    if (variacaoReputacaoEl) {
      variacaoReputacaoEl.textContent = String(variacaoReputacao);
      variacaoReputacaoEl.classList.toggle(
        "jja-reputacao-positiva",
        variacaoReputacao > 0,
      );
      variacaoReputacaoEl.classList.toggle(
        "jja-reputacao-negativa",
        variacaoReputacao < 0,
      );
    }
    if (typeof atualizarVisibilidadeEstatisticasTemporada === "function")
      atualizarVisibilidadeEstatisticasTemporada();

    const tabelaEl = $("jja-tabela");
    const painelPartidas = document.getElementById('jja-painel-partidas');
    if (tabelaEl && (!painelPartidas || !painelPartidas.hidden)) {
      const tabela = estado.tabela
        .filter((t) => !t.id.startsWith("__rodada__"))
        .sort(
          (a, b) => b.pts - a.pts || b.gp - b.gc - (a.gp - a.gc) || b.gp - a.gp,
        );

      const ligaParaZonas =
        estado.liga ||
        clubesDisponiveis().find((c) => c.id === estado.clubeId)?.liga ||
        "";
      const zonasClassificacao = obterZonasClassificacao(ligaParaZonas);
      const totalTimesTabela = tabela.length;
      const linhasTabela = tabela
        .map((t, i) => {
          const posicao = i + 1;
          const zona = obterZonaPosicao(
            zonasClassificacao,
            posicao,
            totalTimesTabela,
          );
          const attrs = zona
            ? ` data-zona="${escapar(zona.tipo)}" style="--zona-cor:${zona.cor}"`
            : "";
          const classe = t.id === estado.clubeId ? "meu-clube" : "";
          return `<tr class="${classe}"${attrs}>
                <td>${posicao}</td>
                <td class="jja-clube-celula">${htmlEscudoClube(clubesDisponiveis().find((clube) => clube.id === t.id) || { id: t.id, nome: t.nome, liga: ligaParaZonas }, "pequeno")}${escapar(t.nome)}</td>
                <td>${t.j}</td>
                <td>${t.gp - t.gc}</td>
                <td><strong>${t.pts}</strong></td>
            </tr>`;
        })
        .join("");

      const grupoDoJogador = Object.values(estado.copinha?.grupos || {}).find(
        (grupo) => grupo.includes(estado.clubeId),
      );
      tabelaEl.innerHTML =
        estado.copinha && grupoDoJogador
          ? renderizarProgressoCompeticoes()
          : `
                <div class="jja-tabela-wrap">
                    <table class="jja-tabela">
                        <thead><tr><th>#</th><th>Clube</th><th>J</th><th>SG</th><th>Pts</th></tr></thead>
                        <tbody>${linhasTabela}</tbody>
                    </table>
                </div>
                ${renderizarLegendaZonas(zonasClassificacao)}
                ${renderizarProgressoCompeticoes()}`;
    }

    // ---------- NOVO: calendário com pênaltis ----------
    const calendarioEl = $("jja-calendario");
    const painelPartidasCal = document.getElementById('jja-painel-partidas');
    if (calendarioEl && (!painelPartidasCal || !painelPartidasCal.hidden)) {
      renderizarCalendarioTemporada(calendarioEl);
    }
  }
  function mostrarDesempenhoTemporada(temporada) {
    const resultados = $("resultados");
    if (resultados) resultados.hidden = false;
    if (!temporada) {
      resultados
        ?.querySelectorAll(".resultado-estatistica")
        .forEach((cartao) => {
          const valor = cartao.querySelector("strong");
          if (valor) valor.textContent = "0";
          cartao.hidden = false;
        });
      if (typeof atualizarDivisaoEstatisticasTemporada === "function")
        atualizarDivisaoEstatisticasTemporada(null);
      if (typeof atualizarTitulosResultados === "function")
        atualizarTitulosResultados(null);
      if (typeof atualizarMercadoResultados === "function")
        atualizarMercadoResultados(null);
      return;
    }
    const coletivos = new Set([
      ...(temporada.trofeusColetivos || []),
      ...(temporada.trofeusClube || []),
      ...(temporada.trofeusSelecao || []),
    ]);
    const hatTricks = (temporada.eventos || []).filter(
      (evento) => evento.tipo === "hat-trick",
    ).length;
    const put = (id, value) => {
      const elemento = $(id);
      if (elemento) elemento.textContent = String(value);
    };
    put("jogos", temporada.jogos);
    put("gols", temporada.gols);
    put("assi", temporada.assistencias);
    if (typeof atualizarDivisaoEstatisticasTemporada === "function")
      atualizarDivisaoEstatisticasTemporada(temporada);
    put("prem", coletivos.size + (temporada.trofeusIndividuais || []).length);
    put("jja-motm", temporada.motm);
    put("jja-partidas-completas", temporada.partidasCompletas);
    put("jja-amarelos", temporada.cartaoAmarelo);
    put("jja-vermelhos", temporada.cartaoVermelho);
    put("jja-hattricks", hatTricks);
    put("jja-dribles", temporada.driblesCompletos);
    put("jja-jogadas-criadas", temporada.jogadasCriadas);
    put(
      "jja-desarmes",
      (Number(temporada.desarmes) || 0) + (Number(temporada.defesas) || 0),
    );
    const variacaoReputacao = Number(temporada.variacaoReputacao) || 0;
    put("jja-variacao-reputacao", variacaoReputacao);
    if (typeof atualizarTitulosResultados === "function")
      atualizarTitulosResultados(temporada);
    if (typeof atualizarMercadoResultados === "function")
      atualizarMercadoResultados(temporada);
    if (typeof atualizarVisibilidadeEstatisticasTemporada === "function")
      atualizarVisibilidadeEstatisticasTemporada();
  }

  async function simularFimCarreira({ retomadaAutomatica = false } = {}) {
    if (decisaoEmAndamento) return;
    if (simulandoCarreira) return;
    if (!retomadaAutomatica) {
      if (typeof confirmarAcao !== "function") {
        informar(
          "O modal de confirmação não está disponível nesta página.",
          true,
        );
        return;
      }

      const confirmado = await confirmarAcao(
        "Deseja simular automaticamente todas as temporadas restantes até a aposentadoria?\n\nA simulação continuará a partir da temporada atual e pode levar alguns segundos.",
        "Simular fim de carreira",
      );
      if (!confirmado) return;
    }

    try {
      simulandoCarreira = true;
      const carreira =
        typeof obterCarreiraAtual === "function" ? obterCarreiraAtual() : {};
      if (!carreira.id && estado?.carreiraId) carreira.id = estado.carreiraId;
      if (!carreira.id && typeof gerarIdRanking === "function")
        carreira.id = gerarIdRanking();
      const historicoCompleto =
        typeof lerHistorico === "function" ? lerHistorico() : [];
      let historico = historicoCompleto
        .filter((temporada) => String(temporada.carreiraId) === String(carreira.id))
        .sort((a, b) => Number(a.ano) - Number(b.ano));
      const estadoAtual =
        estado && String(estado.carreiraId) === String(carreira.id) &&
        !estado.salvaOficialmente
          ? estado
          : null;
      let marcador = carreira.simulacaoCarreiraPendente;
      if (!marcador || typeof marcador !== "object") marcador = {};

      const posicao = String(
        marcador.posicao ||
          estadoAtual?.posicao ||
          carreira.posicaoDetalhe ||
          document.querySelector('input[name="posicao"]:checked')?.id ||
          "CA",
      ).toUpperCase();
      const nome =
        marcador.nome ||
        estadoAtual?.nome ||
        carreira.nome ||
        (typeof normalizarNome === "function"
          ? normalizarNome($("nome")?.value)
          : $("nome")?.value?.trim()) ||
        "Jogador";
      const nacionalidade =
        marcador.nacionalidade ||
        estadoAtual?.nacionalidade ||
        carreira.nacionalidade ||
        $("nacionalidade")?.value ||
        "";
      const idadeLimite = Math.max(
        1,
        Math.min(
          50,
          Number(carreira.idadeLimite) ||
            Number(estadoAtual?.idadeLimite) ||
            Number($("idade-limite")?.value) ||
            40,
        ),
      );
      carreira.nome = nome;
      carreira.posicaoDetalhe = posicao;
      carreira.posicao = POSICOES_CAMPO[posicao]?.nome || posicao;
      carreira.nacionalidade = nacionalidade;
      carreira.idadeLimite = idadeLimite;

      let idade =
        Number(marcador.idade) ||
        Number(estadoAtual?.idade) ||
        (historico.length
          ? Number(historico[historico.length - 1].idade) + 1
          : Number($("idade")?.value) || 18);
      let ano =
        Number(marcador.ano) ||
        Number(estadoAtual?.ano) ||
        (historico.length
          ? typeof proximoAno === "function"
            ? proximoAno(historico)
            : Number(historico[historico.length - 1].ano) + 1
          : Number($("ano-inicial-carreira")?.value) ||
            Number(typeof ANO_INICIAL !== "undefined" ? ANO_INICIAL : 2026));
      let clubeId =
        marcador.clubeId ||
        estadoAtual?.clubeId ||
        historico[historico.length - 1]?.clube ||
        carreira.clube ||
        "";
      let anosContratoRestantes = Math.max(
        0,
        Number(
          marcador.anosContratoRestantes ?? carreira.anosContratoRestantes,
        ) || 0,
      );
      let salarioAtual = Math.max(
        0,
        Number(marcador.salarioAtual ?? carreira.salarioAtual) || 0,
      );
      let temporadaFinal = historico[historico.length - 1] || null;

      const temporadaMarcadaJaSalva = historico.find(
        (temporada) => Number(temporada.ano) === ano,
      );
      if (temporadaMarcadaJaSalva) {
        temporadaFinal = temporadaMarcadaJaSalva;
        idade = Number(temporadaMarcadaJaSalva.idade) + 1;
        ano =
          typeof proximoAno === "function"
            ? proximoAno(historico)
            : Number(temporadaMarcadaJaSalva.ano) + 1;
        clubeId = temporadaMarcadaJaSalva.clube || carreira.clube || clubeId;
        anosContratoRestantes = Math.max(
          0,
          (Number(temporadaMarcadaJaSalva.anosContrato) || 0) - 1,
        );
        salarioAtual = Number(temporadaMarcadaJaSalva.salario) || salarioAtual;
      }

      const escolherClube = (clubeExcluir = "") => {
        const ofertas =
          typeof sortearClubesParaCarreira === "function"
            ? sortearClubesParaCarreira(
                3,
                clubeExcluir,
                carreira.clubeAlvo || "",
                historico,
              )
            : [];
        return ofertas[0] || null;
      };
      if (!clubeId || !obterClube(clubeId)) {
        const clubeInicial = escolherClube("");
        if (!clubeInicial)
          throw new Error("Não foi possível sortear um clube para a carreira.");
        clubeId = clubeInicial.id;
      }
      if (anosContratoRestantes <= 0) {
        const clubeInicial = obterClube(clubeId);
        const oferta =
          typeof criarOfertaContrato === "function"
            ? criarOfertaContrato(
                clubeInicial,
                idade,
                idadeLimite,
                historico[historico.length - 1] || null,
                historico,
              )
            : null;
        anosContratoRestantes = Math.max(1, Number(oferta?.anosContrato) || 1);
        salarioAtual = Math.max(0, Number(oferta?.salarioProposto) || salarioAtual);
      }

      const salvarMarcador = () => {
        carreira.simulacaoCarreiraPendente = {
          ano,
          idade,
          idadeLimite,
          clubeId,
          anosContratoRestantes,
          salarioAtual,
          nome,
          posicao,
          nacionalidade,
        };
        carreira.clube = clubeId;
        carreira.anosContratoRestantes = anosContratoRestantes;
        carreira.salarioAtual = salarioAtual;
        if (typeof salvarCarreiraAtual === "function")
          salvarCarreiraAtual(carreira);
      };

      estado = null;
      try {
        localStorage.removeItem(KEY);
      } catch (erro) {
        console.warn("Não foi possível limpar o calendário anterior:", erro);
      }
      salvarMarcador();
      await mostrarCarregamento("Preparando simulação numérica da carreira...");

      while (idade <= idadeLimite) {
        const clube = obterClube(clubeId);
        if (!clube)
          throw new Error(`O clube ${clubeId || "atual"} não está disponível.`);
        carreira.clube = clubeId;
        carreira.anosContratoRestantes = anosContratoRestantes;
        carreira.salarioAtual = salarioAtual;
        salvarMarcador();
        const textoCarregamento = loadingEl?.querySelector(
          ".footmain-loading-texto",
        );
        if (textoCarregamento)
          textoCarregamento.textContent = `Simulando ${ano}, temporada de ${idade} anos...`;

        const temporada = criarTemporada(
          nome,
          idade,
          ano,
          posicao,
          historico,
          nacionalidade,
          clubeId,
        );
        const jogosClube = Number(temporada.jogosClube) || 0;
        const categoria = categoriaPosicao(posicao);
        const taxaDribles =
          categoria === "ata" ? 0.75 : categoria === "me" ? 0.9 : categoria === "zag" ? 0.25 : 0.03;
        const taxaDesarmes =
          categoria === "ata" ? 0.3 : categoria === "me" ? 0.8 : categoria === "zag" ? 1.45 : 0.08;
        const taxaDefesas = categoria === "go" ? 2.1 : 0;
        const taxaJogadasCriadas =
          categoria === "ata" ? 0.45 : categoria === "me" ? 1.1 : categoria === "zag" ? 0.25 : 0.08;
        temporada.driblesCompletos = sortearPoisson(jogosClube * taxaDribles);
        temporada.desarmes = sortearPoisson(jogosClube * taxaDesarmes);
        temporada.defesas = sortearPoisson(jogosClube * taxaDefesas);
        temporada.jogadasCriadas = sortearPoisson(
          jogosClube * taxaJogadasCriadas,
        );
        temporada.anosContrato = anosContratoRestantes;
        temporada.salario = salarioAtual;
        temporada.valorMercado =
          typeof calcularValorMercado === "function"
            ? calcularValorMercado(
                temporada.overall,
                idade,
                Number(carreira.reputacaoGeral) || 0,
                anosContratoRestantes,
              )
            : 0;
        temporada.premioFinanceiro =
          (temporada.trofeusColetivos || []).length * 50000 +
          (temporada.trofeusIndividuais || []).length * 50000;
        temporada.rendaTemporada = salarioAtual + temporada.premioFinanceiro;
        temporada.reputacao =
          typeof consolidarReputacaoTemporada === "function"
            ? consolidarReputacaoTemporada(carreira, temporada)
            : typeof calcularReputacao === "function"
              ? calcularReputacao(carreira, [...historico, temporada])
              : 0;
        temporada.carreiraId = carreira.id;
        carreira.saldo =
          Math.max(0, Number(carreira.saldo) || 0) + temporada.rendaTemporada;

        const historicoCompletoAtual =
          typeof lerHistorico === "function" ? lerHistorico() : historicoCompleto;
        const historicoAtualizado = [
          ...historicoCompletoAtual.filter(
            (item) =>
              !(
                String(item.carreiraId) === String(carreira.id) &&
                Number(item.ano) === ano
              ),
          ),
          temporada,
        ];
        if (
          typeof salvarHistorico !== "function" ||
          !salvarHistorico(historicoAtualizado)
        )
          throw new Error("Falha ao salvar a temporada no Histórico oficial.");
        historico = [...historico, temporada].sort(
          (a, b) => Number(a.ano) - Number(b.ano),
        );
        temporadaFinal = temporada;
        carreira.resumoEstatisticas =
          typeof somarTotaisHistorico === "function"
            ? somarTotaisHistorico(historico)
            : carreira.resumoEstatisticas;
        carreira.estatisticasPorClube = {};
        historico.forEach((item) => {
          if (!item.clube) return;
          const estatisticas = (carreira.estatisticasPorClube[item.clube] ||= {
            jogos: 0,
            gols: 0,
            assistencias: 0,
          });
          estatisticas.jogos += Number(item.jogosClube ?? item.jogos) || 0;
          estatisticas.gols += Number(item.golsClube ?? item.gols) || 0;
          estatisticas.assistencias +=
            Number(item.assistenciasClube ?? item.assistencias) || 0;
        });
        carreira.clube = clubeId;
        carreira.idade = idade;
        carreira.anosContratoRestantes = Math.max(
          0,
          anosContratoRestantes - 1,
        );
        carreira.salarioAtual = salarioAtual;
        if (typeof salvarCarreiraAtual === "function")
          salvarCarreiraAtual(carreira);
        if (typeof renderHistorico === "function") renderHistorico();
        if (typeof renderAtributos === "function") renderAtributos(temporada);
        mostrarDesempenhoTemporada(temporada);

        if (idade >= idadeLimite || temporada.lesaoCarreira) break;

        const proximaIdade = idade + 1;
        ano =
          typeof proximoAno === "function"
            ? proximoAno(historico)
            : Number(ano) + 1;
        idade = proximaIdade;
        anosContratoRestantes = Math.max(0, anosContratoRestantes - 1);
        const precisaPromocao =
          obterClube(clubeId)?.tipo === "base" && proximaIdade >= 20;
        if (anosContratoRestantes <= 0 || precisaPromocao) {
          const transferir =
            precisaPromocao || Math.random() < 0.45;
          let clubeProximaTemporada = obterClube(clubeId);
          if (transferir) {
            const clubeOfertado = escolherClube(clubeId);
            if (clubeOfertado) clubeProximaTemporada = clubeOfertado;
          }
          if (clubeProximaTemporada) {
            clubeId = clubeProximaTemporada.id;
            const oferta =
              typeof criarOfertaContrato === "function"
                ? criarOfertaContrato(
                    clubeProximaTemporada,
                    idade,
                    idadeLimite,
                    temporada,
                    historico,
                  )
                : null;
            anosContratoRestantes = Math.max(
              1,
              Number(oferta?.anosContrato) || 1,
            );
            salarioAtual = Math.max(
              0,
              Number(oferta?.salarioProposto) || salarioAtual,
            );
            carreira.clube = clubeId;
            carreira.subiuProfissional =
              carreira.subiuProfissional || clubeProximaTemporada.tipo !== "base";
          }
        }
        salvarMarcador();
        await cederTempoAoNavegador();
      }

      delete carreira.simulacaoCarreiraPendente;
      if (typeof salvarCarreiraAtual === "function")
        salvarCarreiraAtual(carreira);
      ocultarCarregamento();
      const carreiraConcluida = !!temporadaFinal;
      const historicoDaCarreira = obterHistoricoCarreira(carreira);
      if (
        carreiraConcluida &&
        temporadaFinal &&
        typeof mostrarResumoFinal === "function"
      ) {
        mostrarResumoFinal(
          carreira.nome || temporadaFinal.nome,
          carreira.idadeLimite || idadeLimite,
          temporadaFinal.ano,
          historicoDaCarreira,
          temporadaFinal.posicao,
        );
        mostrarDesempenhoTemporada(temporadaFinal);
        abrirModalFimCarreira();
      }
      atualizarCampoAnoInicial(carreira, historicoDaCarreira);
      informar(
        `Fim da carreira simulada até ${temporadaFinal?.idade || idade} anos. O Histórico contém o resumo de cada temporada.`,
      );
    } catch (erro) {
      console.error("Falha ao simular o fim da carreira:", erro);
      informar(
        `Não foi possível concluir a simulação da carreira: ${erro.message || erro}`,
        true,
      );
    } finally {
      ocultarCarregamento();
      simulandoCarreira = false;
      renderizar();
    }
  }

  function criarCarreiraTesteRapida(opcoes = {}) {
    const {
      nome = "Dev Tester",
      idade = 18,
      posicao = "CA",
      nacionalidade = "brasil",
      clubeId = "flamengo",
      idadeLimite = 40,
      anosContrato = 3,
    } = opcoes;

    try {
      localStorage.removeItem(KEY);
    } catch (erro) {
      console.error(
        "[FootMain] Não foi possível limpar o progresso salvo da carreira de teste:",
        erro,
      );
    }

    const clube = clubesDisponiveis().find((c) => c.id === clubeId);
    if (!clube) throw new Error("Clube inválido: " + clubeId);

    // Carreira
    const carreira =
      typeof obterCarreiraAtual === "function" ? obterCarreiraAtual() : {};
    carreira.id =
      typeof gerarIdRanking === "function"
        ? gerarIdRanking()
        : `dev-${Date.now()}`;
    carreira.nome = nome;
    carreira.posicaoDetalhe = posicao;
    carreira.posicao = POSICOES_CAMPO[posicao]?.nome || posicao;
    carreira.posicaoInicial = posicao;
    carreira.posicaoAtual = posicao;
    carreira.historicoPosicoes = [];
    carreira.familiaridadePosicoes = { [posicao]: 100 };
    carreira.familiaridadePosicao = 100;
    carreira.nacionalidade = nacionalidade;
    carreira.clube = clubeId;
    carreira.idadeLimite = idadeLimite;
    carreira.anosContratoRestantes = anosContrato;
    carreira.rompimentosContratoUsados = 0;
    carreira.salarioAtual = 500000;
    carreira.saldo = 0;
    carreira.patrimonio = normalizarPatrimonioCarreira(null);
    carreira.ofertasExtras = 0;
    carreira.aposentadoriaSelecao = false;
    carreira.aposentadoriaVoluntaria = false;
    carreira.clubeQualificado = "";
    carreira.competicoesQualificadas = [];
    delete carreira.potencial;
    if (typeof salvarCarreiraAtual === "function")
      salvarCarreiraAtual(carreira);

    // Histórico desta carreira: limpo. Outras carreiras preservadas.
    const historicoAtual =
      typeof lerHistorico === "function" ? lerHistorico() : [];
    const outrosHistoricos = historicoAtual.filter(
      (t) => t.carreiraId !== carreira.id,
    );
    if (typeof salvarHistorico === "function")
      salvarHistorico(outrosHistoricos);

    // Estado direto, sem modais
    const times =
      clube.tipo === "base"
        ? obterClubesCopinhaDaNacionalidade(nacionalidade)
        : clubesDisponiveis().filter((c) => c.liga === clube.liga);
    const ano = typeof ANO_INICIAL !== "undefined" ? ANO_INICIAL : 2026;
    const tabela = times.map((t) => ({
      id: t.id,
      nome: t.nome,
      forca: forcaClube(t),
      j: 0,
      v: 0,
      e: 0,
      d: 0,
      gp: 0,
      gc: 0,
      pts: 0,
    }));
    const rodadas = gerarRodadasLiga(times);
    const perfil = { overall: 65, idade, nacionalidade, posicao };
    const partidas = montarCalendarioTemporada(
      times,
      clube,
      rodadas,
      ano,
      carreira,
      outrosHistoricos,
      perfil,
    );
    const gruposCopinha =
      partidas.find((partida) => partida.gruposCopinha)?.gruposCopinha || null;
    partidas.forEach((partida, indice) => {
      partida.numero = indice + 1;
    });

    estado = {
      versao: 4,
      integrado: true,
      carreiraId: carreira.id,
      nome,
      posicao,
      nacionalidade,
      overall: 65,
      atributos: null,
      idade,
      idadeLimite,
      ano,
      clubeId,
      liga: clube.liga,
      rodada: 0,
      rodadas,
      partidas,
      tabela,
      copinha: gruposCopinha
        ? {
            torneioId: `copinha:${nacionalidade}:${ano}`,
            grupos: gruposCopinha,
            chave: null,
          }
        : null,
      disponibilidade: disponibilidadeInicial(0),
      desempenhoPosicional: desempenhoPosicionalInicial(),
      estatisticas: {
        jogos: 0,
        partidasCompletas: 0,
        gols: 0,
        assistencias: 0,
        jogosClube: 0,
        golsClube: 0,
        assistenciasClube: 0,
        jogosSelecao: 0,
        golsSelecao: 0,
        assistenciasSelecao: 0,
        jogosSelecaoPorCompeticao: {},
        golsSelecaoPorCompeticao: {},
        convocado: partidas.some((p) => p.tipo === "selecao"),
        amarelos: 0,
        vermelhos: 0,
        motm: 0,
        vitorias: 0,
        empates: 0,
        derrotas: 0,
        driblesCompletos: 0,
        desarmes: 0,
        defesas: 0,
        jogadasCriadas: 0,
      },
      eventos: [],
      competicoes: {},
      trofeusClube: [],
      trofeusSelecao: [],
      trofeusColetivos: [],
      trofeusIndividuais: [],
      ultima: null,
      feed: [],
      salvaOficialmente: false,
    };
    prepararElencosLiga();
    salvar();
    renderizar();

    // Preenche o formulário para bater com o estado
    const nomeInput = document.getElementById("nome");
    const idadeInput = document.getElementById("idade");
    const idadeLimiteInput = document.getElementById("idade-limite");
    const nacionalidadeInput = document.getElementById("nacionalidade");
    if (nomeInput) nomeInput.value = nome;
    if (idadeInput) idadeInput.value = idade;
    if (idadeLimiteInput) idadeLimiteInput.value = idadeLimite;
    if (nacionalidadeInput) nacionalidadeInput.value = nacionalidade;
    const radio = document.querySelector(`input[name="posicao"]#${posicao}`);
    if (radio) radio.checked = true;

    return {
      ok: true,
      clube: clube.nome,
      liga: clube.liga,
      partidas: partidas.length,
    };
  }

  let modoPosicaoProfissional = "escolher";
  let contextoPosicaoProfissional = "clube";
  let modalTitularPosicao = null;

  function obterPosicoesDaFormacao(formacao) {
    return [...new Set((formacao?.posicoes || []).map((posicao) =>
      String(posicao || "").toUpperCase(),
    ).filter((posicao) => POSICOES_ELENCO_LIGA.includes(posicao)))];
  }

  function fecharModalTitularPosicao() {
    modalTitularPosicao?.remove();
    modalTitularPosicao = null;
  }

  function obterCodigoBandeira(nacionalidade) {
    const mapa = {
      brasil: "br", argentina: "ar", portugal: "pt", espanha: "es",
      franca: "fr", alemanha: "de", inglaterra: "gb", italia: "it",
      holanda: "nl", belgica: "be", croacia: "hr", marrocos: "ma",
      colombia: "co", uruguai: "uy", suica: "ch", japao: "jp",
      senegal: "sn", ira: "ir", mexico: "mx", estadosUnidos: "us",
      noruega: "no", dinamarca: "dk", austria: "at", equador: "ec",
      chile: "cl", canada: "ca", coreiaDoSul: "kr", arabiaSaudita: "sa",
      egito: "eg", africaDoSul: "za", australia: "au", novaZelandia: "nz",
      nigeria: "ng", argelia: "dz", costaDoMarfim: "ci", tunisia: "tn",
      camaroes: "cm", gana: "gh", mali: "ml", burkinaFaso: "bf",
      rdCongo: "cd", caboVerde: "cv", guine: "gn", zambia: "zm",
      catar: "qa", paraguai: "py", venezuela: "ve", peru: "pe",
      bolivia: "bo", russia: "ru", ucrania: "ua", polonia: "pl",
      escocia: "gb-sct", paisDeGales: "gb-wls", irlanda: "ie",
      coreiaDoNorte: "kp", china: "cn", india: "in", turquia: "tr",
    };
    return mapa[String(nacionalidade || "").trim()] || "";
  }

  function renderizarBandeira(nacionalidade, classe = "titular-bandeira") {
    const codigo = obterCodigoBandeira(nacionalidade);
    if (!codigo) return "";
    const nome = escapar(obterNomeNacionalidade(nacionalidade));
    return `<img class="${classe}" src="https://flagcdn.com/w40/${escapar(codigo)}.png" alt="${nome}" title="${nome}" onerror="this.hidden=true">`;
  }

  function obterNomeNacionalidade(nacionalidade) {
    const selecao = (typeof SELECOES !== "undefined" ? SELECOES : []).find(
      (item) => item.id === nacionalidade,
    );
    return selecao?.nome || nacionalidade || "";
  }

  function obterNacionalidadeJogador(jogador, contexto = "") {
    const direto = String(jogador?.nacionalidade || jogador?.nacao || "").trim();
    if (direto) return direto;
    const selecoes = Array.isArray(jogador?.selecao) ? jogador.selecao : [];
    const ativa = selecoes.find((item) =>
      item?.selecao &&
      (!estado?.ano ||
        (Number(estado.ano) >= Number(item.inicio) &&
          Number(estado.ano) <= Number(item.fim))),
    ) || selecoes.find((item) => item?.selecao);
    if (ativa?.selecao) return ativa.selecao;
    if (jogador?.usuario || contexto === "selecao") {
      return String(estado?.nacionalidade || "").trim();
    }
    return "";
  }

  function obterNacionalidadeDoClube(clubeId) {
    const clube = typeof obterClube === "function" ? obterClube(clubeId) : null;
    const liga = String(clube?.liga || "").toLowerCase();
    if (liga.includes("premier")) return "inglaterra";
    if (liga.includes("la liga")) return "espanha";
    if (liga.includes("serie a")) return "italia";
    if (liga.includes("bundesliga")) return "alemanha";
    if (liga.includes("ligue")) return "franca";
    if (liga.includes("brasil")) return "brasil";
    if (liga.includes("argent") || liga.includes("superliga")) return "argentina";
    if (liga.includes("portugal") || liga.includes("primeira")) return "portugal";
    if (liga.includes("eredivisie")) return "holanda";
    if (liga.includes("mls") || liga.includes("estados unidos")) return "estadosUnidos";
    if (liga.includes("arabia") || liga.includes("saud")) return "arabiaSaudita";
    if (liga.includes("turquia")) return "turquia";
    return "";
  }

  function abrirModalTitularPosicao(elemento, jogador, posicaoTatica, contexto = "") {
    fecharModalTitularPosicao();
    if (!jogador) return;
    const nacionalidade =
      obterNacionalidadeJogador(jogador, contexto) ||
      (contexto === "clube" ? obterNacionalidadeDoClube(estado?.clubeId) : "");
    const nomeNacionalidade = obterNomeNacionalidade(nacionalidade);
    const posicaoOriginal = String(jogador.posicao || posicaoTatica || "-").toUpperCase();
    const overall = obterOverallExibidoElenco(jogador);
    const dadosAtributos = obterAtributosParaModal(
      jogador,
      posicaoOriginal,
      overall,
    );
    const radar =
      typeof gerarRadarAtributos === "function"
        ? gerarRadarAtributos(dadosAtributos.atributos).replace(
            "Temporada atual",
            dadosAtributos.estimado ? "Perfil estimado" : "Atributos atuais",
          )
        : '<p class="atributos-vazio">Gráfico de atributos indisponível.</p>';
    modalTitularPosicao = document.createElement("div");
    modalTitularPosicao.className = "modal-titular-posicao";
    modalTitularPosicao.setAttribute("role", "dialog");
    modalTitularPosicao.setAttribute("aria-label", `Informações de ${jogador.nome || "jogador"}`);
    modalTitularPosicao.innerHTML =
      `<div class="modal-titular__identidade"><strong title="${escapar(jogador.nome || "Jogador")}">${escapar(jogador.nome || "Jogador")}</strong><span class="modal-titular__selecao">${renderizarBandeira(nacionalidade, "modal-bandeira")}${escapar(nomeNacionalidade || "-")}</span><span class="modal-titular__posicao">- ${escapar(posicaoOriginal)}</span></div>` +
      `<div class="modal-titular__divisor" aria-hidden="true"></div>` +
      `<div class="modal-titular__overall"><span>Overall</span><strong>${overall}</strong></div>` +
      `<div class="modal-titular__divisor" aria-hidden="true"></div>` +
      `<div class="modal-titular__atributos">${radar}${dadosAtributos.estimado ? '<small class="modal-titular__estimativa">Atributos estimados a partir do overall e da posição.</small>' : ""}</div>`;
    document.body.appendChild(modalTitularPosicao);
    const rect = elemento.getBoundingClientRect();
    const largura = modalTitularPosicao.offsetWidth;
    const altura = modalTitularPosicao.offsetHeight;
    let esquerda = rect.left + rect.width / 2 - largura / 2;
    let topo = rect.top - altura - 8;
    if (topo < 8) topo = rect.bottom + 8;
    esquerda = Math.max(8, Math.min(window.innerWidth - largura - 8, esquerda));
    topo = Math.max(8, Math.min(window.innerHeight - altura - 8, topo));
    modalTitularPosicao.style.left = `${Math.round(esquerda)}px`;
    modalTitularPosicao.style.top = `${Math.round(topo)}px`;
  }

  function distribuirPosicoesEmLinhas(formacao) {
    const posicoes = formacao?.posicoes?.slice() || ["GOL", "LE", "ZCE", "ZCD", "LD", "ME", "MC", "MD", "PE", "CA", "PD"];
    const goleiros = posicoes.filter((posicao) => posicao === "GOL");
    const defesas = posicoes.filter((posicao) => ["LE", "LD", "ZCE", "ZCD"].includes(posicao));
    const meio = posicoes.filter((posicao) => ["ME", "MC", "MD"].includes(posicao));
    const ataque = posicoes.filter((posicao) => ["PE", "PD", "CA"].includes(posicao));
    return [ataque, meio, defesas, goleiros].filter((linha) => linha.length);
  }

  function renderizarCampoPosicoes(formacao, contexto, modo) {
    const campo = document.querySelector("#posi .campo-futebol");
    if (!campo) return;
    fecharModalTitularPosicao();
    const disponiveis = obterPosicoesDaFormacao(formacao);
    const carreira = typeof obterCarreiraAtual === "function" ? obterCarreiraAtual() : {};
    const posicaoAtual = contexto === "selecao"
      ? String(carreira.posicaoSelecao || estado?.posicaoSelecao || estado?.posicao || carreira.posicaoAtual || "CA").toUpperCase()
      : String(carreira.posicaoClube || estado?.posicaoClube || estado?.posicao || carreira.posicaoAtual || "CA").toUpperCase();
    const linhas = distribuirPosicoesEmLinhas(formacao);
    const vagasVistasPorPosicao = new Map();
    const linhasHtml = linhas.map((linha, indiceLinha) => {
      const classe = ["linha-atacantes", "linha-meio", "linha-defesa", "linha-goleiro"][indiceLinha] || "";
      const botoes = linha.map((posicao, indicePosicao) => {
        const chave = `${contexto}-${posicao}-${indicePosicao}-${indiceLinha}`;
        if (modo === "escalacoes") {
          let vaga = null;
          if (contexto === "clube") {
            const elenco = estado?.elencosLiga?.[estado.clubeId] || [];
            if (elenco.length) {
              const vagas = obterEscalacaoTatica(elenco, estado.clubeId).escalacao
                .filter((item) => item.posicaoTatica === posicao);
              const indiceVaga = vagasVistasPorPosicao.get(posicao) || 0;
              vagasVistasPorPosicao.set(posicao, indiceVaga + 1);
              vaga = vagas[indiceVaga] || null;
            }
          } else {
            const selecao = (typeof SELECOES !== "undefined" ? SELECOES : []).find((item) => item.id === estado?.nacionalidade);
            if (selecao) {
              const usuario = {
                id: `usuario:${estado?.carreiraId || "carreira"}`,
                nome: estado?.nome || carreira.nome || "Jogador",
                posicao: posicaoAtual,
                nacionalidade: estado?.nacionalidade || "",
                jogos: Number(estado?.estatisticas?.jogosSelecao) || 0,
                gols: Number(estado?.estatisticas?.golsSelecao) || 0,
                assistencias: Number(estado?.estatisticas?.assistenciasSelecao) || 0,
                pesoRanking: Math.max(1, (Number(estado?.overall) || 50) / 10),
                usuario: true,
              };
              const elenco = obterJogadoresReaisDaSelecao(selecao.id, estado?.ano, usuario);
              const candidatos = elenco.filter((jogador) =>
                String(jogador.posicao).toUpperCase() === posicao,
              );
              const indiceVaga = vagasVistasPorPosicao.get(posicao) || 0;
              vagasVistasPorPosicao.set(posicao, indiceVaga + 1);
              vaga = {
                jogador: candidatos[indiceVaga] || null,
                posicaoTatica: posicao,
              };
            }
          }
          const jogador = vaga?.jogador;
          const posicaoOriginal = String(
            jogador?.posicao || posicao,
          ).toUpperCase();
          const nacionalidadeJogador =
            obterNacionalidadeJogador(jogador, contexto) ||
            (contexto === "clube" ? obterNacionalidadeDoClube(estado?.clubeId) : "");
          const bandeira = renderizarBandeira(nacionalidadeJogador);
          return `<button type="button" class="jogador-campo titular-completo" data-titular-posicao="${escapar(posicao)}" data-titular-id="${escapar(jogador?.id || "")}" title="${jogador ? escapar(jogador.nome) : posicao}"><span class="titular-posicao-bandeira">${escapar(posicaoOriginal)}${bandeira}</span></button>`;
        }
        const indisponivel = !disponiveis.includes(posicao);
        const selecionada = posicaoAtual === posicao;
        return `<label class="jogador-campo ${indisponivel ? "posicao-indisponivel" : ""}" title="${indisponivel ? "Posição indisponível nesta formação" : posicao}"><input type="radio" name="posicao-profissional-${contexto}" id="${chave}" value="${posicao}" ${indisponivel ? "disabled" : ""} ${selecionada ? "checked" : ""}><span>${escapar(posicao)}</span></label>`;
      }).join("");
      return `<div class="linha-campo ${classe}">${botoes}</div>`;
    }).join("");
    campo.innerHTML = linhasHtml;
    campo.dataset.modoPosicao = "profissional";
    campo.dataset.formacao = String(formacao?.nome || "").trim();
    campo.setAttribute("aria-label", `Campo de futebol, formação ${formacao?.nome || "4-3-3"}`);
    if (modo === "escolher") {
      const texto = $("posicao-selecionada");
      if (texto) {
        texto.textContent = `${contexto === "clube" ? "Clube" : "Seleção"}: ${posicaoAtual} · ${POSICOES_CAMPO?.[posicaoAtual]?.nome || posicaoAtual}`;
      }
    }
  }

  function posicaoPreferidaCarreira(carreira) {
    const dados =
      carreira ||
      (typeof obterCarreiraAtual === "function" ? obterCarreiraAtual() : {});
    const temporadas =
      typeof obterTemporadasDaCarreira === "function"
        ? obterTemporadasDaCarreira(dados)
        : [];
    if (carreiraEncerrada(dados, temporadas)) return "";
    const emAndamento = !!estado || temporadas.length > 0;
    const escolhida = dados.ultimaPosicaoEscolhida
      ? normalizarPosicaoDetalhada(dados.ultimaPosicaoEscolhida)
      : "";
    const bruta =
      escolhida ||
      (emAndamento
        ? dados.posicaoAtual || dados.posicaoDetalhe || dados.posicaoClube
        : "");
    return bruta ? normalizarPosicaoDetalhada(bruta) : "";
  }

  function salvarUltimaPosicaoEscolhida(posicao) {
    if (!posicao) return;
    const chave = normalizarPosicaoDetalhada(posicao);
    if (!chave) return;
    const carreira =
      typeof obterCarreiraAtual === "function" ? obterCarreiraAtual() : {};
    if (String(carreira.ultimaPosicaoEscolhida || "") === chave) return;
    carreira.ultimaPosicaoEscolhida = chave;
    if (typeof salvarCarreiraAtual === "function")
      salvarCarreiraAtual(carreira);
  }

  function aplicarPosicaoPreferidaNoCampo() {
    const campo = document.querySelector("#posi .campo-futebol");
    if (!campo || campo.querySelector('input[name="posicao"]:checked')) return;
    const posicao = posicaoPreferidaCarreira();
    const radio = posicao
      ? campo.querySelector(`input[name="posicao"]#${posicao}`)
      : null;
    if (radio) radio.checked = true;
  }

  function atualizarPosicaoProfissional(contexto, posicao) {
    if (!estado || !POSICOES_ELENCO_LIGA.includes(posicao)) return;
    const carreira = typeof obterCarreiraAtual === "function" ? obterCarreiraAtual() : {};
    if (contexto === "clube") {
      estado.posicaoClube = posicao;
      estado.posicao = posicao;
      carreira.posicaoClube = posicao;
      carreira.posicaoAtual = posicao;
      carreira.posicaoDetalhe = posicao;
      carreira.ultimaPosicaoEscolhida = posicao;
      carreira.posicao = POSICOES_CAMPO?.[posicao]?.nome || posicao;
    } else {
      estado.posicaoSelecao = posicao;
      carreira.posicaoSelecao = posicao;
    }
    if (typeof salvarCarreiraAtual === "function") salvarCarreiraAtual(carreira);
    salvar();
    const texto = $("posicao-selecionada");
    if (texto) texto.textContent = `${contexto === "clube" ? "Clube" : "Seleção"}: ${posicao} · ${POSICOES_CAMPO?.[posicao]?.nome || posicao}`;
  }

  function configurarInterfaceProfissionalPosicoes() {
    if (!document.__footmainModalTitularConfigurado) {
      document.__footmainModalTitularConfigurado = true;
      document.addEventListener("pointerdown", fecharModalTitularPosicao, true);
      document.addEventListener("click", fecharModalTitularPosicao, true);
      document.addEventListener("wheel", fecharModalTitularPosicao, true);
      document.addEventListener("keydown", fecharModalTitularPosicao, true);
    }
    const controles = $("filtros-profissionais-posicao");
    const secundarios = $("filtros-profissionais-secundarios");
    const campo = document.querySelector("#posi .campo-futebol");
    const posi = $("posi");
    if (!controles || !secundarios || !campo || !posi) return;
    if (!window.__footmainCampoBaseHtml) {
      window.__footmainCampoBaseHtml = campo.innerHTML;
    }
    const profissional = !!estado && titularidadeProfissionalAtiva(estado.clubeId);
    if (!profissional) {
      controles.hidden = true;
      if (campo.dataset.modoPosicao !== "base") {
        campo.innerHTML = window.__footmainCampoBaseHtml;
        campo.dataset.modoPosicao = "base";
        campo.onclick = null;
        campo.setAttribute("aria-label", "Campo de futebol, formação 4-3-3");
        aplicarPosicaoPreferidaNoCampo();
      }
      fecharModalTitularPosicao();
      return;
    }
    controles.hidden = false;
    const carreira = typeof obterCarreiraAtual === "function" ? obterCarreiraAtual() : {};
    const posicaoClube = String(carreira.posicaoClube || estado.posicaoClube || estado.posicao || carreira.posicaoAtual || "CA").toUpperCase();
    const posicaoSelecao = String(carreira.posicaoSelecao || estado.posicaoSelecao || posicaoClube).toUpperCase();
    estado.posicaoClube = posicaoClube;
    estado.posicaoSelecao = posicaoSelecao;
    carreira.posicaoClube ||= posicaoClube;
    carreira.posicaoSelecao ||= posicaoSelecao;
    if (typeof salvarCarreiraAtual === "function") salvarCarreiraAtual(carreira);

    const renderSecundarios = () => {
      const nomes = modoPosicaoProfissional === "escolher"
        ? [["clube", "Clube"], ["selecao", "Seleção"]]
        : [["clube", "Clube"], ["selecao", "Seleção"]];
      secundarios.innerHTML = nomes.map(([valor, texto]) =>
        `<button type="button" class="${contextoPosicaoProfissional === valor ? "is-active" : ""}" data-contexto-posicao="${valor}" aria-pressed="${contextoPosicaoProfissional === valor}">${texto}</button>`,
      ).join("");
    };
    renderSecundarios();

    const escolher = controles.querySelector('[data-modo-posicao="escolher"]');
    const escalacoes = controles.querySelector('[data-modo-posicao="escalacoes"]');
    if (escolher) escolher.onclick = () => {
      modoPosicaoProfissional = "escolher";
      controles.querySelectorAll("[data-modo-posicao]").forEach((botao) => {
        const ativo = botao === escolher;
        botao.classList.toggle("is-active", ativo);
        botao.setAttribute("aria-pressed", String(ativo));
      });
      renderSecundarios();
      configurarInterfaceProfissionalPosicoes();
    };
    if (escalacoes) escalacoes.onclick = () => {
      modoPosicaoProfissional = "escalacoes";
      controles.querySelectorAll("[data-modo-posicao]").forEach((botao) => {
        const ativo = botao === escalacoes;
        botao.classList.toggle("is-active", ativo);
        botao.setAttribute("aria-pressed", String(ativo));
      });
      renderSecundarios();
      configurarInterfaceProfissionalPosicoes();
    };
    secundarios.onclick = (evento) => {
      const botao = evento.target.closest("[data-contexto-posicao]");
      if (!botao) return;
      contextoPosicaoProfissional = botao.dataset.contextoPosicao;
      fecharModalTitularPosicao();
      secundarios.querySelectorAll("[data-contexto-posicao]").forEach((item) => {
        const ativo = item === botao;
        item.classList.toggle("is-active", ativo);
        item.setAttribute("aria-pressed", String(ativo));
      });
      configurarInterfaceProfissionalPosicoes();
    };
    campo.onclick = (evento) => {
      const titulo = evento.target.closest("[data-titular-posicao]");
      if (titulo) {
        if (!estado) return;
        let jogador = null;
        if (contextoPosicaoProfissional === "clube") {
          const elenco = estado.elencosLiga?.[estado.clubeId] || [];
          const jogadorId = String(titulo.dataset.titularId || "");
          jogador = jogadorId
            ? obterEscalacaoTatica(elenco, estado.clubeId).escalacao.find(
                (vaga) => String(vaga.jogador?.id || "") === jogadorId,
              )?.jogador || null
            : null;
        } else {
          const selecao = (typeof SELECOES !== "undefined" ? SELECOES : []).find((item) => item.id === estado.nacionalidade);
          if (selecao) {
            const elenco = obterJogadoresReaisDaSelecao(selecao.id, estado.ano, {
              id: `usuario:${estado.carreiraId}`,
              nome: estado.nome,
              posicao: posicaoSelecao,
              nacionalidade: estado.nacionalidade || "",
              jogos: Number(estado.estatisticas?.jogosSelecao) || 0,
              gols: Number(estado.estatisticas?.golsSelecao) || 0,
              assistencias: Number(estado.estatisticas?.assistenciasSelecao) || 0,
              pesoRanking: Math.max(1, Number(estado.overall) / 10),
              usuario: true,
            });
            const jogadorId = String(titulo.dataset.titularId || "");
            jogador = jogadorId
              ? elenco.find((item) => String(item.id) === jogadorId) || null
              : null;
          }
        }
        abrirModalTitularPosicao(
          titulo,
          jogador,
          titulo.dataset.titularPosicao,
          contextoPosicaoProfissional,
        );
        return;
      }
      const radio = evento.target.closest('input[name^="posicao-profissional-"]');
      if (!radio || radio.disabled) return;
      atualizarPosicaoProfissional(contextoPosicaoProfissional, radio.value);
      configurarInterfaceProfissionalPosicoes();
    };

    let formacao;
    if (modoPosicaoProfissional === "escalacoes" && contextoPosicaoProfissional === "selecao") {
      formacao = { nome: "4-3-3", posicoes: ["GOL", "LE", "ZCE", "ZCD", "LD", "ME", "MC", "MD", "PE", "CA", "PD"] };
    } else if (contextoPosicaoProfissional === "selecao") {
      formacao = !estado.nacionalidade
        ? null
        : { nome: "4-3-3", posicoes: ["GOL", "LE", "ZCE", "ZCD", "LD", "ME", "MC", "MD", "PE", "CA", "PD"] };
    } else {
      prepararElencosLiga([estado.clubeId]);
      const elenco = estado.elencosLiga?.[estado.clubeId] || [];
      formacao = obterEscalacaoTatica(elenco, estado.clubeId).formacao;
    }
    if (!formacao) {
      campo.innerHTML = '<p class="campo-instrucao">Nenhuma seleção ou formação associada está disponível.</p>';
      return;
    }
    renderizarCampoPosicoes(formacao, contextoPosicaoProfissional, modoPosicaoProfissional);
  }

  function inicializar() {
    carregar();
    configurarInterfaceProfissionalPosicoes();
    const campoAnoInicial = $("ano-inicial-carreira");
    if (campoAnoInicial) {
      const anoConfigurado =
        typeof getConfig === "function"
          ? Number(getConfig()?.geral?.anoInicial)
          : Number(typeof ANO_INICIAL !== "undefined" ? ANO_INICIAL : 2026);
      campoAnoInicial.min = "2000";
      campoAnoInicial.max = "2050";
      campoAnoInicial.value = String(limitarAnoInicial(anoConfigurado));
      campoAnoInicial.addEventListener("change", () => {
        campoAnoInicial.value = String(
          limitarAnoInicial(campoAnoInicial.value, anoConfigurado),
        );
      });
    }
    if (estado) {
      prepararElencosLiga();
      salvar();
    }
    const carreira =
      typeof obterCarreiraAtual === "function" ? obterCarreiraAtual() : {};
    const historicoCarreira = obterHistoricoCarreira(carreira);
    const temCarreiraSalva = historicoCarreira.length > 0;
    atualizarCampoAnoInicial(carreira, historicoCarreira);
    if (temCarreiraSalva || estado) {
      $("nome").value = estado?.nome || carreira.nome || "";
      const idadeProximaTemporada =
        Number(historicoCarreira[historicoCarreira.length - 1]?.idade) + 1;
      $("idade").value =
        estado && !estado.salvaOficialmente
          ? estado.idade
          : carreiraEncerrada(carreira, historicoCarreira)
            ? 18
            : idadeProximaTemporada || estado?.idade || 18;
      $("idade-limite").value = Math.min(50, Number(carreira.idadeLimite) || 40);
      $("nacionalidade").value =
        estado?.nacionalidade || carreira.nacionalidade || "";
    }
    const posicao =
      estado?.posicao ||
      carreira.ultimaPosicaoEscolhida ||
      carreira.posicaoDetalhe ||
      carreira.posicaoAtual ||
      carreira.posicaoClube;
    const radio = POSICOES_CAMPO[posicao]
      ? document.querySelector(`input[name="posicao"]#${posicao}`)
      : null;
    if (radio) {
      radio.checked = true;
      radio.dispatchEvent(new Event("change", { bubbles: true }));
    }
    const jogadorRealInicial =
      carreira.realPlayer && typeof carreira.realPlayer === "object"
        ? carreira.realPlayer
        : null;
    if (jogadorRealInicial) {
      const anoInicioReal = Math.floor(Number(jogadorRealInicial.anoInicio));
      const idadeInicioReal = Math.max(
        16,
        anoInicioReal -
          Math.floor(Number(jogadorRealInicial.anoNascimento)),
      );
      if ($("nome")) $("nome").value = jogadorRealInicial.nome || carreira.nome || "";
      if ($("idade")) $("idade").value = idadeInicioReal;
      if ($("idade-limite"))
        $("idade-limite").value = Math.min(
          50,
          Math.max(
            1,
            Math.floor(Number(jogadorRealInicial.idadeLimite)) || 40,
          ),
        );
      const campoAnoReal = $("ano-inicial-carreira");
      if (campoAnoReal && Number.isFinite(anoInicioReal)) {
        campoAnoReal.value = String(anoInicioReal);
        campoAnoReal.min = String(Math.min(2000, anoInicioReal));
      }
      if ($("nacionalidade"))
        $("nacionalidade").value = jogadorRealInicial.nacionalidade || "";
      const codigoPosicaoReal =
        typeof mapearPosicaoJogadorReal === "function"
          ? mapearPosicaoJogadorReal(jogadorRealInicial.posicao)
          : "";
      if (codigoPosicaoReal) {
        const radioReal = document.querySelector(
          `input[name="posicao"]#${codigoPosicaoReal}`,
        );
        if (radioReal) {
          radioReal.checked = true;
          radioReal.dispatchEvent(new Event("change", { bubbles: true }));
        }
      }
      [
        "nome",
        "idade",
        "ano-inicial-carreira",
        "idade-limite",
        "nacionalidade",
        "filtro-regiao-nacionalidade",
      ].forEach((id) => {
        const campo = $(id);
        if (campo) campo.disabled = true;
      });
      const botaoClubeAlvo = $("clube-alvo");
      if (botaoClubeAlvo) botaoClubeAlvo.disabled = true;
      document
        .querySelectorAll('input[name="posicao"]')
        .forEach((radio) => {
          radio.disabled = true;
        });
    }
    document.querySelector("#posi")?.addEventListener("change", (evento) => {
      const radio = evento.target.closest('input[name="posicao"]');
      if (radio?.checked) salvarUltimaPosicaoEscolhida(radio.id);
    });
    configurarDecisoesPartida();
    ["jja-tabela", "jja-calendario"].forEach((id) => {
      const painel = $(id)?.closest("details");
      painel?.addEventListener("toggle", () => {
        if (painel.open) renderizar();
      });
    });
    $("jja-calendario")?.addEventListener("click", (evento) => {
      const botao = evento.target.closest("[data-calendario-passo]");
      if (!botao || botao.disabled) return;
      const calendario = $("jja-calendario");
      calendario.dataset.mes = String(
        Number(calendario.dataset.mes) + Number(botao.dataset.calendarioPasso),
      );
      renderizar();
    });
    // jja-patrimonio agora é painel de aba (sem toggle).
    $("jja-patrimonio-lista")?.addEventListener("click", (evento) => {
      const botao = evento.target.closest("[data-patrimonio-servico]");
      if (!botao || botao.disabled) return;
      contratarServicoPatrimonio(botao.dataset.patrimonioServico);
    });
    $("jja-empresario")?.addEventListener("click", (evento) => {
      const renovar = evento.target.closest("[data-empresario-renovar]");
      if (renovar && !renovar.disabled) {
        renovarEmpresario();
        return;
      }
      const contratar = evento.target.closest("[data-empresario-contratar]");
      if (contratar && !contratar.disabled) {
        contratarEmpresario(contratar.dataset.empresarioContratar);
      }
    });
    $("jja-patrimonio-lista")?.addEventListener("change", (evento) => {
      const seletor = evento.target.closest("[data-treino-atributo]");
      if (!seletor) return;
      const carreira =
        typeof obterCarreiraAtual === "function" ? obterCarreiraAtual() : {};
      carreira.treinoFocado =
        typeof ATRIBUTOS_NOMES === "object" && ATRIBUTOS_NOMES[seletor.value]
          ? seletor.value
          : "";
      if (typeof salvarCarreiraAtual === "function")
        salvarCarreiraAtual(carreira);
      informar(
        `Treino focado: ${ATRIBUTOS_NOMES[carreira.treinoFocado] || "nenhum"}.`,
      );
    });
    // abas jja (partidas/desempenho/elencos/patrimonio)
    function ativarAbaJja(nome) {
      const abas = document.querySelectorAll('[data-jja-aba]');
      const paineis = document.querySelectorAll('.jja-aba-painel[data-jja-painel]');
      abas.forEach((aba) => {
        const ativa = aba.dataset.jjaAba === nome;
        aba.classList.toggle('is-active', ativa);
        aba.setAttribute('aria-pressed', String(ativa));
      });
      paineis.forEach((painel) => {
        const ativo = painel.dataset.jjaPainel === nome;
        painel.hidden = !ativo;
        painel.classList.toggle('is-active', ativo);
        if (ativo) {
          painel.style.animation = 'none';
          // reflow
          void painel.offsetHeight;
          painel.style.animation = '';
        }
      });
      if (nome === 'patrimonio') renderizarPatrimonio();
      if (nome === 'elencos') { renderizarElencos(); renderizarRankingLiga(); }
      if (nome === 'partidas') renderizar();
      try { localStorage.setItem('footmain_jja_aba', nome); } catch {}
    }
    document.querySelectorAll('[data-jja-aba]').forEach((aba) => {
      aba.addEventListener('click', () => ativarAbaJja(aba.dataset.jjaAba));
    });
    window.__ativarAbaJja = ativarAbaJja;
    const abaInicial = (() => { try { return localStorage.getItem('footmain_jja_aba') || 'partidas'; } catch { return 'partidas'; } })();
    ativarAbaJja(['partidas','desempenho','elencos','patrimonio'].includes(abaInicial) ? abaInicial : 'partidas');
    $("jja-elencos")?.addEventListener("click", (evento) => {
      const pedirCamisa = evento.target.closest("[data-pedir-camisa]");
      if (pedirCamisa) {
        if (!pedirCamisa.disabled) pedirCamisaElenco(pedirCamisa.dataset.pedirCamisa);
        return;
      }
      const botao = evento.target.closest("[data-elenco-tipo]");
      if (!botao) return;
      $("jja-elencos")
        .querySelectorAll("[data-elenco-tipo]")
        .forEach((item) => {
          const selecionado = item === botao;
          item.classList.toggle("is-active", selecionado);
          item.setAttribute("aria-pressed", String(selecionado));
        });
      renderizarElencos();
    });
    $("jja-ranking-liga")?.addEventListener("click", (evento) => {
      const botao = evento.target.closest("[data-ranking-metrica]");
      if (!botao) return;
      $("jja-ranking-liga")
        .querySelectorAll("[data-ranking-metrica]")
        .forEach((item) => {
          const selecionado = item === botao;
          item.classList.toggle("is-active", selecionado);
          item.setAttribute("aria-pressed", String(selecionado));
        });
      renderizarRankingLiga();
    });
    $("jja-ranking-competicao")?.addEventListener(
      "change",
      renderizarRankingLiga,
    );
    configurarModalProximaPartida();
    configurarModalOpcoesSimulacao();
    $("mobile-action-start")?.addEventListener("click", () =>
      $("jja-iniciar").click(),
    );
    $("mobile-action-play")?.addEventListener("click", () =>
      $("jja-jogar").click(),
    );
    $("mobile-action-retire")?.addEventListener("click", () => {
      $("jja-aposentar").click();
      $("mobile-action-menu").hidden = true;
      $("mobile-action-more").setAttribute("aria-expanded", "false");
    });
    $("mobile-action-more")?.addEventListener("click", () => {
      const menu = $("mobile-action-menu");
      menu.hidden = !menu.hidden;
      $("mobile-action-more").setAttribute(
        "aria-expanded",
        String(!menu.hidden),
      );
    });
    const ajustarAccordionsMobile = () => {
      const mobile = window.matchMedia("(max-width: 600px)").matches;
      document.querySelectorAll(".mobile-accordion").forEach((el) => {
        if (el.id !== "configuracao-jogador") el.open = !mobile;
      });
    };
    ajustarAccordionsMobile();
    window
      .matchMedia("(max-width: 600px)")
      .addEventListener?.("change", ajustarAccordionsMobile);
    $("configuracao-jogador")?.addEventListener("toggle", () => {
      const carreiraAtual =
        typeof obterCarreiraAtual === "function" ? obterCarreiraAtual() : {};
      const historicoAtual = obterHistoricoCarreira(carreiraAtual);
      const podeConfigurar =
        !estado &&
        (!historicoAtual.length ||
          carreiraEncerrada(carreiraAtual, historicoAtual));
      if ($("configuracao-jogador").open && podeConfigurar) {
        $("jja-confirmar-inicio").hidden = false;
        $("jja-iniciar").hidden = true;
        $("mobile-action-start").hidden = true;
      } else if (!$("configuracao-jogador").open && podeConfigurar) {
        $("jja-confirmar-inicio").hidden = true;
        $("jja-iniciar").hidden = false;
        $("mobile-action-start").hidden = false;
      }
    });
    const abrirConfiguracaoInicial = () => {
      const painel = $("configuracao-jogador");
      if (painel) {
        painel.open = true;
        painel.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      $("jja-iniciar").hidden = true;
      $("mobile-action-start").hidden = true;
      $("jja-confirmar-inicio").hidden = false;
    };
    $("jja-iniciar")?.addEventListener("click", () => {
      const carreiraAtual =
        typeof obterCarreiraAtual === "function" ? obterCarreiraAtual() : {};
      const historicoAtual = obterHistoricoCarreira(carreiraAtual);
      if (
        !estado &&
        (!historicoAtual.length ||
          carreiraEncerrada(carreiraAtual, historicoAtual))
      ) {
        abrirConfiguracaoInicial();
        return;
      }
      iniciarOuAvancar();
    });
    $("jja-confirmar-inicio")?.addEventListener("click", async () => {
      await iniciarOuAvancar();
      if (estado) {
        const painel = $("configuracao-jogador");
        if (painel) painel.open = false;
        $("jja-confirmar-inicio").hidden = true;
        const carreiraAtual =
          typeof obterCarreiraAtual === "function" ? obterCarreiraAtual() : {};
        $("jja-iniciar").hidden = temporadaEmAndamento(carreiraAtual);
      }
    });
    $("jja-aposentar")?.addEventListener("click", aposentarJogador);
    $("jja-fim-encerrar")?.addEventListener("click", () =>
      finalizarFluxoFimCarreira(),
    );
    $("jja-fim-resumo")?.addEventListener("click", () => {
      $("jja-modal-fim-carreira").hidden = true;
      $("resumo-final").hidden = false;
      $("resultados").hidden = true;
      const carreira =
        typeof obterCarreiraAtual === "function" ? obterCarreiraAtual() : {};
      carreira.nome = "";
      carreira.posicao = "Centroavante";
      carreira.posicaoDetalhe = "CA";
      carreira.posicaoInicial = "CA";
      carreira.posicaoAtual = "CA";
      carreira.historicoPosicoes = [];
      carreira.familiaridadePosicoes = { CA: 100 };
      carreira.familiaridadePosicao = 100;
      carreira.ultimaPosicaoEscolhida = "";
      carreira.nacionalidade = "";
      carreira.baseClube = "";
      carreira.clubeAlvo = "";
      if (typeof salvarCarreiraAtual === "function")
        salvarCarreiraAtual(carreira);
      estado = null;
      try {
        localStorage.removeItem(KEY);
      } catch (erro) {
        console.warn("Não foi possível limpar o progresso finalizado:", erro);
      }
      $("resumo-final").scrollIntoView({ behavior: "smooth", block: "start" });
      limparCamposConfiguracao();
      renderizar();
    });
    if (estado) {
      estado.trofeusClube = estado.trofeusClube || [];
      estado.trofeusSelecao = estado.trofeusSelecao || [];
      renderizar();
      informar(
        estado.salvaOficialmente
          ? `Temporada ${estado.ano} registrada no Histórico oficial.`
          : "Progresso jogo a jogo recuperado do armazenamento local.",
      );
    } else renderizar();
    if (
      carreiraEncerrada(carreira, historicoCarreira) &&
      !carreira.simulacaoCarreiraPendente &&
      !estado?.simulacaoCarreiraPendente &&
      typeof mostrarResumoFinal === "function"
    ) {
      const temporadaFinal = historicoCarreira[historicoCarreira.length - 1];
      mostrarResumoFinal(
        carreira.nome || temporadaFinal.nome,
        carreira.idadeLimite || temporadaFinal.idade,
        temporadaFinal.ano,
        historicoCarreira,
        temporadaFinal.posicao,
      );
      abrirModalFimCarreira();
    }
    const simulacaoPendente =
      carreira.simulacaoCarreiraPendente || estado?.simulacaoCarreiraPendente;
    if (simulacaoPendente && !carreira.simulacaoCarreiraPendente) {
      carreira.simulacaoCarreiraPendente = {
        ano: estado?.ano,
        idade: estado?.idade,
        idadeLimite: estado?.idadeLimite,
        clubeId: estado?.clubeId,
        anosContratoRestantes: carreira.anosContratoRestantes,
        salarioAtual: carreira.salarioAtual,
        nome: estado?.nome || carreira.nome,
        posicao: estado?.posicao || carreira.posicaoDetalhe,
        nacionalidade: estado?.nacionalidade || carreira.nacionalidade,
      };
      if (typeof salvarCarreiraAtual === "function")
        salvarCarreiraAtual(carreira);
    }
    if (simulacaoPendente) {
      window.setTimeout(() => {
        void simularFimCarreira({ retomadaAutomatica: true });
      }, 0);
    }
    try {
      if (
        jogadorRealInicial &&
        !estado &&
        !historicoCarreira.length &&
        sessionStorage.getItem("footmain_iniciar_real") === "1"
      ) {
        sessionStorage.removeItem("footmain_iniciar_real");
        window.setTimeout(() => {
          void iniciarOuAvancar();
        }, 60);
      }
    } catch (erro) {
      console.warn(
        "Não foi possível iniciar a carreira de jogador real automaticamente:",
        erro,
      );
    }
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", inicializar);
  else inicializar();

  /* ============================================================
       API DE DESENVOLVIMENTO (FootMain Dev Tools)
       Ativada apenas quando js/desenvolvimento/dev-tools.js define window.__FOOTMAIN_DEV__ = true
       (via ?dev=1 na URL). Nada é exposto em produção.
       ============================================================ */
  if (window.__FOOTMAIN_DEV__) {
    window.FMD = {
      // ---- Estado ----
      getEstado: () => estado,
      setEstado: (novo) => {
        estado = novo;
        salvar();
        renderizar();
      },
      salvar: () => salvar(),
      carregar: () => carregar(),
      renderizar: () => renderizar(),
      cobrarEmpresarioFimTemporada: (...args) =>
        cobrarEmpresarioFimTemporada(...args),
      prepararElencosLiga: () => prepararElencosLiga(),
      garantirUnicidadeCamisaUsuario: () => garantirUnicidadeCamisaUsuario(),
      iniciar: () => iniciar(),
      gerarEventosIndividuaisLiga: (...args) =>
        gerarEventosIndividuaisLiga(...args),
      obterRankingsLiga: () => obterRankingsLiga(),
      obterRankingsClube: () => obterRankingsCompeticao("clube"),

      // ---- Simulação ----
      simularPartida: (
        indice,
        mostrar = false,
        interacao = null,
        opcoes = null,
      ) => simularPartida(indice, mostrar, interacao, opcoes),
      simularRestantesAuto: () => simularRestantes(true, false),

      async simularFimCarreiraAuto() {
        const original = window.confirmarAcao;
        window.confirmarAcao = async () => true;
        try {
          return await simularFimCarreira();
        } finally {
          window.confirmarAcao = original;
        }
      },

      // ---- Penalidades ----
      forcarEmpateProximoMataMata: () => {
        window.__footmainDevForcarPenaltis = true;
      },

      async irParaProximoMataMata() {
        if (!estado)
          return {
            ok: false,
            msg: "Nenhuma carreira ativa. Crie uma carreira de teste primeiro.",
          };
        for (let tentativa = 0; tentativa < 300; tentativa++) {
          const idx = estado.partidas.findIndex(
            (p) =>
              p.status === "agendada" &&
              (p.tipo === "mata-mata" || (p.tipo === "selecao" && p.fase)),
          );
          if (idx < 0)
            return {
              ok: false,
              msg: "Não há mais mata-mata nesta temporada. Use 'Simular carreira' para avançar.",
            };

          let simulou = 0;
          while (true) {
            const nextIdx = estado.partidas.findIndex(
              (p) => p.status === "agendada",
            );
            if (nextIdx < 0 || nextIdx === idx) break;
            await simularPartida(nextIdx, false, null, { interativo: false });
            simulou++;
          }
          if (estado.partidas[idx]?.status === "agendada") {
            const p = estado.partidas[idx];
            return {
              ok: true,
              msg: `Chegamos ao ${p.competicao} (fase ${p.fase}/${p.totalFases}). ${simulou} jogo(s) simulado(s).`,
            };
          }
        }
        return {
          ok: false,
          msg: "Não foi possível chegar a um mata-mata (limite de tentativas).",
        };
      },

      animarPenaltisMock(resultado = null) {
        const mock = resultado || {
          cobrancas: [
            { time: "casa", gol: true, jogador: true },
            { time: "fora", gol: true, jogador: false },
            { time: "casa", gol: true, jogador: false },
            { time: "fora", gol: false, jogador: false },
            { time: "casa", gol: false, jogador: false },
            { time: "fora", gol: true, jogador: false },
            { time: "casa", gol: true, jogador: false },
            { time: "fora", gol: true, jogador: false },
            { time: "casa", gol: true, jogador: false },
            { time: "fora", gol: false, jogador: false },
          ],
          golsCasa: 5,
          golsFora: 3,
          vencedor: "casa",
          vencedorCasa: true,
        };
        return animarDisputaPenaltis(
          mock,
          { nome: "Time do Jogador" },
          { nome: "Adversário FC" },
          true,
        );
      },

      // ---- Setup rápido ----
      criarCarreiraTesteRapida: (opcoes) => criarCarreiraTesteRapida(opcoes),

      async iniciarAuto() {
        const origEscolher = window.escolherContratoParaTemporada;
        const origAcao = window.escolherAcaoContrato;
        window.escolherAcaoContrato = async () => "manter";
        window.escolherContratoParaTemporada = async (
          clubeAtual,
          temporadaInicial,
          idade,
          idadeLimite,
          carreira,
        ) => {
          if (carreira.clube) {
            return {
              clube: carreira.clube,
              anosContrato: Math.max(1, Math.min(2, idadeLimite - idade + 1)),
              rompeContrato: false,
              salarioProposto: carreira.salarioAtual || 500000,
              valorMercado: 0,
            };
          }
          const lista = clubesDisponiveis();
          const clubeFallback = lista[Math.floor(Math.random() * lista.length)];
          return {
            clube: clubeFallback.id,
            anosContrato: 2,
            rompeContrato: false,
            salarioProposto: 500000,
            valorMercado: 0,
          };
        };
        try {
          return await iniciar();
        } finally {
          window.escolherContratoParaTemporada = origEscolher;
          window.escolherAcaoContrato = origAcao;
        }
      },
    };
    console.info(
      "[FootMain Dev] API exposta em window.FMD. Painel: botão 🛠️ no canto inferior direito.",
    );
  }
})();
