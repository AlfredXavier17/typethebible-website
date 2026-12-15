import { useEffect, useState } from "react";
import { BOOKS, TRANSLATIONS, fetchChapter } from "./bible";
import BibleMap from "./BibleMap";
import Home from "./Home";
import Shop from "./Shop";
import { applyFreezes, completed, gemBalance } from "./stats";
import Stats from "./Stats.jsx";
import { load, save } from "./storage";
import Typing from "./Typing";

export default function App() {
  const [data, setData] = useState(() => applyFreezes(load()));
  const [home, setHome] = useState(true);
  const [view, setView] = useState("type");
  const [testament, setTestament] = useState("OT");
  const [book, setBook] = useState(null);
  const [chapter, setChapter] = useState(null);
  const [loaded, setLoaded] = useState({});
  const [retry, setRetry] = useState(0);
  const translation = data.translation;
  const key = book && chapter ? `${translation}.${book.id}.${chapter}` : null;

  useEffect(() => save(data), [data]);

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

  useEffect(() => { document.documentElement.dataset.theme = data.theme; }, [data.theme]);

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
      const partial = { ...d.partial };
      delete partial[key];
      const record = { book: book.id, chapter, translation, ...stats, date: new Date().toISOString() };
      return { ...applyFreezes(d), partial, history: [...applyFreezes(d).history, record] };
    });

  const openChapter = (b, n) => {
    setBook(b);
    setTestament(b.testament);
    setChapter(n);
    setView("type");
  };

  if (home) return <Home onStart={() => setHome(false)} />;

  return (
    <div className="app-container">
      {data.hideSide && <button className="show-side" onClick={() => toggle("hideSide")}>☰ Show side panel</button>}
      <div className="sidebar" hidden={data.hideSide}>
        <button className="hide-btn" onClick={() => toggle("hideSide")}>Hide side panel</button>
        <button className="back-home-btn" onClick={() => setHome(true)}>← Home</button>
        <nav className="views">
          {[["type", "Type"], ["stats", "Stats"], ["map", "Map"], ["shop", "Shop"]].map(([id, label]) => (
            <button key={id} className={view === id ? "active" : ""} onClick={() => setView(id)}>{label}</button>
          ))}
        </nav>
        <div className="gems">💎 {gemBalance(data)}</div>
        <label className="translation">
          Translation
          <select value={translation} onChange={(e) => setData({ ...data, translation: e.target.value })}>
            {[...TRANSLATIONS, ...data.owned].map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </label>
        <div className="testament-toggle">
          {[["OT", "Old Testament"], ["NT", "New Testament"]].map(([id, label]) => (
            <button key={id} className={testament === id ? "active" : ""} onClick={() => setTestament(id)}>{label}</button>
          ))}
        </div>
        <div className="books-list">
          {BOOKS.filter((b) => b.testament === testament).map((b) => {
            const count = [...done].filter((d) => d.startsWith(`${b.id}.`)).length;
            return (
              <button key={b.id} className={`book-item ${book?.id === b.id ? "active" : ""}`} onClick={() => { setBook(b); setChapter(null); setView("type"); }}>
                {b.name}
                {count > 0 && <small> {count}/{b.chapters}</small>}
              </button>
            );
          })}
        </div>
      </div>
      <div className="main-content">
        {view === "stats" && <Stats history={data.history} frozen={data.frozen} translation={translation} />}
        {view === "map" && <BibleMap history={data.history} started={started} translation={translation} onOpen={openChapter} />}
        {view === "shop" && <Shop data={data} setData={setData} />}
        {view === "type" && (
          <>
        {data.hideTop && <button className="hide-btn" onClick={() => toggle("hideTop")}>Show chapter panel</button>}
        <div className="chapter-nav" hidden={data.hideTop}>
          <button className="hide-btn" onClick={() => toggle("hideTop")}>Hide chapter panel</button>
          <h3>{book ? book.name : "Select a book"}</h3>
          <div className="chapters-list">
            {book && Array.from({ length: book.chapters }, (_, i) => i + 1).map((n) => (
              <button key={n} className={`chapter-item ${done.has(`${book.id}.${n}`) ? "done" : started.has(`${book.id}.${n}`) ? "started" : ""} ${chapter === n ? "active" : ""}`} onClick={() => setChapter(n)}>{n}</button>
            ))}
          </div>
        </div>
        <div className="container">
          {!key ? (
            <h1 className="heading">Select a book and chapter to begin</h1>
          ) : loaded.key !== key || (!loaded.verses && !loaded.error) ? (
            <p>Loading…</p>
          ) : loaded.error ? (
            <>
              <p>Couldn't load this chapter: {loaded.error}. Check your connection and try again.</p>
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
  );
}