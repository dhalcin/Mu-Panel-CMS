import { SERVER_CONFIG } from "./config.js";

const API_URL = `${SERVER_CONFIG.apiBaseUrl}/login`;
const ACCOUNT_SUMMARY_KEY = "accountSummary";

const form = document.querySelector("#login-form");
const statusEl = document.querySelector("#login-status");
const submitButton = document.querySelector("#login-submit");

function setStatus(message, type = "") {
  statusEl.textContent = message;
  statusEl.className = "register-form__status";
  if (type === "error") {
    statusEl.classList.add("register-form__status--error");
  } else if (type === "success") {
    statusEl.classList.add("register-form__status--success");
  }
}

const params = new URLSearchParams(window.location.search);
if (params.get("registered") === "1") {
  setStatus("¡Cuenta creada! Inicia sesión con tu usuario y contraseña.", "success");
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  setStatus("Iniciando sesión...");

  const username = form.username.value.trim();
  const password = form.password.value;

  if (submitButton) {
    submitButton.disabled = true;
  }

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      if (Array.isArray(data.detail)) {
        const firstError = data.detail[0];
        const field = firstError?.loc?.[1] ?? firstError?.loc?.[0] ?? "formulario";
        setStatus(`Error en ${field}: ${firstError?.msg ?? "datos inválidos"}`, "error");
      } else {
        setStatus(data.detail || "Usuario o contraseña incorrectos.", "error");
      }
      return;
    }

    sessionStorage.setItem(ACCOUNT_SUMMARY_KEY, JSON.stringify(data));
    window.location.href = SERVER_CONFIG.actions.accountUrl;
  } catch {
    setStatus("No se pudo conectar con el servidor.", "error");
  } finally {
    if (submitButton) {
      submitButton.disabled = false;
    }
  }
});
