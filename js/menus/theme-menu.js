(() => {
    const themeKey = "footmain-theme";
    const fastSimulationKey = "footmain-fast-simulation";
    const menu = document.getElementById("side-menu");
    const menuToggle = document.getElementById("menu-toggle");
    const menuClose = document.getElementById("menu-close");
    const backdrop = document.getElementById("menu-backdrop");
    const themeButtons = document.querySelectorAll("[data-theme-choice]");
    const clearStorageButton = document.getElementById("clear-storage");
    const fastSimulationToggle = document.getElementById("fast-simulation-toggle");

    function readSavedTheme() {
        try {
            const savedTheme = localStorage.getItem(themeKey);
            return savedTheme === "light" || savedTheme === "dark" ? savedTheme : "dark";
        } catch (error) {
            console.error("Não foi possível carregar o tema salvo:", error);
            return "dark";
        }
    }

    function readFastSimulation() {
        try {
            return localStorage.getItem(fastSimulationKey) === "true";
        } catch (error) {
            console.error("Não foi possível carregar o modo de simulação:", error);
            return false;
        }
    }

    function applyTheme(theme, save = true) {
        document.documentElement.dataset.theme = theme;

        themeButtons.forEach((button) => {
            button.setAttribute("aria-pressed", String(button.dataset.themeChoice === theme));
        });

        if (save) {
            try {
                localStorage.setItem(themeKey, theme);
            } catch (error) {
                console.error("Não foi possível salvar o tema escolhido:", error);
            }
        }
    }

    function applyFastSimulation(isEnabled, save = true) {
        document.documentElement.dataset.fastSimulation = String(isEnabled);
        if (fastSimulationToggle) fastSimulationToggle.checked = isEnabled;

        if (save) {
            try {
                localStorage.setItem(fastSimulationKey, String(isEnabled));
            } catch (error) {
                console.error("Não foi possível salvar o modo de simulação:", error);
            }
        }
    }

    function setMenuOpen(isOpen) {
        if (!menu || !menuToggle || !menuClose || !backdrop) return;
        menu.classList.toggle("is-open", isOpen);
        menu.setAttribute("aria-hidden", String(!isOpen));
        menu.inert = !isOpen;
        menuToggle.setAttribute("aria-expanded", String(isOpen));
        backdrop.hidden = !isOpen;

        if (isOpen) {
            menuClose.focus();
        } else {
            menuToggle.focus();
        }
    }

    applyTheme(readSavedTheme(), false);
    applyFastSimulation(readFastSimulation(), false);

    menuToggle?.addEventListener("click", () => setMenuOpen(true));
    menuClose?.addEventListener("click", () => setMenuOpen(false));
    backdrop?.addEventListener("click", () => setMenuOpen(false));

    themeButtons.forEach((button) => {
        button.addEventListener("click", () => applyTheme(button.dataset.themeChoice));
    });

    fastSimulationToggle?.addEventListener("change", () => {
        applyFastSimulation(fastSimulationToggle.checked);
    });

    clearStorageButton?.addEventListener("click", () => {
        const confirmado = window.confirm(
            "Isso apagará todos os dados salvos neste navegador, incluindo carreiras e preferências. Deseja continuar?"
        );
        if (!confirmado) return;

        localStorage.clear();
        location.reload();
    });

    document.addEventListener("keydown", (event) => {
        if (!menu || !menu.classList.contains("is-open")) return;

        if (event.key === "Escape") {
            setMenuOpen(false);
            return;
        }

        if (event.key === "Tab") {
            const focusableElements = menu.querySelectorAll(
                'button:not([disabled]), a[href], summary, input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
            );
            const firstElement = focusableElements[0];
            const lastElement = focusableElements[focusableElements.length - 1];

            if (event.shiftKey && document.activeElement === firstElement) {
                event.preventDefault();
                lastElement.focus();
            } else if (!event.shiftKey && document.activeElement === lastElement) {
                event.preventDefault();
                firstElement.focus();
            }
        }
    });
})();

document.querySelectorAll('#links a[href^="#"]').forEach((link) => {
    link.addEventListener('click', () => {
        const alvo = document.querySelector(link.getAttribute('href'));
        const detalhe = alvo?.querySelector('details.secao-colapsavel');
        if (detalhe) detalhe.open = true;
    });
});