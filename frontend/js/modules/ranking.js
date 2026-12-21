import { SERVER_CONFIG } from "../config.js";
import { fetchRankingData } from "../services/rankingService.js";

function createCell(text, { label, className = "" } = {}) {
  const cell = document.createElement("td");
  if (className) {
    cell.className = className;
  }
  if (label) {
    cell.dataset.label = label;
  }
  cell.textContent = text;
  return cell;
}

function createPositionCell(position) {
  const cell = document.createElement("td");
  cell.className = "ranking__col-pos";
  cell.dataset.label = "Posición";

  const badge = document.createElement("span");
  badge.className = "ranking__rank";
  if (position >= 1 && position <= 3) {
    badge.classList.add(`ranking__rank--${position}`);
  }
  badge.textContent = `#${position}`;
  cell.appendChild(badge);
  return cell;
}

function createClassCell(className) {
  const cell = document.createElement("td");
  cell.dataset.label = "Clase";

  const pill = document.createElement("span");
  pill.className = "ranking__class";
  pill.textContent = className;
  cell.appendChild(pill);
  return cell;
}

function renderMessageRow(tbody, message, { isError = false } = {}) {
  tbody.replaceChildren();
  const row = document.createElement("tr");
  const cell = document.createElement("td");
  cell.colSpan = 5;
  cell.className = "ranking__message-cell";
  if (isError) {
    cell.classList.add("ranking__message-cell--error");
  }
  cell.textContent = message;
  row.appendChild(cell);
  tbody.appendChild(row);
}

function renderPlayerRows(tbody, players) {
  const fragment = document.createDocumentFragment();

  players.forEach((player) => {
    const row = document.createElement("tr");

    const posCell = createPositionCell(player.position);
    const nameCell = createCell(player.name, {
      label: "Personaje",
      className: "ranking__player",
    });
    const classCell = createClassCell(player.className);
    const levelCell = createCell(String(player.level), {
      label: "Nivel",
      className: "ranking__col-num",
    });
    const resetsCell = createCell(String(player.resets), {
      label: "Resets",
      className: "ranking__col-num ranking__resets",
    });

    row.append(posCell, nameCell, classCell, levelCell, resetsCell);
    fragment.appendChild(row);
  });

  tbody.replaceChildren(fragment);
}

function getVisiblePageItems(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const items = [1];
  const windowStart = Math.max(2, currentPage - 1);
  const windowEnd = Math.min(totalPages - 1, currentPage + 1);

  if (windowStart > 2) {
    items.push("ellipsis");
  }

  for (let page = windowStart; page <= windowEnd; page += 1) {
    items.push(page);
  }

  if (windowEnd < totalPages - 1) {
    items.push("ellipsis");
  }

  items.push(totalPages);
  return items;
}

function createPageButton(label, { ariaLabel, disabled = false, active = false, isNav = false, onClick } = {}) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "ranking__page-btn";
  if (isNav) {
    button.classList.add("ranking__page-btn--nav");
  }
  if (active) {
    button.classList.add("is-active");
    button.setAttribute("aria-current", "page");
  }
  if (ariaLabel) {
    button.setAttribute("aria-label", ariaLabel);
  }
  button.disabled = disabled;
  button.textContent = label;
  if (!disabled && !active && typeof onClick === "function") {
    button.addEventListener("click", onClick);
  }
  return button;
}

function renderPagination(paginationEl, { currentPage, totalPages, onPageChange }) {
  if (!paginationEl) {
    return;
  }

  if (totalPages <= 1) {
    paginationEl.replaceChildren();
    paginationEl.hidden = true;
    return;
  }

  const fragment = document.createDocumentFragment();

  fragment.appendChild(
    createPageButton("Anterior", {
      ariaLabel: "Página anterior",
      disabled: currentPage <= 1,
      isNav: true,
      onClick: () => onPageChange(currentPage - 1),
    }),
  );

  getVisiblePageItems(currentPage, totalPages).forEach((item) => {
    if (item === "ellipsis") {
      const dots = document.createElement("span");
      dots.className = "ranking__page-ellipsis";
      dots.setAttribute("aria-hidden", "true");
      dots.textContent = "…";
      fragment.appendChild(dots);
      return;
    }

    fragment.appendChild(
      createPageButton(String(item), {
        ariaLabel: `Ir a la página ${item}`,
        active: item === currentPage,
        onClick: () => onPageChange(item),
      }),
    );
  });

  fragment.appendChild(
    createPageButton("Siguiente", {
      ariaLabel: "Página siguiente",
      disabled: currentPage >= totalPages,
      isNav: true,
      onClick: () => onPageChange(currentPage + 1),
    }),
  );

  paginationEl.replaceChildren(fragment);
  paginationEl.hidden = false;
}

/**
 * Inicializa la sección de ranking con filtros locales, paginación y carga preparada para backend.
 */
