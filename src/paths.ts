import { advance, start, type Episode, type Progress } from "./engine.ts";

export function* walk(
  episode: Episode,
  progress = start(episode),
): Generator<Progress> {
  const node = episode.nodes.get(progress.current);
  if (!node) throw new Error(`Missing node ${progress.current}`);
  if (node.kind === "episodeEnd") {
    yield progress;
    return;
  }
  for (const option of node.kind === "choice"
    ? node.options.map((item) => item.id)
    : [undefined]) {
    const next = advance(episode, progress, option);
    if (
      next === progress ||
      next.history.some((step) => step.id === next.current)
    ) {
      throw new Error(`Blocked route at ${node.id}`);
    }
    yield* walk(episode, next);
  }
}
