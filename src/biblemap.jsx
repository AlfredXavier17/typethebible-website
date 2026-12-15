import { BOOKS, TRANSLATIONS } from "./bible";
import { completed } from "./stats";

// [section name, first book, last book]
const SECTIONS = [
    ["Law", "GEN", "DEU"], ["History", "JOS", "EST"], ["Wisdom and poetry", "JOB", "SNG"],
    ["Major prophets", "ISA", "DAN"], ["Minor prophets", "HOS", "MAL"], ["Gospels and Acts", "MAT", "ACT"],
    ["Paul's letters", "ROM", "PHM"], ["General letters", "HEB", "JUD"], ["Revelation", "REV", "REV"],
];
const position = (id) => BOOKS.findIndex((b) => b.id === id);

export default function BibleMap({ history, started, translation, onOpen }) {
    const done = completed(history, translation);
    const total = BOOKS.reduce((sum, b) => sum + b.chapters, 0);
    const translationName = TRANSLATIONS.find((t) => t.id === translation)?.name || translation;

    return (
    <div className="page">
        <h1>Your {translationName} Bible Map</h1>
        <p>
        {done.size} of {total} chapters ({((done.size / total) * 100).toFixed(1)}%). Each square is a
        chapter in {translationName}. Green is finished, orange is in progress. Select one to type it.
        </p>
        {SECTIONS.map(([name, first, last]) => (
        <section key={name}>
            <h2>{name}</h2>
            <div className="map">
            {BOOKS.slice(position(first), position(last) + 1).map((book) => {
                const chapters = Array.from({ length: book.chapters }, (_, i) => i + 1);
                const full = chapters.every((n) => done.has(`${book.id}.${n}`));
                return (
                <div className={`map-book ${full ? "full" : ""}`} key={book.id}>
                    <h3>{book.name}{full && " ✓"}</h3>
                    <div className="squares">
                    {chapters.map((n) => (
                        <button
                        key={n}
                        className={done.has(`${book.id}.${n}`) ? "filled" : started.has(`${book.id}.${n}`) ? "started" : ""}
                        title={`${book.name} ${n}`}
                        aria-label={`${book.name} ${n}${done.has(`${book.id}.${n}`) ? ", completed" : started.has(`${book.id}.${n}`) ? ", in progress" : ""}`}
                        onClick={() => onOpen(book, n)}
                        />
                    ))}
                    </div>
                </div>
                );
            })}
            </div>
        </section>
        ))}
    </div>
    );
}