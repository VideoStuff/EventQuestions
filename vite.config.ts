import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";
import pkg from "./package.json";
import type { Plugin } from "vite";

// Moves the app's code to the end of the page, after the "Show Sheets is starting…" message, so a file that
// was cut short still shows that message instead of a blank page. (Module scripts run after the page is read anyway.)
function scriptAtEnd(): Plugin {
  return {
    name: "script-at-end",
    enforce: "post",
    generateBundle(_, bundle) {
      for (const f of Object.values(bundle)) {
        if (f.type !== "asset" || !f.fileName.endsWith(".html")) continue;
        const html = String(f.source);
        const start = html.indexOf("<script type=\"module\"");
        const end = html.indexOf("</script>", start);
        if (start < 0 || end < 0 || start > html.indexOf("</head>")) continue;
        const script = html.slice(start, end + "</script>".length);
        const rest = html.slice(0, start) + html.slice(end + "</script>".length);
        // A function, so characters like "$&" inside the app's code are not treated as special by replace().
        f.source = rest.replace("</body>", () => `${script}\n</body>`);
      }
    },
  };
}

// Builds one self-contained docs/index.html: GitHub Pages serves it from /docs,
// and the same file can be downloaded and opened offline.
export default defineConfig({
  base: "./",
  // The version shown in the app comes from package.json ("1.3.0" shows as "v1.3").
  define: { __APP_VERSION__: JSON.stringify(pkg.version.replace(/\.0$/, "")) },
  plugins: [react(), viteSingleFile(), scriptAtEnd()],
  build: { outDir: "docs", emptyOutDir: true },
});
