// "Download app for offline use": saves the page you're running as one .html file.
// The app is a single self-contained file, so a copy of the page as it was loaded is the whole app.

let pageHtml = "";

/** Call once at startup, before the app draws anything, so the copy is the untouched page. */
export function capturePage() {
  pageHtml = "<!doctype html>\n" + document.documentElement.outerHTML;
}

/** True when the app was opened from a file on this computer rather than from the website. */
export const isOfflineCopy = location.protocol === "file:";

export const OFFLINE_FILE_NAME = "Show Sheets.html";

export function downloadApp() {
  const blob = new Blob([pageHtml], { type: "text/html" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = OFFLINE_FILE_NAME;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
}
