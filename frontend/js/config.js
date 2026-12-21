export const SERVER_CONFIG = {
  serverName: "MU Online 6",
  apiBaseUrl: "http://10.60.88.207:8000/api",
  actions: {
    downloadUrl: "http://10.60.88.207:8000/download-client",
    registerUrl: "create_user.html",
    loginUrl: "login.html",
    accountUrl: "account.html",
  },
  ranking: {
    endpoint: "http://10.60.88.207:8000/top-characters",
    timeoutMs: 8000,
    pageSize: 10,
  },
  pendingMessages: {
    download: "La descarga del cliente se habilitará cuando se configure el enlace oficial.",
    register: "El registro de cuentas se habilitará cuando se configure el enlace oficial.",
  },
};
