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

import type { CharacterId, Emotion, Position } from "./direction";

const aliases = new Map<string, CharacterId>([
  ["Героїня", "heroine"],
  ["Доглядач", "caretaker"],
  ["Незнайомець", "caretaker"],
  ["Агата", "agatha"],
  ["Фелікс", "felix"],
  ["Морель", "morel"],
  ["Візник", "coachman"],
]);
export function characterId(speaker?: string): CharacterId | undefined {
  if (!speaker) return;
  return Object.hasOwn(characters, speaker)
    ? (speaker as CharacterId)
    : aliases.get(speaker);
}

type Sprites = Partial<Record<Emotion, string>>;
type Character = {
  portraits: Sprites;
  outfits?: Record<string, Sprites>;
  position?: Position;
  scale?: number;
  x?: number;
  y?: number;
};
export const characters: Record<CharacterId, Character> = {
  heroine: {
    portraits: {
      neutral: "./art/heroine-neutral.webp",
      serious: "./art/heroine-serious.webp",
      surprised: "./art/heroine-surprised.webp",
      worried: "./art/heroine-worried.webp",
    },
  },
  caretaker: {
    portraits: {
      neutral: "./art/caretaker-neutral.webp",
      smirk: "./art/caretaker-smirk.webp",
      serious: "./art/caretaker-serious.webp",
      worried: "./art/caretaker-worried.webp",
    },
  },
  agatha: { portraits: { neutral: "./art/agatha-neutral.webp" } },
  felix: { portraits: { neutral: "./art/felix-neutral.webp" } },
  morel: { portraits: { neutral: "./art/morel-neutral.webp" } },
  coachman: { portraits: {} },
};

export function portraitFor(
  id: CharacterId | undefined,
  emotion: Emotion = "neutral",
  outfit?: string,
  failed?: ReadonlySet<string>,
) {
  if (!id) return;
  const { portraits, outfits } = characters[id];
  const set = outfit ? outfits?.[outfit] : portraits;
  return [set?.[emotion], set?.neutral, portraits.neutral].find(
    (url) => url && !failed?.has(url),
  );
}
