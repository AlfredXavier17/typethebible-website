import { useEffect, useState } from "react";
import { BOOKS, TRANSLATIONS, fetchChapter } from "./bible";
import { load, save } from "./storage";
import Typing from "./Typing";
import Home from "./Home";

export default function App() {
  const [data, setData] = useState(load);
  const [home, setHome] = useState(true);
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

  const done = new Set(data.history.map((h) => `${h.book}.${h.chapter}`));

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
      return { ...d, partial, history: [...d.history, record] };
    });

  if (home) return <Home onStart={() => setHome(false)} />;

  return (
    <div className="app-container">
      <div className="sidebar">
        <button className="back-home-btn" onClick={() => setHome(true)}>← Home</button>
        <label className="translation">
          Translation
          <select value={translation} onChange={(e) => setData({ ...data, translation: e.target.value })}>
            {TRANSLATIONS.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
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
              <button key={b.id} className={`book-item ${book?.id === b.id ? "active" : ""}`} onClick={() => { setBook(b); setChapter(null); }}>
                {b.name}
                {count > 0 && <small> {count}/{b.chapters}</small>}
              </button>
            );
          })}
        </div>
      </div>
      <div className="main-content">
        <div className="chapter-nav">
          <h3>{book ? book.name : "Select a book"}</h3>
          <div className="chapters-list">
            {book && Array.from({ length: book.chapters }, (_, i) => i + 1).map((n) => (
              <button key={n} className={`chapter-item ${done.has(`${book.id}.${n}`) ? "done" : ""} ${chapter === n ? "active" : ""}`} onClick={() => setChapter(n)}>{n}</button>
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
              <p>Couldn’t load this chapter: {loaded.error}. Check your connection and try again.</p>
              <button className="cta-button" onClick={() => setRetry(retry + 1)}>Try again</button>
            </>
          ) : (
            <Typing key={key} verses={loaded.verses} title={`${book.name} ${chapter}`} saved={data.partial[key]} onSave={savePartial} onComplete={complete} />
          )}
        </div>
      </div>
    </div>
  );
}
