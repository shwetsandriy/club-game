export const backgrounds: Record<
  string,
  { theme: string; symbol: string; image?: string }
> = {
  menu: { theme: "road", symbol: "✦", image: "./art/hotel-exterior.webp" },
  s1: { theme: "road", symbol: "✦", image: "./art/hotel-exterior.webp" },
  lobby: { theme: "lobby", symbol: "♢", image: "./art/hotel-lobby.webp" },
  s2: { theme: "dining", symbol: "♨", image: "./art/hotel-dining.webp" },
  s3: { theme: "corridor", symbol: "17", image: "./art/hotel-corridor.webp" },
  s4: { theme: "bedroom", symbol: "✧", image: "./art/heroine-bedroom.webp" },
  s5: { theme: "cellar", symbol: "23", image: "./art/hotel-basement.webp" },
};

export const characters: Record<string, { portrait?: string }> = {
  Героїня: { portrait: "./art/heroine-neutral.webp" },
  Доглядач: { portrait: "./art/caretaker-neutral.webp" },
  Незнайомець: { portrait: "./art/caretaker-neutral.webp" },
  Агата: { portrait: "./art/agatha-neutral.webp" },
  Фелікс: { portrait: "./art/felix-neutral.webp" },
  Морель: { portrait: "./art/morel-neutral.webp" },
  Візник: {},
};
