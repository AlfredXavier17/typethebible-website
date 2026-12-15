import { useEffect, useRef, useState } from "react";

const zero = { index: 0, correct: 0, keys: 0, chars: 0, ms: 0 };

export default function Typing({ verses, title, saved, onSave, onComplete, onView }) {
  const [run, setRun] = useState(saved && saved.index < verses.length ? saved : zero);
  const [input, setInput] = useState("");
  const [result, setResult] = useState(null);
  const started = useRef(null);
  const box = useRef(null);
  const verse = verses[run.index];

  useEffect(() => box.current?.focus(), []);

  function type(e) {
    const value = e.target.value.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').slice(0, verse.text.length);
    started.current ??= Date.now();
    let { correct, keys } = run;
    for (let i = input.length; i < value.length; i++) {
      keys++;
      if (value[i] === verse.text[i]) correct++;
    }
    if (value.length < verse.text.length) {
      setRun({ ...run, correct, keys });
      setInput(value);
      return;
    }
    // Verse finished: move on straight away so no keystrokes are lost.
    const next = {
      index: run.index + 1,
      correct,
      keys,
      chars: run.chars + [...value].filter((c, i) => c === verse.text[i]).length,
      ms: run.ms + Math.max(Date.now() - started.current, 1),
    };
    started.current = null;
    setInput("");
    if (next.index < verses.length) {
      setRun(next);
      onSave(next);
    } else {
      const stats = {
        wpm: Math.round(next.chars / 5 / (next.ms / 60000)),
        accuracy: Math.round((next.correct / next.keys) * 100),
        seconds: Math.round(next.ms / 1000),
        verses: next.index,
      };
      setResult(stats);
      onComplete(stats);
    }
  }

  function restart() {
    started.current = null;
    setRun(zero);
    setInput("");
    setResult(null);
    onSave(null);
    setTimeout(() => box.current?.focus());
  }

  if (result)
    return (
      <>
        <h1 className="heading">{title} complete</h1>
        <div className="stats-grid">
          {[["WPM", result.wpm], ["Accuracy", `${result.accuracy}%`], ["Time", `${result.seconds}s`]].map(([label, value]) => (
            <div className="stat-item" key={label}>
              <div className="stat-label">{label}</div>
              <div className="stat-value">{value}</div>
            </div>
          ))}
        </div>
        <button className="cta-button" onClick={restart}>Retake chapter</button>
        <div className="result-links">
          <button className="cta-button" onClick={() => onView("stats")}>View stats</button>
          <button className="cta-button" onClick={() => onView("map")}>View Bible map</button>
        </div>
      </>
    );

  const percent = Math.round(((run.index + input.length / verse.text.length) / verses.length) * 100);

  return (
    <div className="typing-area" onClick={() => box.current.focus()}>
      <h1 className="heading">{title}:{verse.number}</h1>
      <div className="typing-box">
        {[...verse.text].map((char, i) => {
          const state = i < input.length ? (input[i] === char ? "correct" : "incorrect") : i === input.length ? "cursor" : "";
          return <span key={i} className={`char ${state}`}>{char}</span>;
        })}
      </div>
      <input
        ref={box}
        className="ghost-input"
        aria-label="Type the verse"
        value={input}
        onChange={type}
        onPaste={(e) => e.preventDefault()}
        onDrop={(e) => e.preventDefault()}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck="false"
      />
      <progress value={percent} max="100" /> <div className="progress-text">{percent}%</div>
      {run.index > 0 && <button className="link-button" onClick={restart}>Start chapter again</button>}
    </div>
  );
}