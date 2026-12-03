// Lets Show Sheets be installed as an app (its own window and icon) from Chrome or Edge, and work offline.
import { useSyncExternalStore } from "react";

interface InstallEvent extends Event {
  prompt(): Promise<void>;
}
let installEvent: InstallEvent | null = null;
let installed = false;
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((l) => l());

const standalone = typeof matchMedia === "function" && matchMedia("(display-mode: standalone)").matches;

/** Call once at startup. Does nothing for an offline copy opened from a file. */
export function startPwa() {
  if (!location.protocol.startsWith("http")) return;
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    installEvent = e as InstallEvent;
    tell();
  });
  window.addEventListener("appinstalled", () => { installed = true; installEvent = null; tell(); });
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});
}

export async function installApp() {
  const e = installEvent;
  if (!e) return;
  installEvent = null;
  tell();
  await e.prompt();
}

/** True when the browser is offering to install the app and it isn't installed yet. */
export const useCanInstall = () =>
  useSyncExternalStore((cb) => (listeners.add(cb), () => listeners.delete(cb)), () => !standalone && !installed && !!installEvent);
