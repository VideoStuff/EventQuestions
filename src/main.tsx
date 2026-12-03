import { createRoot } from "react-dom/client";
import App from "./App";
import { capturePage } from "./offline";
import { startPwa } from "./pwa";
import "./styles.css";

capturePage();
startPwa();
// If something breaks while drawing the page, say so instead of leaving it blank.
createRoot(document.getElementById("root")!, {
  onUncaughtError(error) {
    const msg = document.createElement("div");
    msg.style.cssText = "max-width:560px;margin:48px auto;padding:0 20px;font:16px/1.5 system-ui,sans-serif";
    msg.innerHTML =
      "<h1 style='font-size:1.4rem'>Show Sheets hit a problem</h1><p>Reload the page. If it keeps happening, your shows are " +
      "still kept in this browser and in your downloaded show files. Please pass on this message:</p><pre style='white-space:pre-wrap'></pre>";
    msg.querySelector("pre")!.textContent = String((error as Error)?.message ?? error);
    document.body.replaceChildren(msg);
  },
}).render(<App />);
