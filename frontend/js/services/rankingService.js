import { DEMO_RANKING } from "../data/mockRanking.js";

const VALID_CLASSES = new Set([
  "Dark Knight",
  "Dark Wizard",
  "Fairy Elf",
  "Soul Master",
  "Magic Gladiator",
  "Dark Lord",
]);

/**
 * Normaliza un registro proveniente del backend para garantizar tipos y valores seguros.
 */
function normalizePlayer(rawPlayer, index) {
  if (!rawPlayer || typeof rawPlayer !== "object") {
    return null;
  }

  const name = String(rawPlayer.name ?? rawPlayer.character ?? "").trim();
  if (!name) {
    return null;
  }

  const rawClass = String(rawPlayer.className ?? rawPlayer.class ?? "").trim();
  const className = VALID_CLASSES.has(rawClass) ? rawClass : rawClass || "Aventurero";

  const levelValue = Number(rawPlayer.level);
  const resetsValue = Number(rawPlayer.resets);
  const positionValue = Number(rawPlayer.position ?? rawPlayer.rank);

  return {
    position: Number.isFinite(positionValue) && positionValue > 0 ? Math.trunc(positionValue) : index + 1,
    name: name.slice(0, 32),
    className: className.slice(0, 32),
    level: Number.isFinite(levelValue) && levelValue >= 0 ? Math.trunc(levelValue) : 1,
    resets: Number.isFinite(resetsValue) && resetsValue >= 0 ? Math.trunc(resetsValue) : 0,
  };
}

function extractPlayersArray(payload) {
  if (Array.isArray(payload)) {
    return payload;
  }
  if (payload && typeof payload === "object") {
    if (Array.isArray(payload.players)) {
      return payload.players;
    }
    if (Array.isArray(payload.data)) {
      return payload.data;
    }
  }
  throw new Error("El formato de respuesta del ranking no es válido.");
}

/**
 * Obtiene el ranking desde el backend configurado o devuelve datos de demostración locales.
 */
export async function fetchRankingData(endpoint, { timeoutMs = 8000 } = {}) {
  const cleanEndpoint = typeof endpoint === "string" ? endpoint.trim() : "";

  if (!cleanEndpoint) {
    return {
      source: "demo",
      players: DEMO_RANKING.map((player) => ({ ...player })),
    };
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(cleanEndpoint, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`Error del servidor (${response.status}).`);
    }

    const payload = await response.json();
    const rawList = extractPlayersArray(payload);

    const players = rawList
      .map((item, idx) => normalizePlayer(item, idx))
      .filter(Boolean)
      .sort((a, b) => a.position - b.position || b.resets - a.resets || b.level - a.level);

    return {
      source: "backend",
      players,
    };
  } finally {
    window.clearTimeout(timeoutId);
  }
}
