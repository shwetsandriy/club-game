import { useEffect, useState } from "react";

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
  const glyphs = Array.from(text);
  const [shown, setShown] = useState(0);
  const interval = speeds[speed].interval;
  const complete = interval === 0 || shown >= glyphs.length;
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
      <p className="dialogue-text">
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
      <button
        className="continue"
        onClick={() => (complete ? next() : setShown(glyphs.length))}
      >
        {complete ? "Далі" : "Показати текст"} <span aria-hidden="true">→</span>
      </button>
    </>
  );
}
