// All saved progress lives under one versioned key, so it can be migrated to accounts later.
const KEY = "ttb:v1";
const empty = () => ({ translation: "BSB", history: [], partial: {}, owned: [], purchases: [], frozen: [], themes: [], theme: "default", hideSide: false, hideTop: false });

export function load() {
  try {
    return { ...empty(), ...JSON.parse(localStorage.getItem(KEY)) };
  } catch {
    return empty();
  }
}

export function save(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // Storage full or blocked: typing still works, progress just isn't kept.
  }
}