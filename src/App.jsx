import { useEffect, useState } from "react";
import { BOOKS, TRANSLATIONS, fetchBooks, fetchChapter, fetchTranslations, fullName } from "./bible";
import BibleMap from "./biblemap.jsx";
import Home from "./Home";
import PanelButton from "./PanelButton";
import Shop from "./Shop";
import { applyFreezes, completed, gemBalance, streaks } from "./stats";
import Stats from "./stats.jsx";
import { load, save } from "./storage";
import Typing from "./Typing";

const VIEWS = [["home", "Home"], ["stats", "Stats"], ["type", "Type"], ["map", "Map"]];

export default function App() {
  const [data, setData] = useState(() => applyFreezes(load()));
  const [view, setView] = useState("home");
  const [testament, setTestament] = useState("OT");
  const [bookId, setBookId] = useState(null);
  const [chapter, setChapter] = useState(null);
  const [loaded, setLoaded] = useState({});
  const [retry, setRetry] = useState(0);
  const [index, setIndex] = useState({});
  const [names, setNames] = useState({});
  const translation = data.translation;

  const books = index.translation === translation ? index.books : null;
  const book = books?.find((b) => b.id === bookId) || null;
  const key = book && chapter && chapter <= book.chapters ? `${translation}.${book.id}.${chapter}` : null;

  const choices = [...TRANSLATIONS, ...data.owned.map((t) => ({ id: t.id, name: names[t.id] || t.name }))];
  const translationName = choices.find((t) => t.id === translation)?.name || translation;

  useEffect(() => save(data), [data]);
  useEffect(() => { document.documentElement.dataset.theme = data.theme; }, [data.theme]);

  // Look up proper names for bought translations.
  useEffect(() => {
    if (!data.owned.length) return;
    fetchTranslations().then(
      (list) => setNames(Object.fromEntries(list.map((t) => [t.id, fullName(t)]))),
      () => {}
    );
  }, [data.owned.length]);

  useEffect(() => {
    let stale = false;
    const show = (list) => {
      if (stale) return;
      setIndex({ translation, books: list });
      setTestament((t) => (list.some((b) => b.testament === t) ? t : list[0]?.testament || t));
    };
    fetchBooks(translation).then(show, () => show(BOOKS));
    return () => { stale = true; };
  }, [translation]);

  useEffect(() => {
    if (!key) return;
    let stale = false;
    setLoaded({ key });
    fetchChapter(translation, book.id, chapter).then(
      (verses) => !stale && setLoaded({ key, verses }),
      (error) => !stale && setLoaded({ key, error: error.message })
    );
    return () => { stale = true; };
  }, [key, retry]);

  const done = completed(data.history, translation);
  const started = new Set(
    Object.entries(data.partial)
      .filter(([k, run]) => k.startsWith(`${translation}.`) && run.index > 0)
      .map(([k]) => k.slice(translation.length + 1))
  );
  const toggle = (field) => setData((d) => ({ ...d, [field]: !d[field] }));

  const savePartial = (run) =>
    setData((d) => {
      const partial = { ...d.partial };
      if (run) partial[key] = run;
      else delete partial[key];
      return { ...d, partial };
    });

  const complete = (stats) =>
    setData((d) => {
      const fresh = applyFreezes(d);
      const partial = { ...fresh.partial };
      delete partial[key];
      const record = { book: book.id, chapter, translation, ...stats, date: new Date().toISOString() };
      return { ...fresh, partial, history: [...fresh.history, record] };
    });

  const openChapter = (b, n) => {
    setBookId(b.id);
    setTestament(b.testament);
    setChapter(n);
    setView("type");
  };

  const picker = (
    <label className="translation">
      Translation
      <select value={translation} onChange={(e) => setData({ ...data, translation: e.target.value })}>
        {choices.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
      </select>
    </label>
  );
  const gems = gemBalance(data);

  return (
    <div className="shell">
      <nav className="topnav">
        {VIEWS.map(([id, label]) => (
          <button key={id} className={view === id ? "active" : ""} onClick={() => setView(id)}>{label}</button>
        ))}
        <button className={view === "shop" ? "active" : ""} aria-label={`Shop, ${gems} gems`} onClick={() => setView("shop")}>💎 {gems}</button>
      </nav>
      <div className="app-container">
        {view === "type" && (data.hideSide ? (
          <PanelButton direction="right" label="Show book panel" onClick={() => toggle("hideSide")} />
        ) : (
          <div className="sidebar">
            <div className="panel-head">
              <PanelButton direction="left" label="Hide book panel" onClick={() => toggle("hideSide")} />
            </div>
            {picker}
            <div className="testament-toggle">
              {[["OT", "Old Testament"], ["NT", "New Testament"]]
                .filter(([id]) => !books || books.some((b) => b.testament === id))
                .map(([id, label]) => (
                  <button key={id} className={testament === id ? "active" : ""} onClick={() => setTestament(id)}>{label}</button>
                ))}
            </div>
            {books && <p className="book-count">{books.length} books</p>}
            <div className="books-list">
              {!books && <p>Loading…</p>}
              {books?.filter((b) => b.testament === testament).map((b) => {
                const count = [...done].filter((d) => d.startsWith(`${b.id}.`)).length;
                return (
                  <button key={b.id} className={`book-item ${bookId === b.id ? "active" : ""}`} onClick={() => { setBookId(b.id); setChapter(null); }}>
                    {b.name}
                    {count > 0 && <small> {count}/{b.chapters}</small>}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
        <div className="main-content">
          {view === "home" && (
            <Home
              onOpen={setView}
              streak={streaks(data.history, data.frozen).current}
              gems={gems}
              mapped={done.size}
            />
          )}
          {view === "stats" && <Stats history={data.history} frozen={data.frozen} translation={translation} name={translationName} />}
          {view === "map" && (
            <>
              {picker}
              {books ? <BibleMap books={books} history={data.history} started={started} translation={translation} name={translationName} onOpen={openChapter} /> : <p>Loading…</p>}
            </>
          )}
          {view === "shop" && <Shop data={data} setData={setData} />}
          {view === "type" && (
            <>
              {data.hideTop ? (
                <div className="panel-head">
                  <PanelButton direction="down" label="Show chapter panel" onClick={() => toggle("hideTop")} />
                </div>
              ) : (
                <div className="chapter-nav">
                  <div className="panel-head">
                    <h3>{book ? book.name : "Select a book"}</h3>
                    <PanelButton direction="up" label="Hide chapter panel" onClick={() => toggle("hideTop")} />
                  </div>
                  <div className="chapters-list">
                    {book && Array.from({ length: book.chapters }, (_, i) => i + 1).map((n) => (
                      <button key={n} className={`chapter-item ${done.has(`${book.id}.${n}`) ? "done" : started.has(`${book.id}.${n}`) ? "started" : ""} ${chapter === n ? "active" : ""}`} onClick={() => setChapter(n)}>{n}</button>
                    ))}
                  </div>
                </div>
              )}
              <div className="container">
                {!key ? (
                  <h1 className="heading">Select a book and chapter to begin</h1>
                ) : loaded.key !== key || (!loaded.verses && !loaded.error) ? (
                  <p>Loading…</p>
                ) : loaded.error ? (
                  <>
                    <p>Couldn’t load this chapter: {loaded.error}. Check your connection and try again.</p>
                    <button className="cta-button" onClick={() => setRetry(retry + 1)}>Try again</button>
                  </>
                ) : (
                  <Typing key={key} verses={loaded.verses} title={`${book.name} ${chapter}`} saved={data.partial[key]} onSave={savePartial} onComplete={complete} onView={setView} />
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
