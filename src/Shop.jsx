import { useEffect, useState } from "react";
import { TRANSLATIONS } from "./bible";
import { gemBalance } from "./stats";

const THEMES = [["parchment", "Parchment"], ["midnight", "Midnight"], ["forest", "Forest"]];
const PRICE = { freeze: 30, theme: 40, translation: 10 };

export default function Shop({ data, setData }) {
    const [list, setList] = useState(null);
    const [error, setError] = useState(false);
    const [query, setQuery] = useState("");
    const gems = gemBalance(data);

    useEffect(() => {
    fetch("https://bible.helloao.org/api/available_translations.json")
        .then((res) => (res.ok ? res.json() : Promise.reject()))
        .then((json) => setList(json.translations))
        .catch(() => setError(true));
    }, []);

    const buy = (item, cost, changes) =>
    setData((d) =>
        gemBalance(d) < cost
        ? d
        : { ...d, ...changes(d), purchases: [...d.purchases, { item, cost, date: new Date().toISOString() }] }
    );

    const owned = new Set([...TRANSLATIONS, ...data.owned].map((t) => t.id));
    const freezes = data.purchases.filter((p) => p.item === "freeze").length - data.frozen.length;
    const words = query.toLowerCase().trim().split(/\s+/);
    const matches = (list || [])
    .filter((t) => {
        const text = `${t.id} ${t.name} ${t.englishName} ${t.shortName} ${t.languageEnglishName}`.toLowerCase();
        return query.trim() ? words.every((w) => text.includes(w)) : t.language === "eng";
    })
    .slice(0, 30);

    const button = (cost, onClick) => (
    <button className="cta-button small" disabled={gems < cost} onClick={onClick}>💎 {cost}</button>
    );

    return (
    <div className="page">
        <h1>Shop</h1>
        <p>You have 💎 {gems}. Earn more by finishing new chapters.</p>

        <h2>Streak freeze</h2>
        <div className="row">
        <span>Covers one missed week, used automatically. You have {freezes} of 3.</span>
        {freezes < 3 ? button(PRICE.freeze, () => buy("freeze", PRICE.freeze, () => ({}))) : <span>Full</span>}
        </div>

        <h2>Themes</h2>
        {[["default", "Original"], ...THEMES].map(([id, name]) => (
        <div className="row" key={id}>
            <span>{name}</span>
            {id === data.theme ? <span>In use</span> : id === "default" || data.themes.includes(id) ? (
            <button className="cta-button small" onClick={() => setData((d) => ({ ...d, theme: id }))}>Use</button>
            ) : button(PRICE.theme, () => buy(id, PRICE.theme, (d) => ({ theme: id, themes: [...d.themes, id] })))}
        </div>
        ))}

        <h2>Translations</h2>
        <input className="search" type="search" placeholder="Search by name or language" value={query} onChange={(e) => setQuery(e.target.value)} />
        {error && <p>Couldn’t load the translation list. Check your connection and reopen the shop.</p>}
        {!list && !error && <p>Loading…</p>}
        {list && !matches.length && <p>No translations match that search.</p>}
        {matches.map((t) => (
        <div className="row" key={t.id}>
            <span>
            {t.englishName || t.name} <small>({t.languageEnglishName}{t.numberOfBooks < 66 ? `, ${t.numberOfBooks} books only` : ""})</small>
            </span>
            {owned.has(t.id) ? <span>Owned</span> : button(PRICE.translation, () =>
            buy(t.id, PRICE.translation, (d) => ({ translation: t.id, owned: [...d.owned, { id: t.id, name: t.englishName || t.name }] })))}
        </div>
        ))}
    </div>
    );
}