export function initRanking() {
  const section = document.querySelector("#ranking");
  const panel = section?.querySelector(".ranking__panel");
  const tbody = document.querySelector("#ranking-body");
  const paginationEl = document.querySelector("#ranking-pagination");
  const statusEl = document.querySelector("#ranking-status");
  const countEl = document.querySelector("#ranking-count");
  const searchInput = document.querySelector("#ranking-search");
  const classSelect = document.querySelector("#ranking-class-filter");
  const refreshButton = document.querySelector("#ranking-refresh");

  if (!section || !tbody || !statusEl) {
    return;
  }

  const endpoint = section.dataset.rankingEndpoint?.trim() || SERVER_CONFIG.ranking.endpoint;
  const pageSize =
    Number.isFinite(Number(SERVER_CONFIG.ranking.pageSize)) && Number(SERVER_CONFIG.ranking.pageSize) > 0
      ? Math.trunc(Number(SERVER_CONFIG.ranking.pageSize))
      : 10;

  let allPlayers = [];
  let currentPage = 1;
  let dataSource = "demo";
  let isLoading = false;

  const handlePageChange = (nextPage) => {
    currentPage = nextPage;
    applyFilters();

    if (panel) {
      const top = panel.getBoundingClientRect().top;
      if (top < 96) {
        const prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
        panel.scrollIntoView({
          behavior: prefersReducedMotion ? "auto" : "smooth",
          block: "start",
        });
      }
    }
  };

  const applyFilters = () => {
    const query = (searchInput?.value ?? "").trim().toLowerCase();
    const selectedClass = classSelect?.value ?? "all";

    const filtered = allPlayers.filter((player) => {
      const matchesClass = selectedClass === "all" || player.className === selectedClass;
      const matchesName = !query || player.name.toLowerCase().includes(query);
      return matchesClass && matchesName;
    });

    if (allPlayers.length === 0) {
      currentPage = 1;
      if (countEl) {
        countEl.textContent = "0 de 0 jugadores";
      }
      renderPagination(paginationEl, { currentPage: 1, totalPages: 0, onPageChange: handlePageChange });
      renderMessageRow(tbody, "Todavía no hay jugadores registrados en el ranking.");
      return;
    }

    if (filtered.length === 0) {
      currentPage = 1;
      if (countEl) {
        countEl.textContent = `0 de ${allPlayers.length} jugadores`;
      }
      renderPagination(paginationEl, { currentPage: 1, totalPages: 0, onPageChange: handlePageChange });
      renderMessageRow(tbody, "No se encontraron personajes con los filtros seleccionados.");
      return;
    }

    const totalPages = Math.ceil(filtered.length / pageSize);
    currentPage = Math.min(Math.max(1, currentPage), totalPages);

    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = Math.min(startIndex + pageSize, filtered.length);
    const pagePlayers = filtered.slice(startIndex, endIndex);

    if (countEl) {
      if (totalPages > 1) {
        const filteredSuffix =
          filtered.length !== allPlayers.length ? ` (filtrados de ${allPlayers.length})` : "";
        countEl.textContent =
          `Mostrando ${startIndex + 1}–${endIndex} de ${filtered.length} jugadores${filteredSuffix} · Página ${currentPage} de ${totalPages}`;
      } else {
        countEl.textContent = `${filtered.length} de ${allPlayers.length} jugadores`;
      }
    }

    renderPlayerRows(tbody, pagePlayers);
    renderPagination(paginationEl, { currentPage, totalPages, onPageChange: handlePageChange });
  };

  const loadRanking = async () => {
    if (isLoading) {
      return;
    }
    isLoading = true;

    if (refreshButton) {
      refreshButton.disabled = true;
    }
    statusEl.textContent = "Cargando clasificación...";
    renderPagination(paginationEl, { currentPage: 1, totalPages: 0, onPageChange: handlePageChange });
    renderMessageRow(tbody, "Consultando clasificación del servidor...");

    try {
      const result = await fetchRankingData(`${endpoint}?limit=100`, {
        timeoutMs: SERVER_CONFIG.ranking.timeoutMs,
      });

      allPlayers = result.players;
      dataSource = result.source;

      applyFilters();

      if (dataSource === "demo") {
        statusEl.textContent =
          "Vista previa con datos de ejemplo. Configura el endpoint del servidor para mostrar el ranking en vivo.";
      } else {
        const formattedTime = new Intl.DateTimeFormat("es-ES", {
          hour: "2-digit",
          minute: "2-digit",
        }).format(new Date());
        statusEl.textContent = `Clasificación actualizada desde el servidor (${formattedTime}).`;
      }
    } catch (error) {
      allPlayers = [];
      currentPage = 1;
      renderPagination(paginationEl, { currentPage: 1, totalPages: 0, onPageChange: handlePageChange });
      if (countEl) {
        countEl.textContent = "0 jugadores";
      }
      const message =
        error instanceof Error && error.name === "AbortError"
          ? "La consulta al servidor tardó demasiado. Intenta actualizar nuevamente."
          : "No fue posible obtener el ranking del servidor en este momento.";

      statusEl.textContent = message;
      renderMessageRow(tbody, message, { isError: true });
    } finally {
      isLoading = false;
      if (refreshButton) {
        refreshButton.disabled = false;
      }
    }
  };

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      currentPage = 1;
      applyFilters();
    });
  }

  if (classSelect) {
    classSelect.addEventListener("change", () => {
      currentPage = 1;
      applyFilters();
    });
  }

  if (refreshButton) {
    refreshButton.addEventListener("click", () => {
      loadRanking();
    });
  }

  loadRanking();
}
