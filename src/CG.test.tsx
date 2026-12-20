// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { App } from "./App";
import { activeCinematic, advance, compileEpisode, start } from "./engine";
import { readGallery } from "./gallery";

const first = {
  id: "arrival",
  image: "./art/hotel-exterior.webp",
  title: "Перший кадр",
};
const second = { id: "lobby", image: "./art/hotel-lobby.webp" };
const line = (id: string, cg?: object | null) => ({
  id,
  text: id,
  cg,
  kind: "narration",
});
const script = {
  id: "cg-test",
  title: "CG test",
  scenes: [
    {
      id: "s1",
      title: "Test",
      nodes: [
        line("start"),
        {
          id: "choose",
          text: "Вибрати маршрут",
          kind: "choice",
          options: [
            {
              id: "left",
              label: "Ліворуч",
              nodes: [
                line("first", first),
                line("hold"),
                line("second", second),
              ],
            },
            { id: "right", label: "Праворуч", nodes: [line("skip")] },
          ],
        },
        line("stop", null),
        line("after"),
      ],
    },
  ],
};
const episode = compileEpisode(script);
const click = (name: string) =>
  fireEvent.click(screen.getByRole("button", { name }));

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.restoreAllMocks();
});

it("selects the latest cue on the actual route and clears it at an explicit exit", () => {
  const choice = advance(episode, start(episode));
  let active = advance(episode, choice, "left");
  expect(activeCinematic(episode, active)?.id).toBe("arrival");
  active = advance(episode, active);
  expect(activeCinematic(episode, active)?.id).toBe("arrival");
  active = advance(episode, active);
  expect(activeCinematic(episode, active)?.id).toBe("lobby");
  expect(activeCinematic(episode, advance(episode, active))).toBeUndefined();
  expect(
    activeCinematic(episode, advance(episode, choice, "right")),
  ).toBeUndefined();
  expect(() =>
    compileEpisode({
      ...script,
      scenes: [
        {
          ...script.scenes[0],
          nodes: [line("bad", { ...first, image: "../bad.webp" })],
        },
      ],
    }),
  ).toThrow();
});

it("restores an active CG, handles failed images, and records each visited illustration once", async () => {
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  const dialogPrototype = window.HTMLDialogElement.prototype;
  Object.defineProperties(dialogPrototype, {
    showModal: {
      configurable: true,
      value(this: HTMLDialogElement) {
        this.open = true;
      },
    },
    close: {
      configurable: true,
      value(this: HTMLDialogElement) {
        this.open = false;
        this.dispatchEvent(new Event("close"));
      },
    },
  });
  let view = render(<App episode={episode} />);
  click("Галерея");
  expect((await screen.findAllByText("Заблоковано")).length).toBe(2);
  expect(screen.queryByText(first.title)).toBeNull();
  click("← До меню");
  click("Нова гра");
  click("Далі");
  const option = screen.getByRole("button", { name: /Ліворуч/ });
  fireEvent.click(option);
  fireEvent.click(option);
  expect(screen.getByText("first")).toBeTruthy();
  const image = () =>
    view.container.querySelector<HTMLImageElement>(".cinematic .incoming");
  expect(image()?.getAttribute("src")).toBe(first.image);
  fireEvent.load(image()!);
  click("Далі");
  expect(view.container.querySelector(".cinematic.awaiting-art")).toBeNull();
  view.unmount();
  view = render(<App episode={episode} />);
  click("Продовжити");
  expect(image()?.getAttribute("src")).toBe(first.image);
  expect(readGallery()).toEqual([first.id]);
  click("Далі");
  fireEvent.error(image()!);
  expect(image()).toBeNull();
  expect(screen.getByText("second")).toBeTruthy();
  click("Далі");
  expect(screen.getByText("stop")).toBeTruthy();
  expect(readGallery()).toEqual([first.id, second.id]);
  click("Меню");
  click("Галерея");
  fireEvent.click(await screen.findByRole("button", { name: first.title }));
  expect(screen.getByRole("dialog", { name: first.title })).toBeTruthy();
  click("Закрити");
  expect(screen.queryByRole("dialog")).toBeNull();
});
