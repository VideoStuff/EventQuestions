import { allowFolder, chooseFolder, connect, disconnectFolder, folderSupported, useFolder } from "../folder";
import { installApp, useCanInstall } from "../pwa";

/** Pick the folder where every show is kept, and install the app. */
export default function FolderCard() {
  const f = useFolder();
  const canInstall = useCanInstall();
  return (
    <div className="card folder-card">
      <strong>Show folder</strong>
      {!folderSupported && (
        <p className="small muted" style={{ margin: "6px 0 0" }}>
          Saving to a folder needs <strong>Chrome</strong> or <strong>Edge</strong> on a computer. You can still use
          <strong> Download show file</strong> to keep your work.
        </p>
      )}
      {folderSupported && f.status === "none" && (
        <>
          <p className="small muted">
            Pick a folder on your computer (for example <em>Documents\Show Sheets</em>). Every show is then saved there as its own file
            as you work, and any shows already in that folder are opened. Nothing is sent over the internet.
          </p>
          <button type="button" onClick={() => void chooseFolder()}>Choose show folder…</button>
        </>
      )}
      {folderSupported && f.status === "needs-permission" && (
        <p className="small">
          Folder <strong>{f.folderName}</strong> is set, but the browser needs your OK again.{" "}
          <button type="button" onClick={() => void allowFolder()}>Allow</button>
        </p>
      )}
      {folderSupported && f.status === "connected" && (
        <>
          <p className="small" style={{ margin: "6px 0" }}>
            Saving every show to <strong>{f.folderName}</strong>
            {f.lastSaved && <span className="muted"> · last saved {new Date(f.lastSaved).toLocaleTimeString()}</span>}
          </p>
          <p className="small muted" style={{ margin: "0 0 10px" }}>
            Deleting a show moves its file into a <em>Deleted shows</em> folder inside it. Changes made to the files outside this
            app show up when you reload from the folder (or reopen the app).
          </p>
          <div className="row">
            <button type="button" className="secondary" onClick={() => void connect()}>Reload from folder</button>
            <button type="button" className="secondary" onClick={() => void chooseFolder()}>Use a different folder…</button>
            <button type="button" className="link small" onClick={() => void disconnectFolder()}>Stop using this folder</button>
          </div>
        </>
      )}
      {canInstall && (
        <p className="small" style={{ margin: "12px 0 0" }}>
          <button type="button" className="secondary" onClick={() => void installApp()}>Install Show Sheets as an app</button>{" "}
          <span className="muted">It gets its own window and an icon on your computer.</span>
        </p>
      )}
    </div>
  );
}
