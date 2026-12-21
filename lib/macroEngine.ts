export function expandMacros(template: string, vars: { char?: string; user?: string; scenario?: string } = {}) {
  const escaped = template.replace(/\\\{\{char\}\}/g, "\u0000CHAR\u0000")
    .replace(/\\\{\{user\}\}/g, "\u0000USER\u0000")
    .replace(/\\\{\{scenario\}\}/g, "\u0000SCENARIO\u0000");
  const out = escaped
    .replace(/\{\{char\}\}/gi, vars.char ?? "Character")
    .replace(/\{\{user\}\}/gi, vars.user ?? "User")
    .replace(/\{\{scenario\}\}/gi, vars.scenario ?? "")
    .replace(/\{\{time\}\}/gi, new Date().toLocaleTimeString())
    .replace(/\{\{date\}\}/gi, new Date().toLocaleDateString())
    .replace(/\{\{random:([^{}]+)\}\}/gi, (_m, choices: string) => {
      const parts = choices.split(",").map((x) => x.trim()).filter(Boolean);
      return parts.length ? parts[Math.floor(Math.random() * parts.length)] : "";
    })
    .replace(/\{\{roll:(\d+)d(\d+)\}\}/gi, (_m, count: string, sides: string) => {
      const n = Math.max(1, Math.min(100, Number(count) || 1));
      const s = Math.max(1, Math.min(1000, Number(sides) || 1));
      const rolls = Array.from({ length: n }, () => Math.floor(Math.random() * s) + 1);
      return String(rolls.reduce((a, b) => a + b, 0));
    });
  return out.replace(/\u0000CHAR\u0000/g, "{{char}}")
    .replace(/\u0000USER\u0000/g, "{{user}}")
    .replace(/\u0000SCENARIO\u0000/g, "{{scenario}}");
}
