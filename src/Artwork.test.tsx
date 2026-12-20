// @vitest-environment jsdom
import { afterEach, it, expect, vi } from "vitest";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { Artwork } from "./Artwork";
import { characters, characterId, portraitFor } from "./assets";
import { composition, failedImages, preload } from "./staging";
import { compileEpisode } from "./engine";
import { decode } from "./persistence";
import data from "./story/episode-01.json";

const episode = compileEpisode(data);
const neutral = characters.heroine.portraits.neutral!;
const serious = characters.heroine.portraits.serious!;
const mock = "/fixtures/serious.webp";
const base = { kind: "dialogue", id: "line", speaker: "Героїня", text: "…" };
function fixture(extra: object = {}) {
  return {
    id: "test",
    title: "test",
    scenes: [{ id: "s1", title: "test", nodes: [{ ...base, ...extra }] }],
  };
}
function stage(extra: object = {}) {
  const book = compileEpisode(fixture(extra));
  return (
    <Artwork location="s1" episode={book} node={book.nodes.get(book.entry)} />
  );
}
afterEach(() => {
  cleanup();
  failedImages.clear();
  characters.heroine.portraits.serious = serious;
  vi.restoreAllMocks();
});

it("maps stable IDs and both caretaker labels independently of the visible speaker", () => {
  for (const id of Object.keys(characters)) expect(characterId(id)).toBe(id);
  expect(characterId("Незнайомець")).toBe("caretaker");
  expect(characterId("Доглядач")).toBe("caretaker");
  expect(characterId("Оповідач")).toBeUndefined();
  expect(episode.nodes.get("episode-01/s1/line-12")).toMatchObject({
    speaker: "Незнайомець",
    emotion: "serious",
  });
});
it("resolves registered, missing, and unillustrated characters", () => {
  expect(portraitFor("heroine")).toBe(neutral);
  expect(portraitFor("heroine", "sad")).toBe(neutral);
  expect(portraitFor("heroine", "worried")).toBe("./art/heroine-worried.webp");
  characters.heroine.portraits.serious = mock;
  expect(portraitFor("heroine", "serious")).toBe(mock);
  expect(portraitFor(undefined)).toBeUndefined();
  expect(portraitFor("coachman")).toBeUndefined();
});
it.each([
  { emotion: "confused" },
  { position: "top" },
  { characterVisibility: "false" },
  { visualEffect: "explode" },
  { companion: { character: "visitor" } },
])("rejects invalid direction %j", (invalid) => {
  expect(() => compileEpisode(fixture(invalid))).toThrow();
});
it("restores a version 1 save into the same scene and emotion", () => {
  const progress = decode(
    episode,
    JSON.stringify({
      episode: "episode-01",
      version: 1,
      current: "episode-01/s1/line-3",
      history: [{ id: "episode-01/s1/line-1" }, { id: "episode-01/s1/line-2" }],
    }),
  );
  const restored = episode.nodes.get(progress.current);
  expect(restored).toMatchObject({ background: "s1", speaker: "Героїня" });
  expect(composition(restored).active).toMatchObject({
    character: "heroine",
    emotion: "surprised",
    position: "center",
  });
});
it("keeps the same element when changing between emotions with the same fallback", () => {
  const view = render(stage());
  const img = view.container.querySelector(".portrait img")!;
  fireEvent.load(img);
  view.rerender(stage({ emotion: "sad" }));
  expect(view.container.querySelector(".portrait img")).toBe(img);
  expect(view.container.querySelector(".portrait .outgoing")).toBeNull();
});
it("keeps the visible layer until the new sprite loads and handles rapid reversal", () => {
  characters.heroine.portraits.serious = mock;
  const view = render(stage());
  const original = view.container.querySelector(".portrait img")!;
  fireEvent.load(original);
  view.rerender(stage({ emotion: "serious" }));
  expect(view.container.querySelector(".portrait.awaiting-art .outgoing")).toBe(
    original,
  );
  const pending = view.container.querySelector(".portrait .incoming")!;
  fireEvent.load(pending);
  view.rerender(stage());
  expect(view.container.querySelector(".portrait .incoming")).toBe(original);
  expect(view.container.querySelector(".portrait.awaiting-art")).toBeNull();
  view.rerender(stage({ emotion: "serious" }));
  expect(view.container.querySelector(".portrait .incoming")).toBe(pending);
});
it("falls back after an error and stops after a failed neutral image", () => {
  characters.heroine.portraits.serious = mock;
  const view = render(stage({ emotion: "serious" }));
  const current = () => view.container.querySelector(".portrait .incoming");
  fireEvent.error(current()!);
  expect(current()?.getAttribute("src")).toBe(neutral);
  fireEvent.error(current()!);
  expect(current()).toBeNull();
  view.rerender(stage({ emotion: "serious" }));
  expect(current()).toBeNull();
  expect(failedImages.size).toBe(2);
});
it("allows explicit two-person staging and hiding", () => {
  const view = render(stage({ companion: { character: "caretaker" } }));
  expect(view.container.querySelectorAll(".portrait img")).toHaveLength(2);
  view.rerender(stage({ characterVisibility: "hidden" }));
  expect(view.container.querySelector(".portrait .incoming")).toBeNull();
});
it("warms only registered images on adjacent branches once", () => {
  const book = compileEpisode({
    id: "book",
    title: "book",
    scenes: [
      {
        id: "s1",
        title: "test",
        nodes: [
          {
            kind: "choice",
            text: "?",
            id: "c",
            options: ["Фелікс", "Морель"].map((speaker) => ({
              id: speaker,
              label: speaker,
              nodes: [{ ...base, speaker, emotion: "sad" }],
            })),
          },
        ],
      },
    ],
  });
  const requests = vi.spyOn(HTMLImageElement.prototype, "src", "set");
  preload(book, book.nodes.get(book.entry)!);
  preload(book, book.nodes.get(book.entry)!);
  expect(requests.mock.calls.flat()).toEqual([
    "./art/hotel-exterior.webp",
    "./art/felix-neutral.webp",
    "./art/morel-neutral.webp",
  ]);
});
