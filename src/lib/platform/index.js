// Only preferences belong here. Session credentials belong to the auth transport.
export const preferences = {
  get(key) {
    try {
      return localStorage.getItem("badil." + key);
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem("badil." + key, value);
    } catch {
      /* Private mode */
    }
  },
};

export const network = {
  current: () => navigator.onLine,
  subscribe(listener) {
    window.addEventListener("online", listener);
    window.addEventListener("offline", listener);
    return () => {
      window.removeEventListener("online", listener);
      window.removeEventListener("offline", listener);
    };
  },
};

export function pickFile({ accept, camera = false }) {
  return new Promise((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = accept;
    if (camera) input.setAttribute("capture", "environment");
    input.onchange = () => resolve(input.files[0] ?? null);
    input.oncancel = () => resolve(null);
    input.click();
  });
}

export function internalRoute(path) {
  return typeof path === "string" &&
    /^\/(app|admin)(\/[a-zA-Z0-9_-]+)*$/.test(path)
    ? path
    : null;
}

export function applyLocale(arabic) {
  document.documentElement.lang = arabic ? "ar" : "en";
  document.documentElement.dir = arabic ? "rtl" : "ltr";
}

export function notify(message) {
  window.dispatchEvent(new CustomEvent("badil:notice", { detail: message }));
}
export function subscribeNotices(listener) {
  const receive = (event) => listener(event.detail);
  window.addEventListener("badil:notice", receive);
  return () => window.removeEventListener("badil:notice", receive);
}
