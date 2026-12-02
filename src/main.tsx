import { createRoot } from "react-dom/client";
import App from "./App";
import { capturePage } from "./offline";
import "./styles.css";

capturePage();
createRoot(document.getElementById("root")!).render(<App />);
