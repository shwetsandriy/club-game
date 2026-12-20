import { z } from "zod";

const character = z.enum([
  "heroine",
  "caretaker",
  "agatha",
  "felix",
  "morel",
  "coachman",
]);
const emotion = z.enum([
  "neutral",
  "happy",
  "smile",
  "smirk",
  "serious",
  "surprised",
  "worried",
  "angry",
  "sad",
  "tender",
  "determined",
  "embarrassed",
]);
const position = z.enum(["left", "center", "right"]);
export type CharacterId = z.infer<typeof character>;
export type Emotion = z.infer<typeof emotion>;
export type Position = z.infer<typeof position>;

const actor = z.object({
  character: character.optional(),
  emotion: emotion.optional(),
  position: position.optional(),
  outfit: z.string().min(1).optional(),
});
export const direction = actor.extend({
  characterVisibility: z.enum(["visible", "hidden"]).optional(),
  visualEffect: z.enum(["return-pressure", "focus"]).optional(),
  companion: actor.extend({ character }).optional(),
});
export type Direction = z.infer<typeof direction>;
