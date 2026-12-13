import { SERVER_CONFIG } from "../config.js";

const ACTION_URL_KEYS = {
  download: "downloadUrl",
  register: "registerUrl",
};

function isSafeNavigationUrl(rawUrl) {
  if (typeof rawUrl !== "string" || !rawUrl.trim()) {
    return false;
  }
  try {
    const parsed = new URL(rawUrl, window.location.href);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Gestiona las acciones principales de descarga y creación de cuenta.
 */
export function initActionButtons() {
  const heroStatus = document.querySelector("#hero-status");
  const toast = document.querySelector("#status-toast");
  const toastMessage = document.querySelector("#status-toast-message");
  const toastClose = document.querySelector("#status-toast-close");
  const actionButtons = document.querySelectorAll("[data-pending-action]");

  let toastTimerId = null;

  const hideToast = () => {
    if (!toast) {
      return;
    }
    toast.hidden = true;
    if (toastTimerId !== null) {
      window.clearTimeout(toastTimerId);
      toastTimerId = null;
    }
  };

  const showFeedback = (message, { isHeroButton = false } = {}) => {
    if (heroStatus) {
      heroStatus.textContent = message;
    }

    const heroElement = document.querySelector("#inicio");
    const heroVisible =
      isHeroButton ||
      (heroElement ? heroElement.getBoundingClientRect().bottom > 160 : false);

    if (toast && toastMessage && (!heroVisible || !heroStatus)) {
      toastMessage.textContent = message;
      toast.hidden = false;

      if (toastTimerId !== null) {
        window.clearTimeout(toastTimerId);
      }
      toastTimerId = window.setTimeout(hideToast, 6000);
    }
  };

  if (toastClose) {
    toastClose.addEventListener("click", hideToast);
  }

  actionButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const actionKey = button.dataset.pendingAction;
      if (!actionKey) {
        return;
      }

      const urlField = ACTION_URL_KEYS[actionKey];
      const configuredUrl = urlField ? SERVER_CONFIG.actions[urlField] : "";

      if (isSafeNavigationUrl(configuredUrl)) {
        window.open(configuredUrl, "_blank", "noopener,noreferrer");
        return;
      }

      const pendingMessage = SERVER_CONFIG.pendingMessages[actionKey];
      if (pendingMessage) {
        const isHeroButton = Boolean(button.closest(".hero"));
        showFeedback(pendingMessage, { isHeroButton });
      }
    });
  });
}
