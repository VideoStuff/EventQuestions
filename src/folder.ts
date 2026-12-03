// Keep every show as a file in a folder on this computer (Chrome / Edge: "File System Access").
// The folder is the master copy: shows are saved there as you type, and the shows already in the folder
// are loaded when you connect it. The browser's own storage still works as a cache.
import { useSyncExternalStore } from "react";
import { applyShowFile, readFile, showFileName, toShowFile } from "./files";
import { markDownloaded, type Data, type Update } from "./store";

// The parts of the folder API this file uses (not yet in TypeScript's built-in types).
interface Handle {
  kind: "file" | "directory";
  name: string;
}
interface FileH extends Handle {
  getFile(): Promise<File>;
  createWritable(): Promise<{ write(d: string): Promise<void>; close(): Promise<void> }>;
}
interface DirH extends Handle {
  getFileHandle(name: string, o?: { create?: boolean }): Promise<FileH>;
  getDirectoryHandle(name: string, o?: { create?: boolean }): Promise<DirH>;
  removeEntry(name: string): Promise<void>;
  values(): AsyncIterable<FileH | DirH>;
  queryPermission(o: { mode: "readwrite" }): Promise<string>;
  requestPermission(o: { mode: "readwrite" }): Promise<string>;
}

export const folderSupported = typeof window !== "undefined" && "showDirectoryPicker" in window;

export type FolderStatus = "unsupported" | "none" | "needs-permission" | "connected";
export interface FolderState {
  status: FolderStatus;
  folderName: string;
  lastSaved: string;
  error: string;
}

let state: FolderState = { status: folderSupported ? "none" : "unsupported", folderName: "", lastSaved: "", error: "" };
const listeners = new Set<() => void>();
const setState = (patch: Partial<FolderState>) => {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
};
export const useFolder = () =>
  useSyncExternalStore((cb) => (listeners.add(cb), () => listeners.delete(cb)), () => state);

// ---------- remembering the folder ----------

const DB = "show-sheets-folder";
const idb = <T>(run: (s: IDBObjectStore) => IDBRequest<T>, mode: IDBTransactionMode = "readonly") =>
  new Promise<T>((resolve, reject) => {
    const open = indexedDB.open(DB, 1);
    open.onupgradeneeded = () => open.result.createObjectStore("kv");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const r = run(open.result.transaction("kv", mode).objectStore("kv"));
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => reject(r.error);
    };
  });

/** Which file each show is saved in, and the `updatedAt` that was last written there. */
const MAP_KEY = "show-sheets:folder-files";
type FileMap = Record<string, { name: string; at: string }>;
const readMap = (): FileMap => {
  try { return JSON.parse(localStorage.getItem(MAP_KEY) || "{}"); } catch { return {}; }
};
const writeMap = (m: FileMap) => { try { localStorage.setItem(MAP_KEY, JSON.stringify(m)); } catch {} };

let dir: DirH | null = null;
let updateFn: Update | null = null;
let queue: Promise<unknown> = Promise.resolve();
const later = <T,>(fn: () => Promise<T>) => (queue = queue.then(fn, fn)) as Promise<T>;
const msg = (e: unknown) => (e instanceof Error ? e.message : String(e));

// ---------- start, choose, reconnect, disconnect ----------

/** Called once when the app starts. */
export async function initFolder(update: Update) {
  updateFn = update;
  if (!folderSupported) return;
  try {
    const h = await idb<DirH | undefined>((s) => s.get("dir"));
    if (!h) return;
    dir = h;
    setState({ folderName: h.name });
    if ((await h.queryPermission({ mode: "readwrite" })) === "granted") await connect();
    else setState({ status: "needs-permission" });
  } catch (e) {
    setState({ error: msg(e) });
  }
}

export async function chooseFolder() {
  try {
    const picker = (window as unknown as { showDirectoryPicker(o: object): Promise<DirH> }).showDirectoryPicker;
    const h = await picker.call(window, { id: "show-sheets", mode: "readwrite" });
    dir = h;
    await idb((s) => s.put(h, "dir"), "readwrite");
    writeMap({}); // a different folder: nothing is saved there yet
    setState({ folderName: h.name, error: "" });
    await connect();
  } catch (e) {
    if ((e as Error)?.name !== "AbortError") setState({ error: msg(e) }); // closing the picker isn't an error
  }
}

/** After the browser has forgotten permission (it does this between visits), one click gives it back. */
export async function allowFolder() {
  if (!dir) return;
  try {
    if ((await dir.requestPermission({ mode: "readwrite" })) === "granted") await connect();
  } catch (e) {
    setState({ error: msg(e) });
  }
}

export async function disconnectFolder() {
  dir = null;
  try { await idb((s) => s.delete("dir"), "readwrite"); } catch {}
  writeMap({});
  setState({ status: "none", folderName: "", lastSaved: "", error: "" });
}

