import { backgrounds, characterId, characters, portraitFor } from "./assets";
import type { CharacterId, Direction } from "./direction";
import type { Episode, Node } from "./engine";

export function composition(node?: Node) {
  if (
    !node ||
    node.kind === "episodeEnd" ||
    node.kind === "choice" ||
    node.characterVisibility === "hidden"
  )
    return {};
  const id =
    node.character ??
    (node.kind === "dialogue" ? characterId(node.speaker) : undefined);
  if (!id) return {};
  const companion = node.companion;
  return {
    active: {
      character: id,
      emotion: node.emotion,
      outfit: node.outfit,
      position:
        node.position ??
        characters[id].position ??
        (companion ? "left" : "center"),
    },
    companion: companion && {
      ...companion,
      position:
        companion.position ?? (node.position === "right" ? "left" : "right"),
    },
  } as const;
}

export type Actor = Pick<Direction, "emotion" | "outfit" | "position"> & {
  character: CharacterId;
};
export const failedImages = new Set<string>();
export function sourceFor(actor?: Actor) {
  return portraitFor(
    actor?.character,
    actor?.emotion,
    actor?.outfit,
    failedImages,
  );
}

const recent = new Map<string, HTMLImageElement>();
function warm(url?: string) {
  if (!url || failedImages.has(url) || recent.has(url)) return;
  if (recent.size >= 10) recent.delete(recent.keys().next().value!);
  const image = new Image();
  recent.set(url, image);
  image.onerror = () => {
    failedImages.add(url);
    recent.delete(url);
  };
  image.src = url;
  // Decode ahead of the transition. A cancelled decode can still load normally.
  void image.decode?.().catch(() => {});
}

export function preload(episode: Episode, node: Node) {
  if (node.kind === "episodeEnd") return;
  const targets =
    node.kind === "choice" ? node.options.map((o) => o.next) : [node.next];
  for (const target of targets) {
    const next = episode.nodes.get(target);
    if (!next || next.kind === "episodeEnd") continue;
    warm(next.cg?.image);
    if (next.kind === "choice") {
      preload(episode, next);
      continue;
    }
    warm(backgrounds[next.background ?? next.scene.id]?.image);
    const { active, companion } = composition(next);
    warm(sourceFor(active));
    warm(sourceFor(companion));
  }
}
