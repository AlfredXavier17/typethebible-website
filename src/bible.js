export const TRANSLATIONS = [
  { id: "BSB", name: "Berean Standard Bible" },
  { id: "ENGWEBP", name: "World English Bible" },
  { id: "eng_kjv", name: "King James Version" },
  { id: "eng_asv", name: "American Standard Version" },
];

const LIST = "GEN Genesis 50,EXO Exodus 40,LEV Leviticus 27,NUM Numbers 36,DEU Deuteronomy 34,JOS Joshua 24,JDG Judges 21,RUT Ruth 4,1SA 1 Samuel 31,2SA 2 Samuel 24,1KI 1 Kings 22,2KI 2 Kings 25,1CH 1 Chronicles 29,2CH 2 Chronicles 36,EZR Ezra 10,NEH Nehemiah 13,EST Esther 10,JOB Job 42,PSA Psalms 150,PRO Proverbs 31,ECC Ecclesiastes 12,SNG Song of Solomon 8,ISA Isaiah 66,JER Jeremiah 52,LAM Lamentations 5,EZK Ezekiel 48,DAN Daniel 12,HOS Hosea 14,JOL Joel 3,AMO Amos 9,OBA Obadiah 1,JON Jonah 4,MIC Micah 7,NAM Nahum 3,HAB Habakkuk 3,ZEP Zephaniah 3,HAG Haggai 2,ZEC Zechariah 14,MAL Malachi 4,MAT Matthew 28,MRK Mark 16,LUK Luke 24,JHN John 21,ACT Acts 28,ROM Romans 16,1CO 1 Corinthians 16,2CO 2 Corinthians 13,GAL Galatians 6,EPH Ephesians 6,PHP Philippians 4,COL Colossians 4,1TH 1 Thessalonians 5,2TH 2 Thessalonians 3,1TI 1 Timothy 6,2TI 2 Timothy 4,TIT Titus 3,PHM Philemon 1,HEB Hebrews 13,JAS James 5,1PE 1 Peter 5,2PE 2 Peter 3,1JN 1 John 5,2JN 2 John 1,3JN 3 John 1,JUD Jude 1,REV Revelation 22";

export const BOOKS = LIST.split(",").map((entry, i) => {
  const parts = entry.split(" ");
  const id = parts.shift();
  const chapters = Number(parts.pop());
  return { id, name: parts.join(" "), chapters, testament: i < 39 ? "OT" : "NT" };
});

// Make every character typeable on an ordinary keyboard.
export const clean = (text) =>
  text
    .replace(/¶/g, "")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[—–]/g, "-")
    .replace(/…/g, "...")
    .replace(/\s+/g, " ")
    .trim();

export function parseVerses(content) {
  return content
    .filter((item) => item.type === "verse")
    .map((verse) => {
      const joined = verse.content
        .map((part) => (typeof part === "string" ? part : part.text || ""))
        .filter(Boolean)
        .join(" ")
        .replace(/ ([,.;:!?)])/g, "$1");
      return { number: verse.number, text: clean(joined) };
    })
    .filter((verse) => verse.text);
}

const cache = new Map();

export async function fetchChapter(translation, book, chapter) {
  const url = `https://bible.helloao.org/api/${translation}/${book}/${chapter}.json`;
  if (!cache.has(url)) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Request failed (${res.status})`);
    const verses = parseVerses((await res.json()).chapter.content);
    if (!verses.length) throw new Error("No verses found");
    cache.set(url, verses);
  }
  return cache.get(url);
}

const getJson = (path) =>
  fetch(`https://bible.helloao.org/api/${path}`).then((res) => (res.ok ? res.json() : Promise.reject()));

let translationList;
export function fetchTranslations() {
  translationList ??= getJson("available_translations.json")
    .then((json) => json.translations)
    .catch((error) => {
      translationList = undefined;
      throw error;
    });
  return translationList;
}

// Some entries only carry an abbreviation in one of the name fields, so take the first real name.
export const fullName = (t) =>
  [t.englishName, t.name].find((n) => n && n !== t.id && n !== t.shortName && n.length > 5) ||
  t.englishName || t.name || t.id;

// The books this translation actually has, with its chapter counts.
export async function fetchBooks(translation) {
  const { books } = await getJson(`${translation}/books.json`);
  const counts = new Map(books.map((b) => [b.id, b.numberOfChapters]));
  return BOOKS.filter((b) => counts.has(b.id)).map((b) => ({ ...b, chapters: counts.get(b.id) || b.chapters }));
}