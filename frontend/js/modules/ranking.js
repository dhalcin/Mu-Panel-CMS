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

/**
 * Inicializa la sección de ranking con filtros locales y carga preparada para backend.
 */
export function initRanking() {
  const section = document.querySelector("#ranking");
  const tbody = document.querySelector("#ranking-body");
  const statusEl = document.querySelector("#ranking-status");
  const countEl = document.querySelector("#ranking-count");
  const searchInput = document.querySelector("#ranking-search");
  const classSelect = document.querySelector("#ranking-class-filter");
  const refreshButton = document.querySelector("#ranking-refresh");

  if (!section || !tbody || !statusEl) {
    return;
  }

  const endpoint = section.dataset.rankingEndpoint?.trim() || SERVER_CONFIG.ranking.endpoint;

  let allPlayers = [];
  let dataSource = "demo";
  let isLoading = false;

  const applyFilters = () => {
    const query = (searchInput?.value ?? "").trim().toLowerCase();
    const selectedClass = classSelect?.value ?? "all";

    const filtered = allPlayers.filter((player) => {
      const matchesClass = selectedClass === "all" || player.className === selectedClass;
      const matchesName = !query || player.name.toLowerCase().includes(query);
      return matchesClass && matchesName;
    });

    if (countEl) {
      countEl.textContent = `${filtered.length} de ${allPlayers.length} jugadores`;
    }

    if (allPlayers.length === 0) {
      renderMessageRow(tbody, "Todavía no hay jugadores registrados en el ranking.");
      return;
    }

    if (filtered.length === 0) {
      renderMessageRow(tbody, "No se encontraron personajes con los filtros seleccionados.");
      return;
    }

    renderPlayerRows(tbody, filtered);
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
    searchInput.addEventListener("input", applyFilters);
  }

  if (classSelect) {
    classSelect.addEventListener("change", applyFilters);
  }

  if (refreshButton) {
    refreshButton.addEventListener("click", () => {
      loadRanking();
    });
  }

  loadRanking();
}
