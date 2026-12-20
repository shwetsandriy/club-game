import type { Episode, Progress } from "./engine";
import { z } from "zod";
const key = "hotel.gallery.v1";
const schema = z.array(z.string());
export function readGallery(): string[] {
  try {
    return [
      ...new Set(schema.parse(JSON.parse(localStorage.getItem(key) ?? "[]"))),
    ];
  } catch {
    return [];
  }
}
export function recordGallery(
  episode: Episode,
  progress: Progress,
  previous: string[],
) {
  const ids = new Set([...previous, ...readGallery()]);
  for (const id of [
    ...progress.history.map((step) => step.id),
    progress.current,
  ]) {
    const node = episode.nodes.get(id);
    if (node && node.kind !== "episodeEnd" && node.cg?.unlock)
      ids.add(node.cg.id);
  }
  const next = [...ids];
  if (next.length === previous.length) return previous;
  try {
    localStorage.setItem(key, JSON.stringify(next));
  } catch {
    // Keep unlocks available in this tab.
  }
  return next;
}
