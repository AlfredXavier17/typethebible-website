export const dayNumber = (date) =>
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;
// Weeks run Monday to Sunday in the user's local time.
export const weekNumber = (date) => Math.floor((dayNumber(date) + 3) / 7);
const weekOf = (item) => weekNumber(new Date(item.date));

// Weekly streak: at least one finished chapter each week. Frozen weeks bridge a gap without adding to it.
export function streaks(history, frozen = [], today = new Date()) {
    const active = new Set(history.map(weekOf));
    const weeks = [...new Set([...active, ...frozen])].sort((a, b) => a - b);
    let best = 0;
    let run = 0;
    weeks.forEach((week, i) => {
    if (i && week - weeks[i - 1] > 1) run = 0;
    if (active.has(week)) run++;
    best = Math.max(best, run);
    });
    const alive = weeks.length && weekNumber(today) - weeks.at(-1) <= 1;
    return { current: alive ? run : 0, best };
}

// Spend freezes on missed weeks. A freeze only covers weeks from the week it was bought.
export function applyFreezes(data, today = new Date()) {
    if (!data.history.length) return data;
    const last = Math.max(...data.history.map(weekOf), ...data.frozen);
    const unused = data.purchases.filter((p) => p.item === "freeze").slice(data.frozen.length);
    const missed = [];
    for (let week = last + 1; week < weekNumber(today); week++) missed.push(week);
    const covered = missed.length && missed.every((week, i) => unused[i] && weekOf(unused[i]) <= week);
    return covered ? { ...data, frozen: [...data.frozen, ...missed] } : data;
}

// Gems are only earned the first time you finish a chapter in a translation, so retakes can't farm them.
export function gemBalance({ history, purchases }) {
    const seen = new Set();
    let gems = 0;
    for (const h of history) {
    const key = `${h.translation}.${h.book}.${h.chapter}`;
    if (seen.has(key)) continue;
    seen.add(key);
    gems += 5 + Math.floor((h.verses || 0) / 5) + (h.accuracy >= 95 ? 3 : 0);
    }
    return gems - purchases.reduce((sum, p) => sum + p.cost, 0);
}

export const average = (list, field) =>
    list.length ? Math.round(list.reduce((sum, h) => sum + h[field], 0) / list.length) : 0;

export const completed = (history, translation) =>
    new Set(history.filter((h) => h.translation === translation).map((h) => `${h.book}.${h.chapter}`));