// ---------- folder -> app ----------

/** Read the show files in the folder into the app. Also used by "Reload from folder". */
export function connect() {
  return later(async () => {
    if (!dir || !updateFn) return;
    try {
      const found: Awaited<ReturnType<typeof readFile>>[] = [];
      const names: string[] = [];
      for await (const e of dir.values()) {
        if (e.kind !== "file" || !e.name.toLowerCase().endsWith(".json")) continue;
        try {
          const p = await readFile(await (e as FileH).getFile());
          if (p.kind === "show") { found.push(p); names.push(e.name); }
        } catch { /* some other .json file: leave it alone */ }
      }
      const map = readMap();
      const inFolder = new Set<string>();
      updateFn((d) => {
        let cur: Data = d;
        found.forEach((p, i) => {
          if (p.kind !== "show") return;
          const id = p.file.show?.id;
          if (typeof id !== "string") return;
          inFolder.add(id);
          const local = cur.shows.find((s) => s.id === id);
          const fileAt = String(p.file.show.updatedAt ?? "");
          if (local && local.updatedAt >= fileAt) {
            if (local.updatedAt === fileAt) map[id] = { name: names[i], at: fileAt };
            return; // this computer has the newer version: it gets written below
          }
          cur = applyShowFile(cur, p.file, false).data;
          map[id] = { name: names[i], at: fileAt };
        });
        // Files deleted from the folder (in Explorer) while the app was closed: drop those shows here too,
        // unless they have changes that were never saved to the folder.
        const gone = cur.shows.filter((s) => map[s.id] && !inFolder.has(s.id) && s.updatedAt === map[s.id].at);
        gone.forEach((s) => delete map[s.id]);
        writeMap(map); // inside, because React runs this function a moment later
        return gone.length ? { ...cur, shows: cur.shows.filter((s) => !gone.includes(s)) } : cur;
      });
      setState({ status: "connected", error: "" });
    } catch (e) {
      setState({ error: `Couldn't read the folder: ${msg(e)}` });
    }
  });
}

// ---------- app -> folder ----------

async function exists(d: DirH, name: string) {
  try { await d.getFileHandle(name); return true; } catch { return false; }
}

/** A file name for the show that never overwrites another show's file, or a file that isn't ours. */
async function pickName(d: DirH, id: string, wanted: string, map: FileMap) {
  const base = wanted.replace(/\.json$/, "");
  const mine = map[id]?.name;
  if (mine && (mine === wanted || new RegExp(`^${base.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")} \\(\\d+\\)\\.json$`).test(mine))) return mine;
  for (let n = 1; n < 1000; n++) {
    const name = n === 1 ? wanted : `${base} (${n}).json`;
    const takenByOther = Object.entries(map).some(([k, v]) => k !== id && v.name === name);
    if (!takenByOther && !(await exists(d, name))) return name;
  }
  throw new Error("Too many shows with the same name.");
}

async function writeFile(d: DirH, name: string, text: string) {
  const w = await (await d.getFileHandle(name, { create: true })).createWritable();
  await w.write(text);
  await w.close();
}

/** Write every show that changed since it was last saved to the folder. */
export function saveShows(data: Data) {
  return later(async () => {
    if (!dir || state.status !== "connected" || !updateFn) return;
    const map = readMap();
    const saved: string[] = [];
    try {
      for (const s of data.shows) {
        if (map[s.id]?.at === s.updatedAt) continue;
        const name = await pickName(dir, s.id, showFileName(s), map);
        await writeFile(dir, name, JSON.stringify(toShowFile(s, data.bank), null, 2));
        const old = map[s.id]?.name;
        map[s.id] = { name, at: s.updatedAt };
        writeMap(map);
        if (old && old !== name) { try { await dir.removeEntry(old); } catch {} }
        saved.push(s.id);
      }
      if (saved.length) {
        markDownloaded(updateFn, saved); // saved to the folder counts as saved to a file
        setState({ lastSaved: new Date().toISOString(), error: "" });
      }
    } catch (e) {
      setState({ error: `Couldn't save to the folder: ${msg(e)}` });
    }
  });
}

/** A deleted show's file moves to "Deleted shows" inside the folder, so it can still be brought back. */
export function trashShowFile(id: string) {
  return later(async () => {
    const map = readMap();
    const entry = map[id];
    if (!dir || state.status !== "connected" || !entry) return;
    try {
      const text = await (await (await dir.getFileHandle(entry.name)).getFile()).text();
      const bin = await dir.getDirectoryHandle("Deleted shows", { create: true });
      const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-");
      await writeFile(bin, `${entry.name.replace(/\.json$/, "")} (deleted ${stamp}).json`, text);
      await dir.removeEntry(entry.name);
    } catch { /* already gone */ }
    delete map[id];
    writeMap(map);
  });
}
