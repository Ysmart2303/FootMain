(() => {
  "use strict";

  const REPO_ESCUDOS_BASE =
    "https://raw.githubusercontent.com/JoseArroyave/football-logos/refs/heads/main/logos";
  const THESPORTSDB_CHAVE = "123";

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

  const ALIASES_ESCUDOS_CLUBES = {
    "sao-paulo": ["Sao Paulo FC", "Sao Paulo Futebol Clube"],
    santos: ["Santos FC", "Santos Futebol Clube"],
    flamengo: ["CR Flamengo", "Clube de Regatas do Flamengo"],
    palmeiras: ["SE Palmeiras", "Sociedade Esportiva Palmeiras"],
    corinthians: ["SC Corinthians Paulista", "Sport Club Corinthians Paulista"],
    gremio: ["Gremio FBPA", "Gremio Foot-Ball Porto Alegrense"],
    internacional: ["SC Internacional", "Sport Club Internacional", "Internacional RS"],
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

  const ALIASES_PAIS = {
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

  const CACHE_ARVORE = { dados: null, requisicao: null };
  const CACHE_POR_PAIS = new Map();
  const PAISES_EM_RESOLUCAO = new Set();
  const CACHE_GENERICOS = new Map();
  const CACHE_TEAMSPORTSDB = new Map();
  const CACHE_CADASTRO = new Map();

  function escapar(valor) {
    return String(valor ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function normalizarNome(valor = "") {
    return String(valor)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/&/g, " and ")
      .replace(/[^a-z0-9]+/g, " ")
      .trim()
      .replace(/\b(football club|soccer club|futebol clube|football|club|fc|sc|ec|ac|cf|sad)\b/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function obterCadastro(clube) {
    if (!clube) return {};
    const todos = [
      ...(typeof CLUBES !== "undefined" && Array.isArray(CLUBES) ? CLUBES : []),
      ...(typeof CLUBES_REGIONAIS !== "undefined" && Array.isArray(CLUBES_REGIONAIS)
        ? CLUBES_REGIONAIS
        : []),
    ];
    if (clube.id && CACHE_CADASTRO.has(clube.id)) {
      return { ...clube, ...CACHE_CADASTRO.get(clube.id) };
    }
    const porId = todos.find((item) => item.id === clube.id);
    if (porId) {
      if (clube.id) CACHE_CADASTRO.set(clube.id, porId);
      return { ...clube, ...porId };
    }
    if (clube.nome) {
      const alvo = normalizarNome(clube.nome);
      const porNome = todos.find((item) => normalizarNome(item.nome) === alvo);
      if (porNome) return { ...clube, ...porNome };
    }
    return clube;
  }

  function obterPais(cadastro) {
    const informado = String(cadastro?.pais || "").toLowerCase().trim();
    return (
      ALIASES_PAIS[informado] ||
      informado ||
      MAPA_PAIS_ESCUDOS_POR_LIGA[cadastro?.liga] ||
      ""
    );
  }

  function criarEscudoGenerico(nome = "Clube") {
    const iniciais =
      String(nome)
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((parte) => parte[0] || "")
        .join("")
        .toUpperCase() || "FC";
    if (CACHE_GENERICOS.has(iniciais)) return CACHE_GENERICOS.get(iniciais);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 72"><path d="M5 5h54v35c0 13-13 22-27 28C18 62 5 53 5 40z" fill="#17452f" stroke="#65c98a" stroke-width="3"/><path d="M12 12h40v27c0 9-9 16-20 21-11-5-20-12-20-21z" fill="#10291f"/><text x="32" y="39" text-anchor="middle" font-family="Arial,sans-serif" font-size="19" font-weight="700" fill="#e8fff0">${iniciais.replace(/[&<>"']/g, "")}</text></svg>`;
    const url = `data:image/svg+xml,${encodeURIComponent(svg)}`;
    CACHE_GENERICOS.set(iniciais, url);
    return url;
  }

  function obterUrlsDiretas(cadastro, pais) {
    if (!cadastro || !pais) return [];
    const nomes = [
      cadastro.nome,
      cadastro.id,
      ...(ALIASES_ESCUDOS_CLUBES[cadastro.id] || []),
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

  function obterArvore() {
    if (CACHE_ARVORE.dados) return Promise.resolve(CACHE_ARVORE.dados);
    if (!CACHE_ARVORE.requisicao) {
      CACHE_ARVORE.requisicao = fetch(
        "https://api.github.com/repos/JoseArroyave/football-logos/git/trees/main?recursive=1",
        { headers: { Accept: "application/vnd.github+json" } },
      )
        .then((resposta) => {
          if (!resposta.ok) throw new Error(`Árvore indisponível (${resposta.status})`);
          return resposta.json();
        })
        .then((dados) => {
          const porPais = new Map();
          (dados.tree || [])
            .filter((item) => item.type === "blob" && item.path?.endsWith(".svg"))
            .forEach((item) => {
              const partes = item.path.split("/");
              if (partes.length < 2) return;
              const pais = partes[0];
              const nome = partes.slice(1).join("/").replace(/\.svg$/i, "");
              if (!porPais.has(pais)) porPais.set(pais, []);
              porPais.get(pais).push({
                nome,
                url: `${REPO_ESCUDOS_BASE}/${encodeURIComponent(pais)}/${partes.slice(1).map(encodeURIComponent).join("/")}.svg`,
              });
            });
          CACHE_ARVORE.dados = porPais;
          return porPais;
        })
        .catch(() => {
          CACHE_ARVORE.requisicao = null;
          return null;
        });
    }
    return CACHE_ARVORE.requisicao;
  }

  function obterIndicePais(pais) {
    if (CACHE_POR_PAIS.has(pais)) return Promise.resolve(CACHE_POR_PAIS.get(pais));
    return obterArvore().then((arvore) => {
      const arquivos = arvore?.get(pais) || [];
      CACHE_POR_PAIS.set(pais, arquivos);
      return arquivos;
    });
  }

  function encontrarArquivo(cadastro, arquivos) {
    const chaves = [cadastro?.nome, cadastro?.id, ...(ALIASES_ESCUDOS_CLUBES[cadastro?.id] || [])]
      .filter(Boolean)
      .map(normalizarNome)
      .filter(Boolean);
    const mapa = new Map();
    arquivos.forEach((arquivo) => {
      const chave = normalizarNome(arquivo.nome);
      if (chave && !mapa.has(chave)) mapa.set(chave, arquivo);
    });
    for (const chave of chaves) {
      if (mapa.has(chave)) return mapa.get(chave);
    }
    let melhor = null;
    let pontuacaoMelhor = 0;
    for (const [chaveArquivo, arquivo] of mapa) {
      if (!chaveArquivo || !chaves.length) continue;
      for (const chave of chaves) {
        const pontuacao =
          chaveArquivo === chave
            ? 1
            : chaveArquivo.startsWith(`${chave} `) || chave.startsWith(`${chaveArquivo} `)
              ? 0.85
              : 0;
        if (pontuacao > pontuacaoMelhor) {
          pontuacaoMelhor = pontuacao;
          melhor = arquivo;
        }
      }
    }
    return melhor;
  }

  function buscarTeamSportsDB(nome) {
    if (!nome || typeof fetch !== "function") return Promise.resolve(null);
    const chave = String(nome).trim().toLowerCase();
    if (CACHE_TEAMSPORTSDB.has(chave)) return CACHE_TEAMSPORTSDB.get(chave);
    const requisicao = fetch(
      `https://www.thesportsdb.com/api/v1/json/${THESPORTSDB_CHAVE}/searchteams.php?t=${encodeURIComponent(nome)}`,
    )
      .then((resposta) => (resposta.ok ? resposta.json() : null))
      .then((dados) => {
        const times = Array.isArray(dados?.teams) ? dados.teams : [];
        const alvo = normalizarNome(nome);
        const time =
          times.find((item) => normalizarNome(item.strTeam) === alvo) || times[0];
        return time?.strBadge || time?.strTeamBadge || null;
      })
      .catch(() => null);
    CACHE_TEAMSPORTSDB.set(chave, requisicao);
    return requisicao;
  }

  function fallback(imagem) {
    let candidatos = [];
    try {
      candidatos = JSON.parse(imagem.dataset.escudoCandidatos || "[]");
    } catch {
      candidatos = [];
    }
    const proximo = Number(imagem.dataset.escudoCandidatoIndice ?? 0) + 1;
    if (proximo < candidatos.length) {
      imagem.dataset.escudoCandidatoIndice = String(proximo);
      imagem.src = candidatos[proximo];
      return;
    }
    const nome = imagem.dataset.escudoNome || "Clube";
    if (imagem.dataset.escudoAlternativa !== "1") {
      imagem.dataset.escudoAlternativa = "1";
      buscarTeamSportsDB(nome).then((url) => {
        if (url) {
          imagem.onerror = () => fallback(imagem);
          imagem.src = url;
        } else {
          imagem.onerror = null;
          imagem.src = criarEscudoGenerico(nome);
        }
      });
      return;
    }
    imagem.onerror = null;
    imagem.src = criarEscudoGenerico(nome);
  }

  function resolverPendentes(pais) {
    if (!pais || PAISES_EM_RESOLUCAO.has(pais) || CACHE_POR_PAIS.has(pais)) return;
    PAISES_EM_RESOLUCAO.add(pais);
    obterIndicePais(pais)
      .then((arquivos) => {
        document
          .querySelectorAll(`img[data-escudo-pais="${pais}"][data-escudo-pendente="1"]`)
          .forEach((imagem) => {
            imagem.dataset.escudoPendente = "0";
            const cadastro = obterCadastro({
              id: imagem.dataset.escudoId,
              nome: imagem.dataset.escudoNome,
            });
            const encontrado = encontrarArquivo(cadastro, arquivos);
            if (encontrado) {
              const candidatos = JSON.parse(imagem.dataset.escudoCandidatos || "[]");
              imagem.dataset.escudoCandidatos = JSON.stringify([
                encontrado.url,
                ...candidatos.filter((url) => url !== encontrado.url),
              ]);
              imagem.dataset.escudoCandidatoIndice = "0";
              imagem.onerror = () => fallback(imagem);
              imagem.src = encontrado.url;
            } else {
              fallback(imagem);
            }
          });
      })
      .finally(() => PAISES_EM_RESOLUCAO.delete(pais));
  }

  function htmlEscudo(clube) {
    const cadastro = obterCadastro(clube);
    const nome = cadastro?.nome || clube?.nome || "Clube";
    const pais = obterPais(cadastro);
    const generico = criarEscudoGenerico(nome);
    const urlDireta = clube?.escudo || clube?.logo || clube?.logoUrl;
    const urlValida =
      typeof urlDireta === "string" && /^(https?:\/\/|data:)/i.test(urlDireta.trim())
        ? urlDireta.trim()
        : "";
    const candidatos = urlValida ? [] : obterUrlsDiretas(cadastro, pais);
    const inicial = urlValida || candidatos[0] || generico;
    if (pais && !urlValida) resolverPendentes(pais);
    return `<span class="pj-escudo"><img class="pj-escudo__imagem" src="${escapar(inicial)}" alt="Escudo ${escapar(nome)}" loading="lazy" decoding="async" data-escudo-nome="${escapar(nome)}" data-escudo-id="${escapar(cadastro?.id || clube?.id || "")}" ${pais && !urlValida ? `data-escudo-pais="${escapar(pais)}" data-escudo-pendente="1"` : ""} data-escudo-candidatos="${escapar(JSON.stringify(candidatos))}" data-escudo-candidato-indice="${inicial === candidatos[0] ? "0" : "-1"}" onerror="window.FootMainEscudosJogador && window.FootMainEscudosJogador.fallback(this)"></span>`;
  }

  window.FootMainEscudosJogador = { htmlEscudo, fallback };
})();
