export const SERVER_CONFIG = {
  serverName: "MU Online 6",
  apiBaseUrl: "http://IP:8000/api",
  actions: {
    downloadUrl: "http://IP:8000/download-client",
    registerUrl: "create_user.html",
    loginUrl: "login.html",
    accountUrl: "account.html",
  },
  ranking: {
    endpoint: "http://IP:8000/top-characters",
    timeoutMs: 8000,
  },
  pendingMessages: {
    download: "La descarga del cliente se habilitará cuando se configure el enlace oficial.",
    register: "El registro de cuentas se habilitará cuando se configure el enlace oficial.",
  },
};
