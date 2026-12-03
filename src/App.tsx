import { useEffect } from "react";
import { useData } from "./store";
import { allowFolder, initFolder, saveShows, useFolder } from "./folder";
import { useRoute } from "./router";
import ShowList from "./components/ShowList";
import ShowEditor from "./components/ShowEditor";
import QuestionsPage from "./components/QuestionsPage";
import PrintView from "./components/PrintView";
import { APP_VERSION } from "./version";

export default function App() {
  const { data, storage, update } = useData();
  const [page, id, sub] = useRoute();
  const folder = useFolder();

  useEffect(() => { void initFolder(update); }, [update]);
  // Save changed shows to the folder a moment after you stop typing.
  useEffect(() => {
    if (folder.status !== "connected") return;
    const t = setTimeout(() => void saveShows(data), 800);
    return () => clearTimeout(t);
  }, [data, folder.status]);
  const show = page === "show" ? data.shows.find((s) => s.id === id) : undefined;

  let body;
  if (page === "show" && show && sub === "print") body = <PrintView show={show} bank={data.bank} />;
  else if (page === "show" && show) body = <ShowEditor key={show.id} show={show} bank={data.bank} update={update} />;
  else if (page === "show") body = <div className="narrow"><h1>Show not found</h1><p className="muted">It isn't in this browser. Open its show file from the <a href="#/">Shows</a> page.</p></div>;
  else if (page === "questions") body = <QuestionsPage data={data} update={update} />;
  else body = <ShowList data={data} update={update} />;

  return (
    <>
      <header className="topbar no-print">
        <nav className="wide row">
          <a href="#/" className="brand">Show Sheets <span className="version">v{APP_VERSION}</span></a>
          <a href="#/">Shows</a>
          <a href="#/questions">Suggestions</a>
          {folder.status === "connected" && (
            <span className="muted small folder-chip" title="Every show is saved to this folder as you work">
              {folder.error ? "⚠ Not saving to the folder" : `Saved to folder: ${folder.folderName}`}
            </span>
          )}
          {page === "show" && show && <span className="muted small crumb">{show.meta.op_number || show.meta.name}</span>}
        </nav>
      </header>
      <main className="wide">
        {folder.status === "needs-permission" && (
          <div className="card notice no-print">
            Your show folder <strong>{folder.folderName}</strong> needs your OK again (the browser asks this after you close it).{" "}
            <button type="button" onClick={() => void allowFolder()}>Allow</button>
          </div>
        )}
        {folder.error && folder.status !== "unsupported" && <div className="card error no-print">{folder.error}</div>}
        {storage === "unavailable" && (
          <div className="card error no-print">
            This browser isn&apos;t letting the page keep your work (private window or blocked site data). Use
            <strong> Download show file</strong> before you close the tab.
          </div>
        )}
        {body}
      </main>
    </>
  );
}
