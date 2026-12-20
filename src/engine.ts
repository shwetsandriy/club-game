import { z } from "zod";
import { direction } from "./direction.ts";

const cinematic = z.object({
  id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  image: z.string().regex(/^\.\/art\/[a-z0-9-]+\.(webp|avif|png|jpe?g)$/),
  title: z.string().min(1).optional(),
  unlock: z.boolean().default(true),
});
const cgCue = cinematic.nullable().optional();
export type Cinematic = z.infer<typeof cinematic>;

const line = direction.extend({
  id: z.string().min(1),
  background: z.string().min(1).optional(),
  kind: z.enum(["dialogue", "narration", "thought"]),
  text: z.string().min(1),
  speaker: z.string().optional(),
  cg: cgCue,
});
const option = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  nodes: z.array(line).min(1),
});
const choice = z.object({
  background: z.string().min(1).optional(),
  kind: z.literal("choice"),
  id: z.string().min(1),
  text: z.string().min(1),
  options: z.array(option).min(2),
  cg: cgCue,
});
const episodeSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  scenes: z
    .array(
      z.object({
        id: z.string().min(1),
        title: z.string().min(1),
        nodes: z.array(z.union([line, choice])).min(1),
      }),
    )
    .min(1),
});

type Scene = Pick<
  z.infer<typeof episodeSchema>["scenes"][number],
  "id" | "title"
>;
export type Node = { id: string; scene: Scene } & (
  | (z.infer<typeof line> & { next: string })
  | {
      kind: "choice";
      text: string;
      options: { id: string; label: string; next: string }[];
      background?: string;
      cg?: Cinematic | null;
    }
  | { kind: "episodeEnd" }
);

export function compileEpisode(data: unknown) {
  const { id, title, scenes } = episodeSchema.parse(data);
  const nodes = new Map<string, Node>();
  const illustrations = new Map<string, Cinematic>();
  function add(node: Node) {
    if (nodes.has(node.id)) throw new Error(`Duplicate node: ${node.id}`);
    if (node.kind !== "episodeEnd" && node.cg) {
      const { id } = node.cg;
      const existing = illustrations.get(id);
      if (existing && JSON.stringify(existing) !== JSON.stringify(node.cg))
        throw new Error(`Conflicting CG definitions: ${id}`);
      illustrations.set(id, node.cg);
    }
    nodes.set(node.id, node);
    return node.id;
  }
  let entry = add({
    id: `${id}/end`,
    kind: "episodeEnd",
    scene: scenes[scenes.length - 1],
  });
  const seenScenes = new Set<string>();
  const seenChoices = new Set<string>();
  for (const { id: sceneId, title: sceneTitle, nodes: lines } of [
    ...scenes,
  ].reverse()) {
    if (seenScenes.has(sceneId)) throw new Error(`Duplicate scene: ${sceneId}`);
    seenScenes.add(sceneId);
    const scene = { id: sceneId, title: sceneTitle };
    for (let i = lines.length - 1; i >= 0; i--) {
      const node = lines[i];
      const prefix = `${id}/${scene.id}`;
      if (node.kind !== "choice") {
        entry = add({
          ...node,
          id: `${prefix}/${node.id}`,
          scene,
          next: entry,
        });
        continue;
      }
      if (seenChoices.has(node.id))
        throw new Error(`Duplicate choice: ${node.id}`);
      seenChoices.add(node.id);
      const options = node.options.map(
        ({ id: optionId, label, nodes: branch }) => {
          let next = entry;
          for (let j = branch.length - 1; j >= 0; j--) {
            next = add({
              ...branch[j],
              scene,
              next,
              background: branch[j].background ?? node.background,
              id: `${prefix}/${node.id}/${optionId}/${branch[j].id}`,
            });
          }
          return { id: optionId, label, next };
        },
      );
      entry = add({ ...node, id: `${id}/${node.id}`, scene, options });
    }
  }
  return { id, title, entry, nodes, illustrations };
}

export type Episode = ReturnType<typeof compileEpisode>;
export type Progress = {
  current: string;
  history: { id: string; option?: string }[];
};
export const start = (episode: Episode): Progress => ({
  current: episode.entry,
  history: [],
});

export function advance(
  episode: Episode,
  progress: Progress,
  optionId?: string,
): Progress {
  const node = episode.nodes.get(progress.current);
  if (!node || node.kind === "episodeEnd") return progress;
  const next =
    node.kind === "choice"
      ? node.options.find((item) => item.id === optionId)?.next
      : optionId === undefined
        ? node.next
        : undefined;
  if (!next) return progress;
  return {
    current: next,
    history: [...progress.history, { id: node.id, option: optionId }],
  };
}

export function activeCinematic(
  episode: Episode,
  progress: Progress,
): Cinematic | undefined {
  const current = episode.nodes.get(progress.current);
  if (!current || current.kind === "episodeEnd") return;
  if (current.cg !== undefined) return current.cg ?? undefined;
  for (let i = progress.history.length - 1; i >= 0; i--) {
    const item = episode.nodes.get(progress.history[i].id);
    if (item && item.kind !== "episodeEnd" && item.cg !== undefined)
      return item.cg ?? undefined;
  }
}
