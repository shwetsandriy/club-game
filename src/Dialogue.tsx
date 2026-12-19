import { useEffect, useMemo, useState } from "react";

export const speeds = {
  slow: { label: "Повільна", interval: 42 },
  normal: { label: "Звичайна", interval: 26 },
  fast: { label: "Швидка", interval: 12 },
  instant: { label: "Миттєва", interval: 0 },
} as const;
export type Speed = keyof typeof speeds;

export function Dialogue({
  text,
  speed,
  next,
}: {
  text: string;
  speed: Speed;
  next: () => void;
}) {
  const glyphs = useMemo(() => Array.from(text), [text]);
  const [shown, setShown] = useState(0);
  const interval = speeds[speed].interval;
  const complete = interval === 0 || shown >= glyphs.length;
  function interact(tapCount: number) {
    if (tapCount > 1) return;
    if (complete) next();
    else setShown(glyphs.length);
  }
  useEffect(() => {
    if (complete) return;
    const timer = window.setInterval(
      () => setShown((count) => count + 1),
      interval,
    );
    return () => window.clearInterval(timer);
  }, [complete, interval]);

  return (
    <>
      <p
        className="dialogue-text"
        onClick={(event) => {
          if (!window.getSelection()?.toString()) interact(event.detail);
        }}
      >
        {complete ? (
          text
        ) : (
          <>
            <span className="sr-only">{text}</span>
            <span aria-hidden="true">{glyphs.slice(0, shown).join("")}</span>
          </>
        )}
        {!complete && (
          <span aria-hidden="true" className="unrevealed">
            {glyphs.slice(shown).join("")}
          </span>
        )}
      </p>
      <button className="continue" onClick={(event) => interact(event.detail)}>
        {complete ? "Далі" : "Показати текст"} <span aria-hidden="true">→</span>
      </button>
    </>
  );
}
