import { SERVER_CONFIG } from "./config.js";

const API_URL = `${SERVER_CONFIG.apiBaseUrl}/create-account`;
const REDIRECT_DELAY_MS = 2000;

const form = document.querySelector("#register-form");
const statusEl = document.querySelector("#form-status");
const submitButton = document.querySelector("#register-submit");

function showSuccessWithLoginLink() {
  statusEl.className = "register-form__status register-form__status--success";
  statusEl.replaceChildren();

  const textBefore = document.createTextNode("¡Cuenta creada! ");
  const loginLink = document.createElement("a");
  loginLink.className = "register-form__status-link";
  loginLink.href = SERVER_CONFIG.actions.loginUrl;
  loginLink.textContent = "Iniciar sesión";
  const textAfter = document.createTextNode(" (redirigiendo en 2 segundos...)");

  statusEl.append(textBefore, loginLink, textAfter);
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  statusEl.textContent = "Creando cuenta...";
  statusEl.className = "register-form__status";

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
        statusEl.textContent = `Error en ${field}: ${firstError?.msg ?? "datos inválidos"}`;
      } else {
        statusEl.textContent = data.detail || "Error al crear la cuenta.";
      }
      statusEl.classList.add("register-form__status--error");
      return;
    }

    showSuccessWithLoginLink();
    form.reset();

    window.setTimeout(() => {
      window.location.href = `${SERVER_CONFIG.actions.loginUrl}?registered=1`;
    }, REDIRECT_DELAY_MS);
  } catch {
    statusEl.textContent = "No se pudo conectar con el servidor.";
    statusEl.classList.add("register-form__status--error");
  } finally {
    if (submitButton) {
      submitButton.disabled = false;
    }
  }
});
