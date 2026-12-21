const API_URL = "http://10.60.88.207:8000/api/create-account";

const form = document.querySelector("#register-form");
const statusEl = document.querySelector("#form-status");

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  statusEl.textContent = "Creando cuenta...";
  statusEl.className = "register-form__status"; // reset de clases

  const username = form.username.value.trim();
  const password = form.password.value;

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      // Manejar errores de FastAPI
      if (Array.isArray(data.detail)) {
        // Error 422: Pydantic devuelve una lista de validaciones
        const firstError = data.detail[0];
        statusEl.textContent = `Error en ${firstError.loc[1]}: ${firstError.msg}`;
      } else {
        // Error 400: usuario existe
        statusEl.textContent = data.detail || "Error al crear la cuenta.";
      }
      statusEl.classList.add("register-form__status--error");
      return;
    }

    // Éxito
    statusEl.textContent = "¡Cuenta creada! Ya puedes iniciar sesión en el juego.";
    statusEl.classList.add("register-form__status--success");
    form.reset();
  } catch (error) {
    statusEl.textContent = "No se pudo conectar con el servidor.";
    statusEl.classList.add("register-form__status--error");
  }
});