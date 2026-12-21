export function estimateTokens(text: string) {
  return Math.ceil(text.length / 4) + (text ? 2 : 0);
}
