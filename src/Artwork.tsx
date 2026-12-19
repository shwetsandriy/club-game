import { useState } from "react";
import { backgrounds, characters } from "./assets";

function Layer({
  source,
  className,
  eager,
}: {
  source?: string;
  className: string;
  eager?: boolean;
}) {
  const [layers, setLayers] = useState({
    current: source,
    outgoing: undefined as string | undefined,
  });
  const [ready, setReady] = useState(() => new Set<string>());
  if (source !== layers.current)
    setLayers({
      current: source,
      outgoing:
        layers.current && ready.has(layers.current)
          ? layers.current
          : layers.outgoing,
    });
  const waiting = Boolean(source && !ready.has(source));
  function markReady(url: string) {
    setReady((previous) =>
      previous.has(url) ? previous : new Set([...previous, url]),
    );
  }

  return (
    <div className={`${className}${waiting ? " awaiting-art" : ""}`}>
      {[
        layers.outgoing === source ? undefined : layers.outgoing,
        layers.current,
      ].map(
        (url, index) =>
          url && (
            <img
              key={url}
              className={index === 0 ? "outgoing" : "incoming"}
              src={url}
              alt=""
              fetchPriority={eager ? "high" : "auto"}
              decoding="async"
              onLoad={() => markReady(url)}
              onError={(event) => {
                event.currentTarget.hidden = true;
                markReady(url);
              }}
            />
          ),
      )}
    </div>
  );
}

export function Artwork({
  location,
  speaker,
  moment,
}: {
  location: string;
  speaker?: string;
  moment?: string;
}) {
  const art = backgrounds[location] ?? backgrounds.menu;
  const portrait = speaker ? characters[speaker]?.portrait : undefined;
  return (
    <div
      className={`scene ${art.theme}${moment ? " " + moment : ""}`}
      data-location={location}
      aria-hidden="true"
    >
      <Layer
        source={art.image}
        className="backdrop"
        eager={location === "menu"}
      />
      <div className="ambient" />
      <div className="weather" />
      <Layer source={portrait} className="portrait" />
      <div className="vignette" />
    </div>
  );
}
