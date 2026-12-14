// Day number in the user's local time, so streaks don't break on daylight saving.
export const dayNumber = (date) => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;

export function streaks(history, today = new Date()) {
    const days = [...new Set(history.map((h) => dayNumber(new Date(h.date))))].sort((a, b) => a - b);
    let best = 0;
    let run = 0;
    days.forEach((day, i) => {
    run = i && day - days[i - 1] === 1 ? run + 1 : 1;
    best = Math.max(best, run);
    });
    // A streak stays alive until a whole day is missed.
    const alive = days.length && dayNumber(today) - days.at(-1) <= 1;
    return { current: alive ? run : 0, best };
}

export const average = (list, field) => list.length ? Math.round(list.reduce((sum, h) => sum + h[field], 0) / list.length) : 0;

export const completed = (history) => new Set(history.map((h) => `${h.book}.${h.chapter}`));