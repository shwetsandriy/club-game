export const personalization = {
  heroineName: "Софія",
  maleLeadName: "Андрій",
  favoriteDrink: "кава",
  favoriteFood: "суші",
  personalJoke: "",
  personalMemory: "",
  personalHabit: "кусати губи коли переживаєш",
};

const fields = {
  "Ім'я дружини": "heroineName",
  "Ім'я чоловіка": "maleLeadName",
  "Її улюблений напій": "favoriteDrink",
  "Її улюблена страва": "favoriteFood",
  "Наш особистий жарт": "personalJoke",
  "Особистий спогад": "personalMemory",
  "Її маленька звичка": "personalHabit",
} as const;

export function personalize(text: string) {
  return text.replace(/\[([^\]]+)\]/g, (token, name: string) => {
    const field = fields[name as keyof typeof fields];
    const value = personalization[field];
    if (value) return value;
    if (import.meta.env.DEV) console.warn("Незаповнений шаблон", token);
    return token;
  });
}
