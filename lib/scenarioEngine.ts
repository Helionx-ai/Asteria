export type ScenarioCard = {
  id: string; name: string; sensory_profile: Record<string,string>;
  tag_modifiers: Array<{id:string;match_tags:string[];match_mode:"any"|"all";behavior_type:"baseline"|"override"|"additive";effect:string}>;
  default_non_human_fallback: string;
};

export function resolveScenario(card: ScenarioCard, rawTags: string[], humanTags: string[], nonHumanTags: string[]) {
  const tags = rawTags.map((tag) => tag.trim().toLowerCase()).filter(Boolean);
  const nonHuman = new Set(nonHumanTags.map((tag) => tag.toLowerCase()));
  const characterNonHuman = tags.filter((tag) => nonHuman.has(tag));
  const isHumanBaseline = tags.includes("human") && characterNonHuman.length === 0;
  const matched = card.tag_modifiers.filter((rule) =>
    rule.match_mode === "all"
      ? rule.match_tags.every((tag) => tags.includes(tag.toLowerCase()))
      : rule.match_tags.some((tag) => tags.includes(tag.toLowerCase()))
  );
  const precedence = {baseline:0, additive:1, override:2};
  const resolved = [...matched].sort((a,b) => precedence[a.behavior_type]-precedence[b.behavior_type]);
  const conflictNotes = matched.length > 1 ? ["Multiple tag rules matched; resolved by baseline -> additive -> override."] : [];
  const fallbackApplied = !isHumanBaseline && characterNonHuman.length > 0 &&
    !matched.some((rule) => rule.match_tags.some((tag) => characterNonHuman.includes(tag.toLowerCase())));
  return {
    humanBaseline: isHumanBaseline,
    effects: isHumanBaseline ? [] : [...resolved.map((rule) => rule.effect), ...(fallbackApplied ? [card.default_non_human_fallback] : [])],
    conflictNotes,
    fallbackApplied,
  };
}
