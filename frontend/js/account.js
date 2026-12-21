import { SERVER_CONFIG } from "./config.js";

const ACCOUNT_SUMMARY_KEY = "accountSummary";

function redirectToLogin() {
  window.location.replace(SERVER_CONFIG.actions.loginUrl);
}

function loadAccountSummary() {
  const raw = sessionStorage.getItem(ACCOUNT_SUMMARY_KEY);
  if (!raw) {
    return null;
  }

  try {
    const data = JSON.parse(raw);
    if (!data || typeof data !== "object" || typeof data.username !== "string" || !data.username.trim()) {
      return null;
    }

    const characters = Array.isArray(data.characters) ? data.characters : [];
    const characterCount =
      typeof data.character_count === "number" && Number.isFinite(data.character_count)
        ? Math.max(0, Math.trunc(data.character_count))
        : characters.length;

    return {
      username: data.username.trim(),
      character_count: characterCount,
      characters,
    };
  } catch {
    return null;
  }
}

function createStatElement(label, value, { gold = false } = {}) {
  const wrap = document.createElement("div");
  wrap.className = "account-char__stat";

  const labelEl = document.createElement("span");
  labelEl.className = "account-char__stat-label";
  labelEl.textContent = label;

  const valueEl = document.createElement("span");
  valueEl.className = "account-char__stat-value";
  if (gold) {
    valueEl.classList.add("account-char__stat-value--gold");
  }
  valueEl.textContent = String(value);

  wrap.append(labelEl, valueEl);
  return wrap;
}

function createCharacterCard(character) {
  const card = document.createElement("article");
  card.className = "account-char";

  const head = document.createElement("div");
  head.className = "account-char__head";

  const nameEl = document.createElement("h3");
  nameEl.className = "account-char__name";
  nameEl.textContent = String(character?.name ?? "Sin nombre");

  const classEl = document.createElement("span");
  classEl.className = "account-char__class";
  classEl.textContent = String(character?.class_name ?? "Aventurero");

  head.append(nameEl, classEl);

  const stats = document.createElement("div");
  stats.className = "account-char__stats";

  const level = Number.isFinite(Number(character?.level)) ? Math.trunc(Number(character.level)) : 1;
  const resets = Number.isFinite(Number(character?.resets)) ? Math.trunc(Number(character.resets)) : 0;

  stats.append(
    createStatElement("Nivel", level),
    createStatElement("Resets", resets, { gold: true }),
  );

  card.append(head, stats);
  return card;
}

function initAccountPage() {
  const summary = loadAccountSummary();
  if (!summary) {
    sessionStorage.removeItem(ACCOUNT_SUMMARY_KEY);
    redirectToLogin();
    return;
  }

  const welcomeEl = document.querySelector("#account-welcome");
  const usernameEl = document.querySelector("#account-username");
  const totalEl = document.querySelector("#account-character-total");
  const countEl = document.querySelector("#account-character-count");
  const emptyEl = document.querySelector("#characters-empty");
  const listEl = document.querySelector("#characters-list");
  const logoutButton = document.querySelector("#logout-button");

  if (welcomeEl) {
    welcomeEl.textContent = `Bienvenido, ${summary.username}`;
  }
  if (usernameEl) {
    usernameEl.textContent = summary.username;
  }
  if (totalEl) {
    totalEl.textContent = String(summary.character_count);
  }
  if (countEl) {
    countEl.textContent = `Personajes: ${summary.character_count}`;
  }

  if (summary.characters.length === 0) {
    if (emptyEl) {
      emptyEl.hidden = false;
    }
    if (listEl) {
      listEl.hidden = true;
    }
  } else {
    const fragment = document.createDocumentFragment();
    summary.characters.forEach((character) => {
      fragment.appendChild(createCharacterCard(character));
    });

    if (emptyEl) {
      emptyEl.hidden = true;
    }
    if (listEl) {
      listEl.replaceChildren(fragment);
      listEl.hidden = false;
    }
  }

  if (logoutButton) {
    logoutButton.addEventListener("click", () => {
      sessionStorage.removeItem(ACCOUNT_SUMMARY_KEY);
      redirectToLogin();
    });
  }
}

initAccountPage();
