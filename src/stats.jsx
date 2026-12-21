import { BOOKS } from "./bible";
import { average, completed, streaks } from "./stats";

function Chart({ title, values, unit }) {
    const max = Math.max(...values);
    const min = Math.min(...values);
    const x = (i) => (values.length === 1 ? 300 : (i / (values.length - 1)) * 580 + 10);
    const y = (v) => (max === min ? 60 : 110 - ((v - min) / (max - min)) * 100);
    return (
    <figure className="chart">
        <figcaption>{title} (low {min}{unit}, high {max}{unit})</figcaption>
        <svg viewBox="0 0 600 120" role="img" aria-label={`${title}, latest ${values.at(-1)}${unit}`}>
        <polyline points={values.map((v, i) => `${x(i)},${y(v)}`).join(" ")} />
        {values.map((v, i) => (
            <circle key={i} cx={x(i)} cy={y(v)} r="4"><title>{v}{unit}</title></circle>
        ))}
        </svg>
    </figure>
    );
}

export default function Stats({ history, frozen, translation, name }) {
    if (!history.length)
        return <p>No stats yet. Finish a chapter and your results will show up here.</p>;

    const streak = streaks(history, frozen);
    const recent = history.slice(-30);
    const cards = [
    ["Current streak", `${streak.current} weeks`],
    ["Best streak", `${streak.best} weeks`],
    [`Chapters read (${name})`, completed(history, translation).size],
    ["Average WPM", average(history, "wpm")],
    ["Best WPM", Math.max(...history.map((h) => h.wpm))],
    ["Average accuracy", `${average(history, "accuracy")}%`],
    ["Time typing", `${Math.round(history.reduce((s, h) => s + h.seconds, 0) / 60)} min`],
    ];

    return (
    <div className="page">
        <h1>Your stats</h1>
        <div className="cards">
        {cards.map(([label, value]) => (
            <div className="stat-item" key={label}>
            <div className="stat-label">{label}</div>
            <div className="stat-value">{value}</div>
            </div>
        ))}
        </div>
        <Chart title={`WPM, last ${recent.length}`} values={recent.map((h) => h.wpm)} unit="" />
        <Chart title={`Accuracy, last ${recent.length}`} values={recent.map((h) => h.accuracy)} unit="%" />
        <h2>Recent chapters</h2>
        <table>
        <thead><tr><th>Date</th><th>Chapter</th><th>WPM</th><th>Accuracy</th></tr></thead>
        <tbody>
            {history.slice(-10).reverse().map((h) => (
            <tr key={h.date}>
                <td>{new Date(h.date).toLocaleDateString()}</td>
                <td>{BOOKS.find((b) => b.id === h.book)?.name} {h.chapter}</td>
                <td>{h.wpm}</td>
                <td>{h.accuracy}%</td>
            </tr>
            ))}
        </tbody>
        </table>
    </div>
    );
}