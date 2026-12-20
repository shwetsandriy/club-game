import { compileEpisode } from "../src/engine.ts";
import { backgrounds, characterId, characters } from "../src/assets.ts";
import { existsSync } from "node:fs";
import { walk } from "../src/paths.ts";
import data from "../src/story/episode-01.json" with { type: "json" };

const episode = compileEpisode(data);
for (const { image } of episode.illustrations.values()) {
  if (!existsSync("public/" + image)) throw new Error("Missing CG: " + image);
}
for (const actor of Object.values(characters)) {
  for (const set of [actor.portraits, ...Object.values(actor.outfits ?? {})]) {
    for (const url of Object.values(set)) {
      if (!existsSync("public/" + url))
        throw new Error("Missing registered sprite: " + url);
    }
  }
}
for (const node of episode.nodes.values()) {
  if (node.kind === "episodeEnd") continue;
  const background = node.background ?? node.scene.id;
  if (!Object.hasOwn(backgrounds, background))
    throw new Error(`Unknown background: ${background}`);
  if (
    node.kind === "dialogue" &&
    node.speaker !== "Оповідач" &&
    !characterId(node.speaker)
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
