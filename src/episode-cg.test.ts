import { expect, it } from "vitest";
import { activeCinematic, advance, compileEpisode, start } from "./engine";
import { walk } from "./paths";
import data from "./story/episode-01.json";

it("displays the three CG at the specified nodes on all 72 routes", () => {
  const episode = compileEpisode(data);
  const paths = [...walk(episode)];
  let teaRoutes = 0;
  for (const path of paths) {
    const tea = path.history.some(
      (step) => step.id === "episode-01/c4" && step.option === "o1",
    );
    if (tea) teaRoutes++;
    let progress = start(episode);
    const ranges = new Map<string, string[]>();
    for (const step of path.history) {
      const cg = activeCinematic(episode, progress);
      if (cg) ranges.set(cg.id, [...(ranges.get(cg.id) ?? []), step.id]);
      progress = advance(episode, progress, step.option);
    }
    const sceneIds = (scene: number, first: number, last: number) =>
      Array.from(
        { length: last - first + 1 },
        (_, i) => `episode-01/s${scene}/line-${first + i}`,
      );
    const room17 = path.history.map(({ id }) => id);
    expect(ranges.get("room-17")).toEqual(
      room17.slice(
        room17.indexOf("episode-01/s3/line-12"),
        room17.indexOf("episode-01/c3"),
      ),
    );
    expect(ranges.get("tea-for-two")).toEqual(
      tea
        ? Array.from({ length: 13 }, (_, i) => `episode-01/s4/c4/o1/${i + 4}`)
        : undefined,
    );
    expect(ranges.get("room-23")).toEqual(sceneIds(5, 27, 31));
    expect(activeCinematic(episode, progress)).toBeUndefined();
  }
  expect(paths).toHaveLength(72);
  expect(teaRoutes).toBe(36);
});
