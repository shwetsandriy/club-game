export const backgrounds: Record<
  string,
  { theme: string; symbol: string; image?: string }
> = {
  menu: { theme: "road", symbol: "✦" },
  s1: { theme: "road", symbol: "✦" },
  lobby: { theme: "dining", symbol: "♢" },
  s2: { theme: "dining", symbol: "♨" },
  s3: { theme: "corridor", symbol: "17" },
  s4: { theme: "bedroom", symbol: "✧" },
  s5: { theme: "cellar", symbol: "23" },
};

export const characters: Record<string, { portrait?: string }> = {
  Героїня: {},
  Доглядач: {},
  Незнайомець: {},
  Агата: {},
  Фелікс: {},
  Морель: {},
  Візник: {},
};
