const MOBILE_BREAKPOINT = "(min-width: 48rem)";

/**
 * Inicializa la barra de navegación responsiva, estado de scroll y enlace activo.
 */
export function initNavigation() {
  const header = document.querySelector(".site-header");
  const toggleButton = document.querySelector("[data-nav-toggle]");
  const nav = document.querySelector("#site-nav");
  const navLinks = Array.from(document.querySelectorAll(".site-nav__link"));
  const navActionButtons = Array.from(document.querySelectorAll(".site-nav [data-pending-action]"));

  if (!header || !toggleButton || !nav) {
    return;
  }

  const desktopQuery = window.matchMedia(MOBILE_BREAKPOINT);

  const setMenuOpen = (isOpen, { restoreFocus = false } = {}) => {
    const openState = Boolean(isOpen) && !desktopQuery.matches;
    toggleButton.setAttribute("aria-expanded", String(openState));
    toggleButton.setAttribute(
      "aria-label",
      openState ? "Cerrar menú de navegación" : "Abrir menú de navegación",
    );
    nav.dataset.open = String(openState);
    header.classList.toggle("is-menu-open", openState);

    if (!openState && restoreFocus) {
      toggleButton.focus();
    }
  };

  setMenuOpen(false);

  toggleButton.addEventListener("click", () => {
    const isExpanded = toggleButton.getAttribute("aria-expanded") === "true";
    setMenuOpen(!isExpanded);
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      setMenuOpen(false);
    });
  });

  navActionButtons.forEach((button) => {
    button.addEventListener("click", () => {
      setMenuOpen(false);
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && toggleButton.getAttribute("aria-expanded") === "true") {
      setMenuOpen(false, { restoreFocus: true });
    }
  });

  document.addEventListener("click", (event) => {
    if (
      toggleButton.getAttribute("aria-expanded") === "true" &&
      !header.contains(event.target)
    ) {
      setMenuOpen(false);
    }
  });

  desktopQuery.addEventListener("change", (event) => {
    if (event.matches) {
      setMenuOpen(false);
    }
  });

  const updateScrollState = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 24);
  };

  updateScrollState();
  window.addEventListener("scroll", updateScrollState, { passive: true });

  initActiveSectionObserver(navLinks);
}

function initActiveSectionObserver(navLinks) {
  if (!("IntersectionObserver" in window) || navLinks.length === 0) {
    return;
  }

  const linkBySectionId = new Map();
  navLinks.forEach((link) => {
    const href = link.getAttribute("href") ?? "";
    if (href.startsWith("#")) {
      linkBySectionId.set(href.slice(1), link);
    }
  });

  const sections = Array.from(linkBySectionId.keys())
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if (sections.length === 0) {
    return;
  }

  const setActiveLink = (activeId) => {
    linkBySectionId.forEach((link, id) => {
      const isCurrent = id === activeId;
      link.classList.toggle("is-active", isCurrent);
      if (isCurrent) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  };

  setActiveLink(sections[0].id);

  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

      if (visible.length > 0) {
        setActiveLink(visible[0].target.id);
      }
    },
    {
      rootMargin: "-35% 0px -50% 0px",
      threshold: [0.1, 0.4, 0.7],
    },
  );

  sections.forEach((section) => observer.observe(section));
}
