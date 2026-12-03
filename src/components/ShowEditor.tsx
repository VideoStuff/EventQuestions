import { useEffect, useRef, useState } from "react";
import { addQuestion, deleteShow, duplicateShow, markDownloaded, patchShow, pickItems, removeShowQuestion, unpickItem, type Update } from "../store";
import { downloadShow } from "../files";
import { trashShowFile } from "../folder";
import { GROUPS, activeQuestions, groupOf, hasAnswer, isNotUsed, questionsFor, suggestionsFor, type Answer, type Category, type Bank, type Question, type Show } from "../types";
import LedWalls from "./LedWalls";
import ProjectionScreens from "./ProjectionScreens";
import { go } from "../router";
import { useOpenSet } from "../ui";

export const needsDownload = (s: Show) => !s.downloadedAt || s.updatedAt > s.downloadedAt;

export default function ShowEditor({ show, bank, update }: { show: Show; bank: Bank; update: Update }) {
  const { meta, answers, walls, screens } = show;
  const questions = questionsFor(show, bank);
  const setMeta = (patch: Partial<Show["meta"]>) => patchShow(update, show.id, { meta: { ...meta, ...patch } });
  const setAnswer = (qid: string, patch: Partial<Answer>) =>
    patchShow(update, show.id, { answers: { ...answers, [qid]: { ...answers[qid], ...patch } } });

  const byCat = (cid: string) => questions.filter((q) => q.categoryId === cid);
  const active = activeQuestions(show, bank);
  const done = active.filter((q) => hasAnswer(q, answers[q.id])).length;
  const setNotUsed = (cid: string, notUsed: boolean) => {
    const list = (show.notUsed ?? []).filter((x) => x !== cid);
    patchShow(update, show.id, { notUsed: notUsed ? [...list, cid] : list });
    if (notUsed) toggle(cid, false);
  };
  const unsaved = needsDownload(show);

  // Every section shows, even with nothing picked yet, so its suggestions can be added.
  const sections = bank.categories;
  const allSuggestions = bank.categories.flatMap((c) => suggestionsFor(show, bank, c.id));
  const { open, toggle, setAll } = useOpenSet("show-sheets:open-sections", [bank.categories[0]?.id ?? ""]);
  const jump = (id: string) => {
    toggle(id, true);
    requestAnimationFrame(() => document.getElementById(`cat-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };
  const progress = (cats: Category[]) => {
    const qs = cats.filter((c) => !isNotUsed(show, c.id)).flatMap((c) => byCat(c.id));
    return { n: qs.filter((q) => hasAnswer(q, answers[q.id])).length, total: qs.length };
  };
  const groups = GROUPS.map((g) => ({ ...g, cats: sections.filter((c) => groupOf(c) === g.id) })).filter((g) => g.cats.length);
  const setGroup = (cats: Category[], openIt: boolean) => {
    const next = new Set(open);
    cats.forEach((c) => (openIt ? next.add(c.id) : next.delete(c.id)));
    setAll([...next]);
  };
  const plannerSummary = (special?: string) =>
    special === "led" && walls.length ? `${walls.length} wall${walls.length > 1 ? "s" : ""}`
    : special === "projection" && screens.length ? `${screens.length} screen${screens.length > 1 ? "s" : ""}`
    : "";

  const save = () => {
    downloadShow(show, bank);
    markDownloaded(update, [show.id]);
  };

  return (
    <div className="editor">
      <aside className="toc no-print">
        <button type="button" onClick={save} className={unsaved ? "" : "secondary"}>Download show file</button>
        <div className={`savestate ${unsaved ? "dirty" : "saved"}`} role="status">
          {unsaved
            ? show.downloadedAt ? "Changed since your last download" : "Not downloaded yet"
            : "File is up to date"}
        </div>
        <div className="muted small">{done} of {active.length} filled{show.notUsed?.length ? ` · ${show.notUsed.length} not used` : ""}</div>
        <div className="row toc-tools">
          <button type="button" className="link small" onClick={() => setAll(sections.map((c) => c.id))}>Expand all</button>
          <button type="button" className="link small" onClick={() => setAll([])}>Collapse all</button>
        </div>
        <nav>
          {groups.map((g) => [
            <div key={`g-${g.id}`} className="toc-group">{g.name}</div>,
            ...g.cats.map((c) => {
            const qs = byCat(c.id);
            const n = qs.filter((q) => hasAnswer(q, answers[q.id])).length;
            const extra = plannerSummary(c.special);
            const off = isNotUsed(show, c.id);
            return (
              <a key={c.id} href={`#cat-${c.id}`} className={`${open.has(c.id) ? "is-open" : ""} ${off ? "not-used" : ""}`} onClick={(e) => { e.preventDefault(); jump(c.id); }}>
                <span>{c.name}</span>
                <span className={`count ${!off && qs.length && n === qs.length ? "full" : ""}`}>
                  {off ? "not used" : <>{extra && `${extra} · `}{n}/{qs.length}</>}
                </span>
              </a>
            );
            }),
          ])}
        </nav>
        <a className="button secondary" href={`#/show/${show.id}/print`}>Print / PDF</a>
      </aside>

      <div className="sheet">
        <section className="card show-meta">
          <div className="grid2">
            <label>OP Number<input value={meta.op_number} maxLength={50} onChange={(e) => setMeta({ op_number: e.target.value })} /></label>
            <label>Show name<input value={meta.name} maxLength={200} onChange={(e) => setMeta({ name: e.target.value })} /></label>
            <label>Client<input value={meta.client} maxLength={200} onChange={(e) => setMeta({ client: e.target.value })} /></label>
            <span />
            <label>Start date<input type="date" value={meta.start_date} onChange={(e) => setMeta({ start_date: e.target.value })} /></label>
            <label>End date<input type="date" value={meta.end_date} onChange={(e) => setMeta({ end_date: e.target.value })} /></label>
          </div>
        </section>

        {questions.length === 0 && (
          <section className="card notice no-print">
            <p style={{ marginTop: 0 }}>
              This sheet starts empty. In each section, click a <strong>suggestion</strong> to add it, or add your own
              checkbox or question.
            </p>
            {allSuggestions.length > 0 && (
              <button type="button" className="secondary" onClick={() => pickItems(update, show.id, allSuggestions.map((q) => q.id))}>
                Add every suggestion ({allSuggestions.length})
              </button>
            )}
          </section>
        )}

        {groups.map((g) => {
          const pg = progress(g.cats);
          const allOpen = g.cats.every((c) => open.has(c.id));
          return (
            <div key={g.id} className="group" id={`group-${g.id}`}>
              <div className="group-head">
                <h2>{g.name}</h2>
                <span className="count">{pg.n}/{pg.total}</span>
                <button type="button" className="link small no-print" onClick={() => setGroup(g.cats, !allOpen)}>
                  {allOpen ? "Close all" : "Open all"}
                </button>
              </div>
        {g.cats.map((c) => {
          const qs = byCat(c.id);
          const text = qs.filter((q) => q.kind === "text");
          const checks = qs.filter((q) => q.kind === "check");
          const n = qs.filter((q) => hasAnswer(q, answers[q.id])).length;
          const isOpen = open.has(c.id);
          const extra = plannerSummary(c.special);
          const off = isNotUsed(show, c.id);
          const sugg = suggestionsFor(show, bank, c.id);
          return (
            <section key={c.id} id={`cat-${c.id}`} className={`category ${isOpen ? "open" : ""} ${off ? "not-used" : ""}`}>
              <h3 className="cat-bar">
                <button type="button" className="cat-head" aria-expanded={isOpen} aria-controls={`body-${c.id}`} onClick={() => toggle(c.id)}>
                  <span className="chev" aria-hidden="true">›</span>
                  <span className="cat-title">{c.name}</span>
                  {extra && !off && <span className="pill">{extra}</span>}
                  {!off && <span className={`count ${qs.length && n === qs.length ? "full" : ""}`}>{n}/{qs.length}</span>}
                </button>
                <label className="not-used-toggle no-print" title="Mark this section as not used for this show">
                  <input type="checkbox" checked={off} onChange={(e) => setNotUsed(c.id, e.target.checked)} />
                  <span>Not used</span>
                </label>
              </h3>
              {isOpen && <div className="cat-body" id={`body-${c.id}`}>
              {off && (
                <div className="not-used-note">
                  Marked <strong>not used</strong> for this show. It doesn&apos;t count toward progress and prints as not used.
                  Anything below is kept.
                  <button type="button" className="link small" onClick={() => setNotUsed(c.id, false)}>Mark as used</button>
                </div>
              )}
              <div className={off ? "dimmed" : ""} style={{ display: "contents" }}>

              {c.special === "led" && <LedWalls walls={walls} onChange={(w) => patchShow(update, show.id, { walls: w })} />}
              {c.special === "projection" && (
                <ProjectionScreens screens={screens} onChange={(s) => patchShow(update, show.id, { screens: s })} />
              )}

              {text.map((q) => (
                <div className="qa" key={q.id}>
                  <label htmlFor={`q-${q.id}`}>
                    {q.text}
                    <ItemTags q={q} show={show} onRemove={() => removeItem(q)} />
                  </label>
                  <AutoTextarea id={`q-${q.id}`} value={answers[q.id]?.text ?? ""} onChange={(v) => setAnswer(q.id, { text: v })} />
                </div>
              ))}

              {checks.length > 0 && (
                <ul className="checklist">
                  {checks.map((q) => (
                    <li key={q.id} className={answers[q.id]?.checked ? "done" : ""}>
                      <label className="check">
                        <input type="checkbox" checked={!!answers[q.id]?.checked} onChange={(e) => setAnswer(q.id, { checked: e.target.checked })} />
                        <span>{q.text}</span>
                        <ItemTags q={q} show={show} onRemove={() => removeItem(q)} />
                      </label>
                      <input
                        className="note"
                        placeholder="Notes"
                        aria-label={`${q.text} notes`}
                        value={answers[q.id]?.note ?? ""}
                        maxLength={2000}
                        onChange={(e) => setAnswer(q.id, { note: e.target.value })}
                      />
                    </li>
                  ))}
                </ul>
              )}

              {qs.length === 0 && <p className="muted small empty-cat">Nothing on this show yet.</p>}

              {sugg.length > 0 && (
                <div className="suggest no-print">
                  <span className="muted small">Suggestions:</span>
                  {sugg.map((q) => (
                    <button
                      type="button"
                      key={q.id}
                      className="chip"
                      title={q.kind === "check" ? "Add as a checkbox" : "Add as a written answer"}
                      onClick={() => pickItems(update, show.id, [q.id])}
                    >
                      <span aria-hidden="true">{q.kind === "check" ? "☐" : "✎"}</span> {q.text}
                    </button>
                  ))}
                  {sugg.length > 1 && (
                    <button type="button" className="link small" onClick={() => pickItems(update, show.id, sugg.map((q) => q.id))}>
                      Add all
                    </button>
                  )}
                </div>
              )}

              <AddItem
                onAdd={(text, kind, saveSuggestion) => {
                  addQuestion(update, { categoryId: c.id, text, kind }, { id: show.id, showOnly: !saveSuggestion });
                }}
              />
              </div>
              </div>}
            </section>
          );
        })}
            </div>
          );
        })}

        <details className="card danger-zone no-print">
          <summary>More</summary>
          <div className="row" style={{ marginTop: 12 }}>
            <button type="button" className="secondary" onClick={() => go(`/show/${duplicateShow(update, show)}`)}>
              Duplicate this show
            </button>
            <button
              type="button"
              className="danger"
              onClick={() => {
                if (confirm(`Delete "${meta.name || "this show"}" from this browser? Show files you downloaded are not affected. If a show folder is connected, its file moves to the "Deleted shows" folder inside it.`)) {
                  void trashShowFile(show.id);
                  deleteShow(update, show.id);
                  go("/");
                }
              }}
            >
              Delete from this browser
            </button>
          </div>
        </details>
      </div>
    </div>
  );

  // Suggestions go back to the suggestion list (their answer is kept); custom items are deleted.
  function removeItem(q: Question) {
    if (show.extra.some((x) => x.id === q.id)) {
      if (confirm(`Delete "${q.text}" from this show? It's your own item, so anything written in it is deleted too.`)) {
        removeShowQuestion(update, show.id, q.id);
      }
    } else {
      unpickItem(update, show.id, q.id);
    }
  }
}

