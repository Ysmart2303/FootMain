"use strict";

window.addEventListener(
  "error",
  (evento) => {
    if (evento.target && evento.target !== window) {
      const recurso =
        evento.target.currentSrc ||
        evento.target.src ||
        evento.target.href ||
        evento.target;
      console.error("[FootMain] Falha ao carregar recurso:", recurso, evento);
      return;
    }

    console.error(
      "[FootMain] Erro JavaScript não tratado:",
      evento.error || evento.message,
      {
        arquivo: evento.filename,
        linha: evento.lineno,
        coluna: evento.colno,
      },
    );
  },
  true,
);

window.addEventListener("unhandledrejection", (evento) => {
  console.error(
    "[FootMain] Promise rejeitada sem tratamento:",
    evento.reason,
  );
});
