import { z } from "zod";

const cardDataSchema = z.object({
  name:z.string().optional(),
  description:z.string().optional(),
  personality:z.string().optional(),
  scenario:z.string().optional(),
  first_mes:z.string().optional(),
  mes_example:z.string().optional(),
}).passthrough();

export function normalizeCharacterCard(input: unknown) {
  const root = input as Record<string, unknown>;
  const nested = (root.data ?? root) as Record<string, unknown>;
  cardDataSchema.parse(nested);
  return {
    name:String(nested.name ?? root.name ?? "Unnamed"),
    description:String(nested.description ?? root.description ?? ""),
    personality:String(nested.personality ?? root.personality ?? ""),
    scenario:String(nested.scenario ?? root.scenario ?? ""),
    first_mes:String(nested.first_mes ?? root.first_mes ?? ""),
    alternate_greetings:Array.isArray(nested.alternate_greetings) ? nested.alternate_greetings.map(String) : [],
    mes_example:String(nested.mes_example ?? root.mes_example ?? ""),
    system_prompt:String(nested.system_prompt ?? ""),
    post_history_instructions:String(nested.post_history_instructions ?? ""),
    tags:Array.isArray(nested.tags) ? nested.tags.map(String) : [],
    character_book:nested.character_book ?? null,
  };
}

export function parseCharacterJson(text: string) {
  return normalizeCharacterCard(JSON.parse(text));
}
