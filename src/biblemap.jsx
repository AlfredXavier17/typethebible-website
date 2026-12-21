import { BOOKS } from "./bible";
import { completed } from "./stats";

// [section name, first book, last book]
const SECTIONS = [
    ["Law", "GEN", "DEU"], ["History", "JOS", "EST"], ["Wisdom and poetry", "JOB", "SNG"],
    ["Major prophets", "ISA", "DAN"], ["Minor prophets", "HOS", "MAL"], ["Gospels and Acts", "MAT", "ACT"],
    ["Paul's letters", "ROM", "PHM"], ["General letters", "HEB", "JUD"], ["Revelation", "REV", "REV"],
];
const position = (id) => BOOKS.findIndex((b) => b.id === id);

export default function BibleMap({ books, history, started, translation, name, onOpen }) {
    const done = completed(history, translation);
    const total = books.reduce((sum, b) => sum + b.chapters, 0);

    return (
    <div className="page">
        <h1>Your Bible map</h1>
        <p>
        {done.size} of {total} chapters ({((done.size / total) * 100).toFixed(1)}%). Each square is a
        chapter in the {name}. Green is finished, orange is in progress. Select one to type it.
        </p>
        {SECTIONS.map(([section, first, last]) => {
        const inSection = books.filter((b) => position(b.id) >= position(first) && position(b.id) <= position(last));
        return inSection.length > 0 && (
        <section key={section}>
            <h2>{section}</h2>
            <div className="map">
            {inSection.map((book) => {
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
        );
        })}
    </div>
    );
}