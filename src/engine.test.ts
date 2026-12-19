import { describe, expect, it, vi } from "vitest";
import { advance, compileEpisode, start } from "./engine";
import { decode, key, read, write } from "./persistence";
import { walk } from "./paths";
import data from "./story/episode-01.json";

const episode = compileEpisode(data);
const paths = [...walk(episode)];

describe("episode", () => {
  it("reaches the ending on all 72 distinct routes and covers every node", () => {
    expect(paths).toHaveLength(72);
    const visits = new Set<string>();
    const selections = new Set<string>();
    for (const path of paths) {
      expect(path.current).toBe("episode-01/end");
      const options = path.history.filter((step) => step.option);
      expect(options).toHaveLength(5);
      selections.add(options.map((step) => step.option).join(","));
      for (const step of path.history) visits.add(step.id);
      visits.add(path.current);
    }
    expect(selections.size).toBe(72);
    expect(visits.size).toBe(episode.nodes.size);
  });

  it("rejects invalid data and duplicate scene IDs", () => {
    expect(() => compileEpisode({})).toThrow();
    expect(() =>
      compileEpisode({ ...data, scenes: [data.scenes[0], data.scenes[0]] }),
    ).toThrow();
  });

  it("ignores advance without an option at a choice", () => {
    let progress = start(episode);
    while (episode.nodes.get(progress.current)?.kind !== "choice")
      progress = advance(episode, progress);
    expect(advance(episode, progress)).toBe(progress);
    expect(advance(episode, progress, "invalid")).toBe(progress);
    expect(advance(episode, progress, "o1")).not.toBe(progress);
  });
});

describe("saves", () => {
  it("round trips each completed route and rejects a different cursor", () => {
    for (const progress of paths) {
      const record = { version: 1, episode: episode.id, ...progress };
      expect(JSON.stringify(decode(episode, JSON.stringify(record)))).toBe(
        JSON.stringify(progress),
      );
      expect(() =>
        decode(episode, JSON.stringify({ ...record, current: episode.entry })),
      ).toThrow();
    }
  });

  it("handles malformed data and unavailable storage", () => {
    const store = {
      getItem: vi.fn(() => "{"),
      setItem: vi.fn(() => {
        throw new Error("Quota");
      }),
    };
    vi.stubGlobal("localStorage", store);
    try {
      expect(read(episode)).toMatchObject({
        progress: null,
        warning: expect.any(String),
      });
      expect(store.getItem).toHaveBeenCalledWith(key);
      expect(write(episode, start(episode))).toContain("не зберігся");
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