function ItemTags({ q, show, onRemove }: { q: Question; show: Show; onRemove: () => void }) {
  const custom = show.extra.some((x) => x.id === q.id);
  return (
    <>
      {custom && <span className="tag">this show only</span>}
      {!custom && q.archived && <span className="tag">archived</span>}
      <button
        type="button"
        className="link remove-item no-print"
        title={custom ? "Delete from this show" : "Remove from this show (back to suggestions)"}
        aria-label={`Remove ${q.text} from this show`}
        onClick={(e) => { e.preventDefault(); onRemove(); }}
      >
        ×
      </button>
    </>
  );
}

function AutoTextarea({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.max(el.scrollHeight + 2, 44)}px`;
  }, [value]);
  return <textarea ref={ref} id={id} rows={1} value={value} maxLength={20000} onChange={(e) => onChange(e.target.value)} />;
}

function AddItem({ onAdd }: { onAdd: (text: string, kind: "text" | "check", saveSuggestion: boolean) => void }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [kind, setKind] = useState<"text" | "check">("check");
  const [saveSuggestion, setSaveSuggestion] = useState(false);

  if (!open) {
    return <button type="button" className="link add-q no-print" onClick={() => setOpen(true)}>+ Add your own item</button>;
  }
  return (
    <form
      className="add-q-form no-print"
      onSubmit={(e) => {
        e.preventDefault();
        if (!text.trim()) return;
        onAdd(text.trim().slice(0, 300), kind, saveSuggestion);
        setText("");
        setOpen(false);
      }}
    >
      <input autoFocus required value={text} onChange={(e) => setText(e.target.value)} placeholder="New item" maxLength={300} aria-label="New item" />
      <select value={kind} onChange={(e) => setKind(e.target.value as "text" | "check")} aria-label="Type">
        <option value="check">Checkbox</option>
        <option value="text">Written answer</option>
      </select>
      <label className="check small">
        <input type="checkbox" checked={saveSuggestion} onChange={(e) => setSaveSuggestion(e.target.checked)} />
        <span>Also save as a suggestion for future shows</span>
      </label>
      <div className="row">
        <button type="submit">Add</button>
        <button type="button" className="secondary" onClick={() => setOpen(false)}>Cancel</button>
      </div>
    </form>
  );
}
