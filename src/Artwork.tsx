import { useEffect, useState } from "react";
import { backgrounds, characters } from "./assets";
import type { Cinematic, Episode, Node } from "./engine";
import {
  composition,
  failedImages,
  preload,
  sourceFor,
  type Actor,
} from "./staging";

function Layer({
  source,
  className,
  actor,
}: {
  source?: string;
  className: string;
  actor?: Actor;
}) {
  const url = actor ? sourceFor(actor) : source;
  const [visible, setVisible] = useState<string>();
  const [previous, setPrevious] = useState<string>();
  const [broken, setBroken] = useState<string>();
  const target = url === broken ? undefined : url;
  if (target && target === previous) {
    setVisible(target);
    setPrevious(visible);
  }
  const waiting = !!target && target !== visible;
  if (!target && visible) {
    setPrevious(visible);
    setVisible(undefined);
  }
  const outgoing = waiting ? visible : previous;
  const person = actor && characters[actor.character];
  return (
    <div
      className={className + (waiting ? " awaiting-art" : "")}
      data-character={actor?.character}
      data-emotion={actor?.emotion ?? (actor ? "neutral" : undefined)}
      data-position={actor?.position}
      style={
        person
          ? {
              translate: (person.x ?? 0) + "% " + (person.y ?? 0) + "%",
              scale: person.scale ?? 1,
            }
          : undefined
      }
    >
      {[outgoing === target ? undefined : outgoing, target].map(
        (src, index) =>
          src && (
            <img
              key={src}
              src={src}
              alt=""
              decoding={className === "cinematic" ? "sync" : "async"}
              className={index === 0 ? "outgoing" : "incoming"}
              onAnimationEnd={() => {
                if (index === 0 && !waiting) setPrevious(undefined);
              }}
              onLoad={() => {
                if (index === 1 && visible !== src) {
                  setPrevious(visible);
                  setVisible(src);
                }
              }}
              onError={(event) => {
                event.currentTarget.hidden = true;
                if (index === 1) {
                  failedImages.add(src);
                  setBroken(src);
                }
              }}
            />
          ),
      )}
    </div>
  );
}

export function Artwork({
  location,
  cg,
  node,
  episode,
}: {
  location: string;
  cg?: Cinematic;
  node?: Node;
  episode: Episode;
}) {
  const art = backgrounds[location] ?? backgrounds.menu;
  const { active, companion } = composition(node);
  const effect = node && "visualEffect" in node ? node.visualEffect : undefined;
  useEffect(() => {
    if (node) preload(episode, node);
  }, [episode, node]);
  return (
    <div
      className={["scene", art.theme, effect, companion && "paired"]
        .filter(Boolean)
        .join(" ")}
      data-location={location}
      aria-hidden="true"
    >
      <Layer source={art.image} className="backdrop" />
      <div className="ambient" />
      <div className="weather" />
      {companion && <Layer actor={companion} className="portrait secondary" />}
      <Layer actor={active} className="portrait active" />
      <Layer source={cg?.image} className="cinematic" />
      <div className="vignette" />
    </div>
  );
}
