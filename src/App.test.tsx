// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { App } from "./App";
import { Dialogue } from "./Dialogue";

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.restoreAllMocks();
});

it("reveals the line on the first tap and advances only on the next tap", () => {
  const next = vi.fn();
  render(<Dialogue text="Сніг б’є навскіс." speed="slow" next={next} />);
  fireEvent.click(screen.getByRole("button", { name: "Показати текст" }));
  expect(screen.getByText("Сніг б’є навскіс.")).toBeTruthy();
  expect(next).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Далі" }));
  expect(next).toHaveBeenCalledOnce();
});

it("starts from the menu and records only the lines already read", () => {
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  render(<App />);
  fireEvent.click(screen.getByRole("button", { name: "Нова гра" }));
  expect(screen.getByText(/Гірська дорога. Сутінки/)).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Далі" }));
  fireEvent.click(screen.getByRole("button", { name: "Історія" }));
  expect(screen.getByText(/Гірська дорога. Сутінки/)).toBeTruthy();
  expect(screen.queryByText(/Спершу ти помічаєш/)).toBeNull();
});
