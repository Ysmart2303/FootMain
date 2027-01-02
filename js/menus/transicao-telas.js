/* FootMain — transição suave entre telas. */
(() => {
  "use strict";

  const CHAVE_TEXTO = "footmain_transicao_texto";
  const DURACAO_SAIDA = 240;
  let emNavegacao = false;

  function criarOverlay(texto) {
    const overlay = document.createElement("div");
    overlay.id = "footmain-transicao";
    overlay.className = "footmain-transicao-tela";
    overlay.setAttribute("role", "status");
    overlay.setAttribute("aria-live", "polite");
    overlay.setAttribute("aria-busy", "true");
    overlay.innerHTML =
      '<div class="footmain-loading-spinner" aria-hidden="true"></div>' +
      '<p class="footmain-loading-texto"></p>';
    overlay.querySelector(".footmain-loading-texto").textContent = texto;
    (document.body || document.documentElement).append(overlay);
    return overlay;
  }

  function mostrar(texto = "Carregando...") {
    let overlay = document.getElementById("footmain-transicao");
    if (!overlay) overlay = criarOverlay(texto);
    overlay.classList.remove("saindo");
    overlay.querySelector(".footmain-loading-texto").textContent = texto;
    return overlay;
  }

  function ocultar(overlay) {
    const alvo = overlay || document.getElementById("footmain-transicao");
    if (!alvo || alvo.classList.contains("saindo")) return;
    alvo.classList.add("saindo");
    window.setTimeout(() => {
      if (alvo.parentNode) alvo.parentNode.removeChild(alvo);
      document.body.classList.remove("footmain-pagina-saindo");
    }, 300);
  }

  function navegar(url, texto = "Carregando...") {
    if (emNavegacao) return;
    emNavegacao = true;
    try {
      sessionStorage.setItem(CHAVE_TEXTO, texto);
    } catch {
      /* armazenamento de sessão indisponível */
    }
    mostrar(texto);
    document.body.classList.add("footmain-pagina-saindo");
    window.setTimeout(() => {
      location.assign(url);
    }, DURACAO_SAIDA);
  }

  function textoParaLink(link) {
    if (link.dataset.transicaoTexto) return link.dataset.transicaoTexto;
    const destino = link.getAttribute("href") || "";
    if (destino.startsWith("jogador.html")) return "Abrindo seu jogador...";
    if (destino.startsWith("inicio.html")) return "Carregando tela inicial...";
    if (destino.startsWith("configuracoes.html")) return "Abrindo configurações...";
    return "Abrindo FootMain...";
  }

  function iniciar() {
    const overlayInicial = window.__footmainTransicaoInicial || null;
    window.__footmainTransicaoInicial = null;
    let texto = null;
    try {
      texto = sessionStorage.getItem(CHAVE_TEXTO);
      sessionStorage.removeItem(CHAVE_TEXTO);
    } catch {
      /* armazenamento de sessão indisponível */
    }

    if (overlayInicial || texto) {
      const overlay = overlayInicial || mostrar(texto);
      let concluido = false;
      const finalizar = () => {
        if (concluido) return;
        concluido = true;
        window.setTimeout(() => ocultar(overlay), 180);
      };
      if (document.readyState === "complete") finalizar();
      else window.addEventListener("load", finalizar, { once: true });
      window.setTimeout(finalizar, 2500);
      window.addEventListener("pageshow", (evento) => {
        if (evento.persisted) finalizar();
      });
    }

    document.addEventListener("click", (evento) => {
      if (
        evento.defaultPrevented ||
        evento.button !== 0 ||
        evento.metaKey ||
        evento.ctrlKey ||
        evento.shiftKey ||
        evento.altKey
      )
        return;
      const link = evento.target.closest("a[data-transicao]");
      if (!link || link.target === "_blank") return;
      const href = link.getAttribute("href");
      if (!href || href.startsWith("#")) return;
      evento.preventDefault();
      navegar(href, textoParaLink(link));
    });
  }

  window.FootMainTransicao = { navegar, mostrar, ocultar };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciar);
  } else {
    iniciar();
  }
})();
