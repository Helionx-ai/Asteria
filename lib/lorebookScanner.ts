import { estimateTokens } from "./tokenEstimator";

export type LorebookEntry = {
  id:string; keys:string[]; secondary_keys:string[]; content:string; enabled:boolean;
  case_sensitive:boolean; selective:boolean; insertion_order:number;
  position:"before_char"|"after_char"|"at_depth"; depth:number; constant?:boolean; priority?:number;
};

export function scanLorebooks(books: Array<{entries:LorebookEntry[]; scan_depth:number; token_budget:number}>, context: string) {
  const candidates: LorebookEntry[] = [];
  for (const book of books) for (const entry of book.entries) {
    if (!entry.enabled) continue;
    const scanText = entry.case_sensitive ? context : context.toLowerCase();
    const keys = entry.keys.map((key) => entry.case_sensitive ? key : key.toLowerCase());
    const secondary = entry.secondary_keys.map((key) => entry.case_sensitive ? key : key.toLowerCase());
    const primaryMatch = entry.constant || keys.some((key) => scanText.includes(key));
    const secondaryMatch = !entry.selective || secondary.length === 0 || secondary.some((key) => scanText.includes(key));
    if (primaryMatch && secondaryMatch) candidates.push(entry);
  }
  candidates.sort((a,b) => (b.priority ?? 0)-(a.priority ?? 0) || a.insertion_order-b.insertion_order);
  const included: LorebookEntry[] = [];
  let budget = Math.max(0, ...books.map((book) => book.token_budget));
  for (const entry of candidates) {
    const cost = estimateTokens(entry.content);
    if (cost <= budget) { included.push(entry); budget -= cost; }
  }
  return included;
}
