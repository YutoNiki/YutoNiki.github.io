(() => {
  const STORAGE_KEY = "yutoniki-lang";
  const langButtons = document.querySelectorAll("[data-lang-choice]");
  const updatedEls = document.querySelectorAll("[data-last-updated]");
  const menuToggle = document.getElementById("menuToggle");
  const mobileMenu = document.getElementById("mobileMenu");

  function getLastUpdatedDate() {
    const parsed = new Date(document.lastModified);
    const date = Number.isNaN(parsed.getTime()) ? new Date() : parsed;
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const dd = String(date.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  }

  const lastUpdatedStr = getLastUpdatedDate();

  function renderLastUpdated(lang) {
    const prefix = lang === "ja" ? "更新" : "Updated";
    updatedEls.forEach((el) => {
      el.textContent = `${prefix} ${lastUpdatedStr}`;
    });
  }

  function applyLanguage(lang) {
    const normalized = lang === "ja" ? "ja" : "en";
    document.documentElement.lang = normalized;

    document.querySelectorAll("[data-en][data-ja]").forEach((el) => {
      const value = el.dataset[normalized];
      if (typeof value === "string") {
        el.textContent = value;
      }
    });

    langButtons.forEach((btn) => {
      const isActive = btn.dataset.langChoice === normalized;
      btn.setAttribute("aria-pressed", String(isActive));
    });

    renderLastUpdated(normalized);

    try {
      localStorage.setItem(STORAGE_KEY, normalized);
    } catch {
      // Ignore storage errors in restricted environments
    }
  }

  langButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      applyLanguage(btn.dataset.langChoice);
    });
  });

  // Initialize language (default: English, matching original site)
  let initialLang = "en";
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "en" || saved === "ja") {
      initialLang = saved;
    }
  } catch {
    // Ignore storage errors
  }
  applyLanguage(initialLang);

  // Mobile menu
  if (menuToggle && mobileMenu) {
    const setMenuOpen = (open) => {
      menuToggle.setAttribute("aria-expanded", String(open));
      mobileMenu.classList.toggle("is-open", open);
    };

    menuToggle.addEventListener("click", () => {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      setMenuOpen(!isOpen);
    });

    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 820) {
        setMenuOpen(false);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    });
  }
})();
