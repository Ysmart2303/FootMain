/* FootMain — carreiras salvas em slots (migração, backup e troca de carreira). */
(() => {
  "use strict";

  const META_KEY = "footmain_slots_v1";
  const CHAVE_CARREIRA = "footmain_carreira_atual";
  const CHAVE_JOGO = "footmain_jogo_a_jogo_carreira_v2";
  const CHAVE_TEMPORADAS = "footmain_temporadas";
  const CHAVE_RANKING = "footmain_ranking";
  const SLOT_IDS = [1, 2, 3];
  const FORMATO = "footmain-carreira";
  const VERSAO_ARQUIVO = 1;
  const PREFIXO_SLOT = "footmain_slot_";

  function lerChave(chave) {
    try {
      return localStorage.getItem(chave);
    } catch (erro) {
      console.warn(`[FootMain] Não foi possível ler ${chave}:`, erro);
      return null;
    }
  }

  function gravarChave(chave, valor) {
    try {
      localStorage.setItem(chave, valor);
      return true;
    } catch (erro) {
      console.warn(`[FootMain] Não foi possível salvar ${chave}:`, erro);
      return false;
    }
  }

  function removerChave(chave) {
    try {
      localStorage.removeItem(chave);
      return true;
    } catch (erro) {
      console.warn(`[FootMain] Não foi possível remover ${chave}:`, erro);
      return false;
    }
  }

  function parseJSON(valor) {
    if (typeof valor !== "string" || !valor) return null;
    try {
      return JSON.parse(valor);
    } catch {
      return null;
    }
  }

  function lerLista(chave) {
    const valor = parseJSON(lerChave(chave));
    return Array.isArray(valor) ? valor : [];
  }

  function chavesSlot(id) {
    return {
      carreira: `${PREFIXO_SLOT}${id}_carreira`,
      jogo: `${PREFIXO_SLOT}${id}_jogo`,
    };
  }

  function normalizarId(id) {
    const numero = Number(id);
    return SLOT_IDS.includes(numero) ? numero : null;
  }

  function metaPadrao() {
    return { versao: 1, ativo: null, slots: {} };
  }

  function normalizarSlotMeta(valor) {
    if (!valor || typeof valor !== "object") return {};
    const meta = {};
    if (typeof valor.apelido === "string" && valor.apelido.trim()) {
      meta.apelido = valor.apelido.trim().slice(0, 40);
    }
    ["criadoEm", "atualizadoEm", "importadoEm"].forEach((chave) => {
      const numero = Number(valor[chave]);
      if (Number.isFinite(numero) && numero > 0) meta[chave] = numero;
    });
    return meta;
  }

  function lerMeta() {
    const bruto = parseJSON(lerChave(META_KEY));
    if (!bruto || typeof bruto !== "object") return null;
    const meta = metaPadrao();
    meta.ativo = normalizarId(bruto.ativo);
    const slots = bruto.slots && typeof bruto.slots === "object" ? bruto.slots : {};
    SLOT_IDS.forEach((id) => {
      const slot = normalizarSlotMeta(slots[id] ?? slots[String(id)]);
      if (Object.keys(slot).length) meta.slots[id] = slot;
    });
    return meta;
  }

  function gravarMeta(meta) {
    return gravarChave(
      META_KEY,
      JSON.stringify({
        versao: 1,
        ativo: normalizarId(meta?.ativo),
        slots: meta?.slots || {},
      }),
    );
  }

  function garantirSlotMeta(meta, id) {
    meta.slots[id] = normalizarSlotMeta(meta.slots[id]);
    if (!meta.slots[id].criadoEm) meta.slots[id].criadoEm = Date.now();
    meta.slots[id].atualizadoEm = Date.now();
    return meta.slots[id];
  }

  function lerDadosSlot(id, meta) {
    if (meta?.ativo === id) {
      const carreira = lerChave(CHAVE_CARREIRA);
      const jogo = lerChave(CHAVE_JOGO);
      if (carreira !== null || jogo !== null) {
        return {
          carreira: parseJSON(carreira),
          jogo: parseJSON(jogo),
          brutoCarreira: carreira,
          brutoJogo: jogo,
        };
      }
    }
    const chaves = chavesSlot(id);
    const brutoCarreira = lerChave(chaves.carreira);
    const brutoJogo = lerChave(chaves.jogo);
    return {
      carreira: parseJSON(brutoCarreira),
      jogo: parseJSON(brutoJogo),
      brutoCarreira,
      brutoJogo,
    };
  }

  function arquivarAtivo() {
    const meta = lerMeta();
    if (!meta) return true;
    if (!meta.ativo) return true;
    const brutoCarreira = lerChave(CHAVE_CARREIRA);
    const brutoJogo = lerChave(CHAVE_JOGO);
    if (brutoCarreira === null && brutoJogo === null) return true;

    const chaves = chavesSlot(meta.ativo);
    const carreiraOk =
      brutoCarreira === null
        ? removerChave(chaves.carreira)
        : gravarChave(chaves.carreira, brutoCarreira) &&
          lerChave(chaves.carreira) === brutoCarreira;
    const jogoOk =
      brutoJogo === null
        ? removerChave(chaves.jogo)
        : gravarChave(chaves.jogo, brutoJogo) &&
          lerChave(chaves.jogo) === brutoJogo;
    if (!carreiraOk || !jogoOk) return false;

    garantirSlotMeta(meta, meta.ativo);
    return gravarMeta(meta);
  }

  function nomeDoClube(valor) {
    if (!valor) return "";
    try {
      if (typeof CLUBES !== "undefined" && Array.isArray(CLUBES)) {
        const clube = CLUBES.find(
          (item) => String(item.id) === String(valor) || item.nome === valor,
        );
        if (clube) return clube.nome;
      }
    } catch {
      /* sem catálogo de clubes carregado */
    }
    return String(valor);
  }

  function temporadasDaCarreira(temporadas, carreira, jogo) {
    const id = String(carreira?.id || jogo?.carreiraId || "");
    const nome = String(carreira?.nome || jogo?.nome || "");
    return temporadas
      .filter((temporada) => {
        if (!temporada || typeof temporada !== "object") return false;
        if (id && String(temporada.carreiraId || "") === id) return true;
        return !temporada.carreiraId && nome && temporada.nome === nome;
      })
      .sort((a, b) => Number(a.ano || 0) - Number(b.ano || 0));
  }

  function montarResumos(meta, temporadas, rankingIds) {
    return SLOT_IDS.map((id) => {
      const dados = lerDadosSlot(id, meta);
      const carreira = dados.carreira;
      const jogo = dados.jogo;
      const temporadasSlot = temporadasDaCarreira(temporadas, carreira, jogo);
      const ultima = temporadasSlot[temporadasSlot.length - 1] || null;
      const nomeJogador =
        carreira?.nome && String(carreira.nome).trim() !== "Jogador"
          ? String(carreira.nome).trim()
          : "";
      const nome = nomeJogador || jogo?.nome || ultima?.nome || "";
      const clubeBruto =
        jogo?.clubeId || ultima?.clube || carreira?.clube || "";
      const clube = nomeDoClube(clubeBruto);
      const liga = jogo?.liga || ultima?.liga || carreira?.liga || "";
      const ano = Number(jogo?.ano) || Number(ultima?.ano) || 0;
      const idade = Number(jogo?.idade) || Number(ultima?.idade) || 0;
      const idadeLimite =
        Number(carreira?.idadeLimite) || Number(ultima?.idadeLimite) || 40;
      const noRanking = carreira?.id
        ? rankingIds.has(String(carreira.id))
        : false;
      const encerrada =
        !jogo &&
        !!nome &&
        (noRanking ||
          !!carreira?.aposentadoriaVoluntaria ||
          !!ultima?.lesaoCarreira ||
          (!!ultima && Number(ultima.idade) >= idadeLimite));
      const ocupado = !!nome || !!jogo || temporadasSlot.length > 0;
      const apelido = meta.slots?.[id]?.apelido || "";
      return {
        id,
        ativo: meta.ativo === id,
        ocupado,
        apelido,
        nome: nome || apelido,
        clube,
        liga,
        ano,
        idade,
        temporadas: temporadasSlot.length,
        emAndamento: !!jogo,
        encerrada,
        jogavel: !!jogo || (!!nome && !encerrada),
        atualizadoEm: Number(meta.slots?.[id]?.atualizadoEm) || 0,
      };
    });
  }

  function lerResumos() {
    const meta = lerMeta() || metaPadrao();
    const temporadas = lerLista(CHAVE_TEMPORADAS);
    const rankingIds = new Set(
      lerLista(CHAVE_RANKING).map((carreira) => String(carreira?.id || "")),
    );
    return montarResumos(meta, temporadas, rankingIds);
  }

  function listar() {
    return lerResumos();
  }

  function resumoAtivo() {
    return listar().find((slot) => slot.ativo) || null;
  }

  function ativar(id) {
    const alvo = normalizarId(id);
    if (!alvo) return { ok: false, motivo: "slot-invalido" };
    const meta = lerMeta() || metaPadrao();
    const resumo = lerResumos().find((slot) => slot.id === alvo);
    if (!resumo?.ocupado) return { ok: false, motivo: "vazio" };
    if (
      meta.ativo === alvo &&
      (lerChave(CHAVE_CARREIRA) !== null || lerChave(CHAVE_JOGO) !== null)
    ) {
      return { ok: true, slot: alvo, jaAtivo: true };
    }
    if (!arquivarAtivo()) return { ok: false, motivo: "armazenamento" };

    const metaAtual = lerMeta() || metaPadrao();
    const dados = lerDadosSlot(alvo, metaAtual);
    if (dados.brutoCarreira === null && dados.brutoJogo === null) {
      return { ok: false, motivo: "vazio" };
    }

    const anteriorCarreira = lerChave(CHAVE_CARREIRA);
    const anteriorJogo = lerChave(CHAVE_JOGO);
    const carreiraOk =
      dados.brutoCarreira === null
        ? removerChave(CHAVE_CARREIRA)
        : gravarChave(CHAVE_CARREIRA, dados.brutoCarreira);
    const jogoOk =
      dados.brutoJogo === null
        ? removerChave(CHAVE_JOGO)
        : gravarChave(CHAVE_JOGO, dados.brutoJogo);
    const confere =
      lerChave(CHAVE_CARREIRA) === dados.brutoCarreira &&
      lerChave(CHAVE_JOGO) === dados.brutoJogo;
    if (!carreiraOk || !jogoOk || !confere) {
      if (anteriorCarreira === null) removerChave(CHAVE_CARREIRA);
      else gravarChave(CHAVE_CARREIRA, anteriorCarreira);
      if (anteriorJogo === null) removerChave(CHAVE_JOGO);
      else gravarChave(CHAVE_JOGO, anteriorJogo);
      return { ok: false, motivo: "armazenamento" };
    }

    metaAtual.ativo = alvo;
    garantirSlotMeta(metaAtual, alvo);
    if (!gravarMeta(metaAtual)) {
      if (anteriorCarreira === null) removerChave(CHAVE_CARREIRA);
      else gravarChave(CHAVE_CARREIRA, anteriorCarreira);
      if (anteriorJogo === null) removerChave(CHAVE_JOGO);
      else gravarChave(CHAVE_JOGO, anteriorJogo);
      return { ok: false, motivo: "armazenamento" };
    }
    return { ok: true, slot: alvo };
  }

  function prepararNovaCarreira(slotPreferido) {
    if (!arquivarAtivo()) return { ok: false, motivo: "armazenamento" };
    const meta = lerMeta() || metaPadrao();
    const preferido = normalizarId(slotPreferido);
    const resumos = lerResumos();
    let alvo = preferido;
    if (alvo) {
      const resumo = resumos.find((slot) => slot.id === alvo);
      if (resumo?.ocupado) return { ok: false, motivo: "slot-ocupado" };
    } else {
      alvo = resumos.find((slot) => !slot.ocupado)?.id || null;
    }
    if (!alvo) return { ok: false, motivo: "sem-vagas" };

    const chaves = chavesSlot(alvo);
    removerChave(chaves.carreira);
    removerChave(chaves.jogo);
    removerChave(CHAVE_CARREIRA);
    removerChave(CHAVE_JOGO);

    meta.ativo = alvo;
    meta.slots[alvo] = { criadoEm: Date.now(), atualizadoEm: Date.now() };
    if (!gravarMeta(meta)) return { ok: false, motivo: "armazenamento" };
    return { ok: true, slot: alvo };
  }

  function renomear(id, apelido) {
    const alvo = normalizarId(id);
    if (!alvo) return { ok: false, motivo: "slot-invalido" };
    const meta = lerMeta() || metaPadrao();
    const resumo = lerResumos().find((slot) => slot.id === alvo);
    if (!resumo?.ocupado) return { ok: false, motivo: "vazio" };
    const texto = String(apelido || "").trim().slice(0, 40);
    if (!texto) return { ok: false, motivo: "nome-vazio" };
    garantirSlotMeta(meta, alvo);
    meta.slots[alvo].apelido = texto;
    if (!gravarMeta(meta)) return { ok: false, motivo: "armazenamento" };
    return { ok: true, slot: alvo };
  }

  function removerTemporadasDaCarreira(idsCarreira, nomesCarreira) {
    const ids = new Set(
      (Array.isArray(idsCarreira) ? idsCarreira : [])
        .filter(Boolean)
        .map((id) => String(id)),
    );
    const nomes = new Set(
      (Array.isArray(nomesCarreira) ? nomesCarreira : [])
        .filter(Boolean)
        .map((nome) => String(nome)),
    );
    if (!ids.size && !nomes.size) return true;
    const temporadas = lerLista(CHAVE_TEMPORADAS);
    const filtradas = temporadas.filter(
      (temporada) =>
        !ids.has(String(temporada?.carreiraId || "")) &&
        !(
          !temporada?.carreiraId &&
          nomes.has(String(temporada?.nome || ""))
        ),
    );
    if (filtradas.length === temporadas.length) return true;
    return gravarChave(CHAVE_TEMPORADAS, JSON.stringify(filtradas));
  }

  function apagar(id) {
    const alvo = normalizarId(id);
    if (!alvo) return { ok: false, motivo: "slot-invalido" };
    const meta = lerMeta() || metaPadrao();
    const eraAtivo = meta.ativo === alvo;
    const resumo = lerResumos().find((slot) => slot.id === alvo);
    if (!resumo?.ocupado) return { ok: false, motivo: "vazio" };

    const dados = lerDadosSlot(alvo, meta);
    const ids = [dados.carreira?.id, dados.jogo?.carreiraId].filter(Boolean);
    const nomes = [dados.carreira?.nome, dados.jogo?.nome].filter(Boolean);

    const chaves = chavesSlot(alvo);
    removerChave(chaves.carreira);
    removerChave(chaves.jogo);
    delete meta.slots[alvo];
    if (eraAtivo) {
      meta.ativo = null;
      removerChave(CHAVE_CARREIRA);
      removerChave(CHAVE_JOGO);
    }
    if (!gravarMeta(meta)) return { ok: false, motivo: "armazenamento" };
    removerTemporadasDaCarreira(ids, nomes);
    return { ok: true, slot: alvo, eraAtivo };
  }

  function exportar(id) {
    const alvo = normalizarId(id);
    if (!alvo) return { ok: false, motivo: "slot-invalido" };
    const meta = lerMeta() || metaPadrao();
    const dados = lerDadosSlot(alvo, meta);
    if (dados.brutoCarreira === null && dados.brutoJogo === null) {
      return { ok: false, motivo: "vazio" };
    }
    const temporadas = temporadasDaCarreira(
      lerLista(CHAVE_TEMPORADAS),
      dados.carreira,
      dados.jogo,
    );
    const idCarreira = dados.carreira?.id || dados.jogo?.carreiraId || "";
    const ranking = idCarreira
      ? lerLista(CHAVE_RANKING).find(
          (registro) => String(registro?.id || "") === String(idCarreira),
        ) || null
      : null;
    return {
      ok: true,
      dados: {
        formato: FORMATO,
        versao: VERSAO_ARQUIVO,
        exportadoEm: new Date().toISOString(),
        apelido: meta.slots?.[alvo]?.apelido || "",
        carreira: dados.carreira,
        jogo: dados.jogo,
        temporadas,
        ranking,
      },
    };
  }

  function gerarId() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
    return `carreira-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  function idsDasCarreirasSalvas(meta, temporadas) {
    const ids = new Set();
    SLOT_IDS.forEach((id) => {
      const dados = lerDadosSlot(id, meta);
      if (dados.carreira?.id) ids.add(String(dados.carreira.id));
      if (dados.jogo?.carreiraId) ids.add(String(dados.jogo.carreiraId));
    });
    temporadas.forEach((temporada) => {
      if (temporada?.carreiraId) ids.add(String(temporada.carreiraId));
    });
    return ids;
  }

  function jogoValido(jogo) {
    return (
      !jogo ||
      (typeof jogo === "object" &&
        Array.isArray(jogo.partidas) &&
        Array.isArray(jogo.tabela) &&
        Array.isArray(jogo.rodadas))
    );
  }

  function importar(dados) {
    if (!dados || typeof dados !== "object") {
      return { ok: false, motivo: "arquivo-invalido" };
    }
    if (dados.formato && dados.formato !== FORMATO) {
      return { ok: false, motivo: "arquivo-invalido" };
    }
    if (Number(dados.versao) > VERSAO_ARQUIVO) {
      return { ok: false, motivo: "versao-nova" };
    }

    const carreiraBruta =
      typeof dados.carreira === "string"
        ? parseJSON(dados.carreira)
        : dados.carreira;
    const jogoBruto =
      typeof dados.jogo === "string" ? parseJSON(dados.jogo) : dados.jogo;
    const temporadasBrutas = Array.isArray(dados.temporadas)
      ? dados.temporadas
      : typeof dados.temporadas === "string"
        ? lerListaDeTexto(dados.temporadas)
        : [];

    let carreira =
      carreiraBruta && typeof carreiraBruta === "object"
        ? { ...carreiraBruta }
        : null;
    const jogo = jogoBruto && typeof jogoBruto === "object" ? { ...jogoBruto } : null;
    const nome =
      (carreira?.nome && String(carreira.nome).trim()) ||
      (jogo?.nome && String(jogo.nome).trim()) ||
      String(dados.apelido || "").trim();
    if (!nome) return { ok: false, motivo: "arquivo-invalido" };
    if (!jogoValido(jogo)) return { ok: false, motivo: "arquivo-invalido" };

    const meta = lerMeta() || metaPadrao();
    const temporadasAtuais = lerLista(CHAVE_TEMPORADAS);
    const idInformado = String(carreira?.id || jogo?.carreiraId || "");
    if (idInformado) {
      const usados = idsDasCarreirasSalvas(meta, temporadasAtuais);
      if (usados.has(idInformado)) return { ok: false, motivo: "duplicada" };
    }
    const idCarreira = idInformado || gerarId();
    if (!carreira) {
      carreira = { id: idCarreira, nome };
    }
    carreira.id = idCarreira;
    if (jogo) jogo.carreiraId = idCarreira;

    const resumos = lerResumos();
    const alvo = resumos.find((slot) => !slot.ocupado)?.id ?? null;
    if (!alvo) return { ok: false, motivo: "sem-vagas" };

    const assinaturas = new Set(
      temporadasAtuais
        .filter(
          (temporada) => String(temporada?.carreiraId || "") === idCarreira,
        )
        .map((temporada) =>
          temporada?.id
            ? `id:${temporada.id}`
            : `ano:${temporada?.ano ?? ""}:${temporada?.clube ?? ""}`,
        ),
    );
    const novasTemporadas = temporadasBrutas
      .filter((temporada) => temporada && typeof temporada === "object")
      .filter((temporada) => {
        const assinatura = temporada.id
          ? `id:${temporada.id}`
          : `ano:${temporada.ano ?? ""}:${temporada.clube ?? ""}`;
        if (assinaturas.has(assinatura)) return false;
        assinaturas.add(assinatura);
        return true;
      })
      .map((temporada) => ({ ...temporada, carreiraId: idCarreira }));

    const chaves = chavesSlot(alvo);
    const carreiraOk = gravarChave(chaves.carreira, JSON.stringify(carreira));
    const jogoOk = jogo
      ? gravarChave(chaves.jogo, JSON.stringify(jogo))
      : removerChave(chaves.jogo);
    if (!carreiraOk || !jogoOk) {
      removerChave(chaves.carreira);
      removerChave(chaves.jogo);
      return { ok: false, motivo: "armazenamento" };
    }

    if (novasTemporadas.length) {
      const atualizado = [...temporadasAtuais, ...novasTemporadas];
      if (!gravarChave(CHAVE_TEMPORADAS, JSON.stringify(atualizado))) {
        removerChave(chaves.carreira);
        removerChave(chaves.jogo);
        return { ok: false, motivo: "armazenamento" };
      }
    }

    const ranking = dados.ranking;
    const registrosRanking = lerLista(CHAVE_RANKING);
    let rankingAdicionado = false;
    if (ranking && typeof ranking === "object") {
      if (
        !registrosRanking.some(
          (registro) => String(registro?.id || "") === idCarreira,
        )
      ) {
        registrosRanking.push({ ...ranking, id: idCarreira });
        rankingAdicionado = gravarChave(
          CHAVE_RANKING,
          JSON.stringify(registrosRanking),
        );
      }
    }

    meta.slots[alvo] = {
      apelido: String(dados.apelido || "").trim().slice(0, 40) || nome,
      criadoEm: Date.now(),
      importadoEm: Date.now(),
      atualizadoEm: Date.now(),
    };
    if (meta.ativo === alvo) {
      meta.ativo = null;
      removerChave(CHAVE_CARREIRA);
      removerChave(CHAVE_JOGO);
    }
    if (!gravarMeta(meta)) {
      removerChave(chaves.carreira);
      removerChave(chaves.jogo);
      if (novasTemporadas.length) {
        gravarChave(CHAVE_TEMPORADAS, JSON.stringify(temporadasAtuais));
      }
      if (rankingAdicionado) {
        gravarChave(CHAVE_RANKING, JSON.stringify(registrosRanking.slice(0, -1)));
      }
      return { ok: false, motivo: "armazenamento" };
    }
    return { ok: true, slot: alvo, nome };
  }

  function lerListaDeTexto(texto) {
    const valor = parseJSON(texto);
    return Array.isArray(valor) ? valor : [];
  }

  function inicializar() {
    const meta = lerMeta();
    const legadoCarreira = lerChave(CHAVE_CARREIRA);
    const legadoJogo = lerChave(CHAVE_JOGO);

    if (!meta) {
      const nova = metaPadrao();
      if (legadoCarreira !== null || legadoJogo !== null) {
        nova.ativo = 1;
        nova.slots[1] = { criadoEm: Date.now(), atualizadoEm: Date.now() };
        const chaves = chavesSlot(1);
        if (legadoCarreira !== null) {
          gravarChave(chaves.carreira, legadoCarreira);
        }
        if (legadoJogo !== null) gravarChave(chaves.jogo, legadoJogo);
      }
      gravarMeta(nova);
      return;
    }

    if (meta.ativo) {
      const chaves = chavesSlot(meta.ativo);
      const brutoCarreira = lerChave(chaves.carreira);
      const brutoJogo = lerChave(chaves.jogo);
      if (
        legadoCarreira === null &&
        legadoJogo === null &&
        (brutoCarreira !== null || brutoJogo !== null)
      ) {
        if (brutoCarreira !== null) gravarChave(CHAVE_CARREIRA, brutoCarreira);
        if (brutoJogo !== null) gravarChave(CHAVE_JOGO, brutoJogo);
      }
      return;
    }

    if (legadoCarreira !== null || legadoJogo !== null) {
      const livre = SLOT_IDS.find((id) => {
        const chaves = chavesSlot(id);
        return (
          lerChave(chaves.carreira) === null && lerChave(chaves.jogo) === null
        );
      });
      if (livre) {
        meta.ativo = livre;
        meta.slots[livre] = { criadoEm: Date.now(), atualizadoEm: Date.now() };
        const chaves = chavesSlot(livre);
        if (legadoCarreira !== null) {
          gravarChave(chaves.carreira, legadoCarreira);
        }
        if (legadoJogo !== null) gravarChave(chaves.jogo, legadoJogo);
        gravarMeta(meta);
      }
    }
  }

  inicializar();

  window.FootMainCarreiras = Object.freeze({
    SLOTS: SLOT_IDS.slice(),
    FORMATO,
    listar,
    resumoAtivo,
    ativar,
    prepararNovaCarreira,
    renomear,
    apagar,
    exportar,
    importar,
  });
})();
