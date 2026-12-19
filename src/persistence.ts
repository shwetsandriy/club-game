import { z } from "zod";
import { advance, start, type Episode, type Progress } from "./engine";

export const key = "hotel.progress.v1";
const saveSchema = z.object({
  version: z.literal(1),
  episode: z.string(),
  current: z.string(),
  history: z.array(z.object({ id: z.string(), option: z.string().optional() })),
});

export function decode(episode: Episode, raw: string): Progress {
  const data = saveSchema.parse(JSON.parse(raw));
  if (data.episode !== episode.id) throw new Error("Unknown episode");
  let progress = start(episode);
  for (const step of data.history) {
    const next = advance(episode, progress, step.option);
    if (next === progress || step.id !== progress.current)
      throw new Error("Invalid history");
    progress = next;
  }
  if (progress.current !== data.current) throw new Error("Invalid position");
  return progress;
}

export function read(episode: Episode) {
  try {
    const raw = localStorage.getItem(key);
    return { progress: raw ? decode(episode, raw) : null, warning: "" };
  } catch {
    return {
      progress: null,
      warning: "Не вдалося відновити збереження на цьому пристрої.",
    };
  }
}

export function write(episode: Episode, progress: Progress) {
  try {
    localStorage.setItem(
      key,
      JSON.stringify({ version: 1, episode: episode.id, ...progress }),
    );
    return "";
  } catch {
    return "Прогрес не зберігся на пристрої. Гру можна продовжити в цій вкладці.";
  }
}
