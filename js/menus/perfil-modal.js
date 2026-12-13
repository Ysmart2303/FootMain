(function () {
  "use strict";

  const modal = document.getElementById("modal-perfil");
  if (!modal) return;

  const dialogo = modal.querySelector(".perfil-ficha");
  const campos = {
    nome: document.getElementById("perfil-nome"),
    idade: document.getElementById("perfil-idade"),
    ano: document.getElementById("perfil-ano"),
    clube: document.getElementById("perfil-clube"),
    selecao: document.getElementById("perfil-selecao"),
  };
  const resumo = {
    nome: document.getElementById("resumo-perfil-nome"),
    idade: document.getElementById("resumo-perfil-idade"),
    ano: document.getElementById("resumo-perfil-ano"),
    clube: document.getElementById("resumo-perfil-clube"),
    selecao: document.getElementById("resumo-perfil-selecao"),
    avatar: document.getElementById("resumo-perfil-avatar"),
  };

  let ultimoFoco = null;
  let sincronizacaoAgendada = false;

  function texto(elemento, alternativa) {
    if (!elemento) return alternativa;
    const valor = elemento.textContent.replace(/\s+/g, " ").trim();
    return valor || alternativa;
  }

  function sincronizar() {
    sincronizacaoAgendada = false;
    const nome = texto(campos.nome, "Jogador");
    const idade = texto(campos.idade, "0");
    const ano = texto(campos.ano, "2024");

    if (resumo.nome) resumo.nome.textContent = nome;
    if (resumo.idade) resumo.idade.textContent = idade;
    if (resumo.ano) resumo.ano.textContent = ano;
    if (resumo.clube)
      resumo.clube.textContent = texto(campos.clube, "Sem clube");
    if (resumo.selecao)
      resumo.selecao.textContent = texto(campos.selecao, "Sem seleção");
    if (resumo.avatar) {
      const clube =
        typeof obterClubeParaExibicao === "function" &&
        typeof obterCarreiraAtual === "function"
          ? obterClubeParaExibicao(obterCarreiraAtual().clube)
          : null;
      if (clube && typeof htmlEscudoClube === "function") {
        resumo.avatar.innerHTML = htmlEscudoClube(clube, "medio");
        resumo.avatar.classList.add("player-strip__avatar--escudo");
      } else {
        const inicial = nome.trim().charAt(0).toUpperCase();
        resumo.avatar.textContent = inicial || "J";
        resumo.avatar.classList.remove("player-strip__avatar--escudo");
      }
    }
  }

  function agendarSincronizacao() {
    if (sincronizacaoAgendada) return;
    sincronizacaoAgendada = true;
    requestAnimationFrame(sincronizar);
  }

  function abrir(gatilho) {
    if (!modal.hidden) return;
    ultimoFoco =
      gatilho instanceof HTMLElement ? gatilho : document.activeElement;
    sincronizar();
    modal.hidden = false;
    document.body.classList.add("perfil-aberto");
    (dialogo || modal).focus({ preventScroll: true });
  }

  function fechar() {
    if (modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove("perfil-aberto");
    if (ultimoFoco instanceof HTMLElement) ultimoFoco.focus();
    ultimoFoco = null;
  }

  document.getElementById("abrir-perfil")?.addEventListener("click", (evento) => {
    abrir(evento.currentTarget);
  });

  document.getElementById("fechar-perfil")?.addEventListener("click", fechar);

  document
    .getElementById("mobile-action-perfil")
    ?.addEventListener("click", (evento) => {
      const menu = document.getElementById("mobile-action-menu");
      const botaoMais = document.getElementById("mobile-action-more");
      if (menu) menu.hidden = true;
      if (botaoMais) botaoMais.setAttribute("aria-expanded", "false");
      abrir(botaoMais || evento.currentTarget);
    });

  modal.addEventListener("click", (evento) => {
    if (evento.target === modal) fechar();
  });

  document.addEventListener("keydown", (evento) => {
    if (modal.hidden) return;
    if (evento.key === "Escape") {
      evento.preventDefault();
      fechar();
      return;
    }
    if (evento.key !== "Tab" || !dialogo) return;
    const focaveis = [...dialogo.querySelectorAll("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])")].filter(
      (elemento) =>
        !elemento.disabled && elemento.offsetParent !== null,
    );
    if (!focaveis.length) return;
    const primeiro = focaveis[0];
    const ultimo = focaveis[focaveis.length - 1];
    if (evento.shiftKey && document.activeElement === primeiro) {
      evento.preventDefault();
      ultimo.focus();
    } else if (!evento.shiftKey && document.activeElement === ultimo) {
      evento.preventDefault();
      primeiro.focus();
    }
  });

  Object.values(campos).forEach((campo) => {
    if (!campo) return;
    new MutationObserver(agendarSincronizacao).observe(campo, {
      childList: true,
      characterData: true,
      subtree: true,
    });
  });

  window.FootMainPerfil = { abrir, fechar, sincronizar };
  sincronizar();
})();
