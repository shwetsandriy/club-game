import { compileEpisode } from "../src/engine.ts";
import { backgrounds, characters } from "../src/assets.ts";
import { walk } from "../src/paths.ts";
import data from "../src/story/episode-01.json" with { type: "json" };

const episode = compileEpisode(data);
for (const node of episode.nodes.values()) {
  if (node.kind === "episodeEnd") continue;
  const background = node.background ?? node.scene.id;
  if (!Object.hasOwn(backgrounds, background))
    throw new Error(`Unknown background: ${background}`);
  if (
    node.kind === "dialogue" &&
    node.speaker !== "Оповідач" &&
    (!node.speaker || !Object.hasOwn(characters, node.speaker))
  ) {
    throw new Error(`Unknown speaker: ${node.speaker}`);
  }
}
const paths = [...walk(episode)];
const reached = new Set(
  paths.flatMap((path) => [
    ...path.history.map((step) => step.id),
    path.current,
  ]),
);
if (reached.size !== episode.nodes.size || paths.length !== 72)
  throw new Error("Episode coverage mismatch");
console.log(
  `${data.scenes.length} scenes, ${reached.size} nodes, ${paths.length} complete paths.`,
);
