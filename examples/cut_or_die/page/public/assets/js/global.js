(() => {
  const setNavState = (isOpen) => {
    const button = document.getElementById("mobile-menu-btn");
    const panel = document.getElementById("mobile-menu");

    if (!button || !panel) {
      return;
    }

    button.setAttribute("aria-expanded", isOpen ? "true" : "false");
    panel.classList.toggle("is-open", isOpen);
    document.documentElement.classList.toggle("mobile-nav-open", isOpen);
    document.body.classList.toggle("mobile-nav-open", isOpen);
  };

  const initMobileMenu = () => {
    const button = document.getElementById("mobile-menu-btn");
    const panel = document.getElementById("mobile-menu");

    if (!button || !panel) {
      return;
    }

    setNavState(false);

    button.addEventListener("click", () => {
      const next = button.getAttribute("aria-expanded") !== "true";
      setNavState(next);
    });

    panel.querySelectorAll("a[href]").forEach((link) => {
      link.addEventListener("click", () => setNavState(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        setNavState(false);
      }
    });
  };

  const initAnchorLinks = () => {
    document.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener("click", (event) => {
        const href = link.getAttribute("href");

        if (!href || href === "#") {
          return;
        }

        const target = document.querySelector(href);

        if (!target) {
          return;
        }

        event.preventDefault();
        target.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
      });
    });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      initMobileMenu();
      initAnchorLinks();
    });
  } else {
    initMobileMenu();
    initAnchorLinks();
  }
})();
