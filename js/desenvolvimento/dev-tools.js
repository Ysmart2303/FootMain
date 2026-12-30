/* ============================================================
   FootMain — Dev Tools
   Ativação:
     - URL: ?dev=1   (persiste)
     - URL: ?dev=0   (desativa)
     - Ctrl+Shift+D  (alterna o painel, só quando ativo)
   ============================================================ */
(() => {
    "use strict";

    const STORAGE_KEY = "footmain_dev_mode";
    const STORAGE_KEYS_GAME = [
        "footmain_temporadas",
        "footmain_ranking",
        "footmain_carreira_atual",
        "footmain_jogo_a_jogo_carreira_v2",
        "footmain_slots_v1",
        "footmain_slot_1_carreira",
        "footmain_slot_1_jogo",
        "footmain_slot_2_carreira",
        "footmain_slot_2_jogo",
        "footmain_slot_3_carreira",
        "footmain_slot_3_jogo",
    ];

    // ---- Ativação via URL ----
    const params = new URLSearchParams(location.search);
    if (params.has("dev")) {
        const v = params.get("dev");
        if (v === "0") localStorage.removeItem(STORAGE_KEY);
        else localStorage.setItem(STORAGE_KEY, "1");
        params.delete("dev");
        const novaURL = location.pathname
            + (params.toString() ? "?" + params.toString() : "")
            + location.hash;
        history.replaceState(null, "", novaURL);
    }

    if (localStorage.getItem(STORAGE_KEY) !== "1") return;

    // Sinaliza para jogo-a-jogo.js que deve expor window.FMD
    window.__FOOTMAIN_DEV__ = true;

    // ---- Elementos ----
    let painel, toggle, statusEl;

    function status(msg, erro = false) {
        if (!statusEl) return;
        statusEl.textContent = msg;
        statusEl.classList.toggle("dev-erro", erro);
    }

    function habilitarBotoes(habilitado) {
        if (!painel) return;
        painel.querySelectorAll("button[data-dev-action]").forEach(b => {
            b.disabled = !habilitado;
        });
    }

    async function executar(acao) {
        habilitarBotoes(false);
        try {
            switch (acao) {
                case "criar-carreira": {
                    if (!window.FMD) { status("FMD não disponível. Recarregue a página.", true); break; }
                    const r = window.FMD.criarCarreiraTesteRapida({
                        nome: "Dev Tester", idade: 18, posicao: "CA",
                        nacionalidade: "brasil", clubeId: "flamengo",
                        idadeLimite: 40, anosContrato: 3
                    });
                    status(`✅ Carreira criada: ${r.clube} (${r.liga}), ${r.partidas} partidas.`);
                    break;
                }
                case "forcar-penaltis": {
                    if (!window.FMD) { status("FMD não disponível.", true); break; }
                    window.FMD.forcarEmpateProximoMataMata();
                    status("✅ Próximo mata-mata vai empatar em 1×1 e cair nos pênaltis.");
                    break;
                }
                case "ir-mata-mata": {
                    if (!window.FMD) { status("FMD não disponível.", true); break; }
                    const r = await window.FMD.irParaProximoMataMata();
                    status((r.ok ? "✅ " : "⚠️ ") + r.msg, !r.ok);
                    break;
                }
                case "testar-animacao": {
                    if (!window.FMD) { status("FMD não disponível.", true); break; }
                    status("▶️ Rodando animação de pênaltis (dados mock).");
                    await window.FMD.animarPenaltisMock();
                    status("✅ Animação concluída.");
                    break;
                }
                case "simular-restante": {
                    if (!window.FMD) { status("FMD não disponível.", true); break; }
                    const st = window.FMD.getEstado();
                    if (!st) { status("Nenhuma carreira ativa.", true); break; }
                    status("⏳ Simulando o restante da temporada...");
                    await window.FMD.simularRestantesAuto();
                    status("✅ Temporada concluída.");
                    break;
                }
                case "simular-carreira": {
                    if (!window.FMD) { status("FMD não disponível.", true); break; }
                    status("⏳ Simulando carreira completa (pode levar alguns segundos)...");
                    await window.FMD.simularFimCarreiraAuto();
                    status("✅ Carreira simulada até o fim.");
                    break;
                }
                case "simular-5": {
                    if (!window.FMD) { status("FMD não disponível.", true); break; }
                    status("⏳ Simulando 5 temporadas...");
                    for (let i = 0; i < 5; i++) {
                        const st = window.FMD.getEstado();
                        if (!st || st.salvaOficialmente) {
                            await window.FMD.iniciarAuto();
                        }
                        await window.FMD.simularRestantesAuto();
                    }
                    status("✅ 5 temporadas simuladas.");
                    break;
                }
                case "rompimento-ilimitado": {
                    if (!window.FMD) { status("FMD não disponível.", true); break; }
                    window.CONFIG_ATUAL = window.CONFIG_ATUAL || {};
                    window.CONFIG_ATUAL.geral = window.CONFIG_ATUAL.geral || {};
                    window.CONFIG_ATUAL.geral.limiteRompimentosContrato = 99;
                    carreira.rompimentosContratoUsados = 0;
                    status("✅ Rompimentos de contrato ilimitados (limite definido como 99).");
                    break;
                }
                case "confianca-10": {
                    if (!window.FMD) { status("FMD não disponível.", true); break; }
                    carreira.confiancaClube = 10;
                    status("✅ Confiança do clube definida como 10/10.");
                    break;
                }
                case "ir-qualquer-clube": {
                    if (!window.FMD) { status("FMD não disponível.", true); break; }
                    carreira.rompimentosContratoUsados = 0;
                    window.CONFIG_ATUAL = window.CONFIG_ATUAL || {};
                    window.CONFIG_ATUAL.geral = window.CONFIG_ATUAL.geral || {};
                    window.CONFIG_ATUAL.geral.limiteRompimentosContrato = 99;
                    status("✅ Pode ir para qualquer clube (rompimentos ilimitados).");
                    break;
                }
                case "vitoria-definitiva": {
                    if (!window.FMD) { status("FMD não disponível.", true); break; }
                    window.__footmainDevVitoriaDefinitiva = true;
                    status("✅ Vitória garantida ativada. Próximas partidas serão vitoriosas.");
                    break;
                }
                case "exportar": {
                    const dados = {};
                    STORAGE_KEYS_GAME.forEach(k => { dados[k] = localStorage.getItem(k); });
                    const blob = new Blob([JSON.stringify(dados, null, 2)], { type: "application/json" });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = `footmain-dev-${Date.now()}.json`;
                    a.click();
                    URL.revokeObjectURL(url);
                    status("✅ Estado exportado.");
                    break;
                }
                case "resetar": {
                    if (!confirm("Limpar TODO o estado do jogo (histórico, ranking, carreira, jogo-a-jogo)?")) {
                        status("Cancelado.");
                        break;
                    }
                    STORAGE_KEYS_GAME.forEach(k => localStorage.removeItem(k));
                    status("✅ Estado limpo. Recarregando...");
                    setTimeout(() => location.reload(), 400);
                    break;
                }
            }
        } catch (erro) {
            console.error("[FootMain Dev]", erro);
            status("❌ " + (erro?.message || erro), true);
        } finally {
            habilitarBotoes(true);
        }
    }

    function montarPainel() {
        if (painel) return;

        toggle = document.createElement("button");
        toggle.type = "button";
        toggle.className = "dev-toggle";
        toggle.setAttribute("aria-label", "Abrir ferramentas de desenvolvedor");
        toggle.title = "Dev Tools (Ctrl+Shift+D)";
        toggle.innerHTML = "🛠️";

        painel = document.createElement("div");
        painel.className = "dev-panel";
        painel.hidden = true;
        painel.setAttribute("role", "dialog");
        painel.setAttribute("aria-label", "Ferramentas de desenvolvedor");
        painel.innerHTML = `
            <div class="dev-panel__header">
                <strong>🛠️ Dev Tools</strong>
                <button type="button" data-dev-close aria-label="Fechar">×</button>
            </div>

            <div class="dev-panel__section">Carreira</div>
            <div class="dev-panel__body">
                <button type="button" data-dev-action="criar-carreira">Criar carreira de teste</button>
                <button type="button" data-dev-action="rompimento-ilimitado">Rompimento ilimitado</button>
                <button type="button" data-dev-action="confianca-10">Confiança 10/10</button>
                <button type="button" data-dev-action="ir-qualquer-clube">Ir para qualquer clube</button>
                <button type="button" data-dev-action="simular-restante">Simular restante da temporada</button>
                <button type="button" data-dev-action="simular-5">Simular 5 temporadas</button>
                <button type="button" data-dev-action="simular-carreira">Simular carreira completa</button>
            </div>

            <div class="dev-panel__section">Pênaltis</div>
            <div class="dev-panel__body">
                <button type="button" data-dev-action="forcar-penaltis">Forçar empate no próximo mata-mata</button>
                <button type="button" data-dev-action="ir-mata-mata">Ir para o próximo mata-mata</button>
                <button type="button" data-dev-action="testar-animacao">Testar animação de pênaltis</button>
            </div>

            <div class="dev-panel__section">Elencos (dados)</div>
            <div class="dev-panel__body dev-panel__body--elencos">
                <label class="dev-label" for="dev-clube-busca">Pesquisar clube</label>
                <input id="dev-clube-busca" class="dev-input" type="search" placeholder="Ex.: Arsenal, Flamengo..." autocomplete="off">
                <select id="dev-clube-select" class="dev-input" size="6" aria-label="Clubes" data-native-select="true"></select>
                <div class="dev-elenco-meta" id="dev-elenco-meta">Selecione um clube para ver o elenco.</div>
                <div class="dev-elenco-lista" id="dev-elenco-lista"></div>
            </div>

            <div class="dev-panel__section">Sistema</div>
            <div class="dev-panel__body">
                <button type="button" data-dev-action="exportar">Exportar estado (JSON)</button>
                <button type="button" data-dev-action="resetar" class="dev-danger">Limpar todo o estado</button>
            </div>

            <div class="dev-panel__section">Partidas</div>
            <div class="dev-panel__body">
                <button type="button" data-dev-action="vitoria-definitiva">Vitória garantida</button>
            </div>

            <div class="dev-panel__status" aria-live="polite"></div>
        `;

        document.body.append(toggle);
        document.body.append(painel);
        statusEl = painel.querySelector(".dev-panel__status");

        toggle.addEventListener("click", () => {
            painel.hidden = !painel.hidden;
            toggle.style.display = painel.hidden ? "" : "none";
            if (!painel.hidden) inicializarAbaElencos();
        });
        painel.querySelector("[data-dev-close]").addEventListener("click", () => {
            painel.hidden = true;
            toggle.style.display = "";
        });
        painel.addEventListener("click", (e) => {
            const btn = e.target.closest("[data-dev-action]");
            if (btn) executar(btn.dataset.devAction);
        });
    }

    function listarClubesDev() {
        const mapa = new Map();
        const fonteClubes = (typeof CLUBES !== "undefined" && Array.isArray(CLUBES)) ? CLUBES : [];
        fonteClubes.forEach((c) => {
            if (!c || !c.id || c.tipo === "base") return;
            if (!mapa.has(c.id)) mapa.set(c.id, { id: c.id, nome: c.nome || c.id, liga: c.liga || "" });
        });
        // Garante clubes que existem nos jogadores mas não na lista de CLUBES.
        const jogadores = (typeof JOGADORES_REAIS !== "undefined" && Array.isArray(JOGADORES_REAIS)) ? JOGADORES_REAIS : [];
        jogadores.forEach((j) => {
            if (!j || !j.clube) return;
            if (!mapa.has(j.clube)) mapa.set(j.clube, { id: j.clube, nome: j.clube, liga: "" });
            (j.clubesHistoricos || []).forEach((h) => {
                if (h && h.clube && !mapa.has(h.clube)) mapa.set(h.clube, { id: h.clube, nome: h.clube, liga: "" });
            });
        });
        return [...mapa.values()].sort((a, b) => String(a.nome).localeCompare(String(b.nome), "pt-BR"));
    }

    function obterJogadoresDoClubeDev(clubeId, ano) {
        const jogadores = (typeof JOGADORES_REAIS !== "undefined" && Array.isArray(JOGADORES_REAIS)) ? JOGADORES_REAIS : [];
        const anoRef = Number.isFinite(Number(ano)) ? Number(ano) : (new Date().getFullYear());
        return jogadores.filter((j) => {
            if (!j) return false;
            if (Array.isArray(j.clubesHistoricos) && j.clubesHistoricos.length) {
                return j.clubesHistoricos.some((h) => {
                    const ini = Number(h.inicio);
                    const fim = h.fim == null ? 9999 : Number(h.fim);
                    return h.clube === clubeId && anoRef >= ini && anoRef <= fim;
                });
            }
            return j.clube === clubeId;
        }).sort((a, b) => {
            const pa = (String(a.posicao || "").toUpperCase());
            const pb = (String(b.posicao || "").toUpperCase());
            return pa.localeCompare(pb) || String(a.nome).localeCompare(String(b.nome), "pt-BR");
        });
    }

    let elencosDevInit = false;
    function inicializarAbaElencos() {
        if (!painel || elencosDevInit) return;
        const busca = painel.querySelector("#dev-clube-busca");
        const select = painel.querySelector("#dev-clube-select");
        const meta = painel.querySelector("#dev-elenco-meta");
        const lista = painel.querySelector("#dev-elenco-lista");
        if (!busca || !select || !meta || !lista) return;
        const clubes = listarClubesDev();

        function renderClubes(filtro = "") {
            const f = String(filtro || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
            const filtrados = clubes.filter((c) => {
                if (!f) return true;
                const alvo = `${c.nome} ${c.id} ${c.liga}`.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
                return alvo.includes(f);
            });
            select.innerHTML = "";
            filtrados.slice(0, 300).forEach((c) => {
                const opt = document.createElement("option");
                opt.value = c.id;
                opt.textContent = c.liga ? `${c.nome} — ${c.liga}` : c.nome;
                select.appendChild(opt);
            });
            meta.textContent = `${filtrados.length} clube(s) encontrado(s).`;
            if (filtrados.length && !select.value) {
                select.value = filtrados[0].id;
                renderElenco(filtrados[0].id);
            } else if (!filtrados.length) {
                lista.innerHTML = "";
            }
        }

        function renderElenco(clubeId) {
            const clube = clubes.find((c) => c.id === clubeId) || { id: clubeId, nome: clubeId, liga: "" };
            const anoAtual = (typeof carreira !== "undefined" && carreira && carreira.temporadaAtual) ? carreira.temporadaAtual : new Date().getFullYear();
            const jogadores = obterJogadoresDoClubeDev(clubeId, anoAtual);
            meta.textContent = `${clube.nome}${clube.liga ? " ("+clube.liga+")" : ""} — ${jogadores.length} jogador(es) no elenco em ${anoAtual}.`;
            if (!jogadores.length) {
                lista.innerHTML = '<div class="dev-elenco-vazio">Nenhum jogador encontrado para este clube/ano.</div>';
                return;
            }
            const linhas = jogadores.map((j) => {
                const idade = (Number.isFinite(Number(j.anoNascimento)) ? (anoAtual - Number(j.anoNascimento)) : "?");
                const pos = j.posicao || "?";
                const camisa = Array.isArray(j.camisa) && j.camisa.length ? ` #${j.camisa[0]}` : "";
                const fonte = j.fonteApi ? ' <span class="dev-tag">API</span>' : '';
                return `<div class="dev-elenco-item"><span class="dev-elenco-pos">${pos}</span><span class="dev-elenco-nome">${j.nome}${camisa}${fonte}</span><span class="dev-elenco-idade">${idade}a</span></div>`;
            }).join("");
            lista.innerHTML = `<div class="dev-elenco-head"><span>Pos</span><span>Nome</span><span>Idade</span></div>${linhas}`;
        }

        busca.addEventListener("input", () => renderClubes(busca.value));
        select.addEventListener("change", () => { if (select.value) renderElenco(select.value); });
        renderClubes("");
        elencosDevInit = true;
    }

    function alternar() {
        if (!painel) montarPainel();
        painel.hidden = !painel.hidden;
        toggle.style.display = painel.hidden ? "" : "none";
        if (!painel.hidden) inicializarAbaElencos();
    }

    document.addEventListener("keydown", (e) => {
        if (e.ctrlKey && e.shiftKey && (e.key === "D" || e.key === "d")) {
            e.preventDefault();
            alternar();
        }
    });

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", montarPainel);
    } else {
        montarPainel();
    }
})();