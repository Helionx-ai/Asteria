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
  const stringValue = (...values: unknown[]) => {
    for (const value of values) {
      if (typeof value === "string") return value;
    }
    return "";
  };
  cardDataSchema.parse(nested);
  return {
    name:stringValue(nested.name, root.name, nested.char_name, root.char_name, nested.character_name, root.character_name) || "Unnamed",
    description:stringValue(nested.description, root.description, nested.char_description, root.char_description, nested.characterDescription, root.characterDescription),
    personality:stringValue(nested.personality, root.personality, nested.char_persona, root.char_persona, nested.characterPersonality, root.characterPersonality),
    scenario:stringValue(nested.scenario, root.scenario, nested.char_scenario, root.char_scenario, nested.characterScenario, root.characterScenario),
    first_mes:stringValue(nested.first_mes, root.first_mes, nested.firstMessage, root.firstMessage, nested.char_greeting, root.char_greeting),
    alternate_greetings:Array.isArray(nested.alternate_greetings) ? nested.alternate_greetings.map(String)
      : (Array.isArray(nested.alternateGreetings) ? nested.alternateGreetings.map(String) : []),
    mes_example:stringValue(nested.mes_example, root.mes_example, nested.example_dialogue, root.example_dialogue, nested.mesExample, root.mesExample),
    system_prompt:stringValue(nested.system_prompt, root.system_prompt, nested.systemPrompt, root.systemPrompt),
    post_history_instructions:stringValue(nested.post_history_instructions, root.post_history_instructions, nested.postHistoryInstructions, root.postHistoryInstructions),
    tags:Array.isArray(nested.tags) ? nested.tags.map(String) : (typeof nested.tags === "string" ? nested.tags.split(",").map((tag) => tag.trim()).filter(Boolean) : []),
    character_book:nested.character_book ?? nested.characterBook ?? nested.lorebook ?? null,
    creator_notes:stringValue(nested.creator_notes, root.creator_notes, nested.creatorNotes, root.creatorNotes),
    group_only_greetings:Array.isArray(nested.group_only_greetings) ? nested.group_only_greetings.map(String)
      : (Array.isArray(nested.groupOnlyGreetings) ? nested.groupOnlyGreetings.map(String) : []),
    assets:Array.isArray(nested.assets) ? nested.assets : [],
    extensions:nested.extensions && typeof nested.extensions === "object" ? nested.extensions : {},
    spec_version:typeof nested.spec === "string" ? nested.spec : (typeof root.spec === "string" ? root.spec : "v2"),
  };
}

export function parseCharacterJson(text: string) {
  return normalizeCharacterCard(JSON.parse(text));
}
