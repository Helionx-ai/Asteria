import path from "node:path";

export function safeJoin(root: string, relativePath: string) {
  const resolvedRoot = path.resolve(root);
  const resolved = path.resolve(resolvedRoot, relativePath);
  if (resolved !== resolvedRoot && !resolved.startsWith(resolvedRoot + path.sep)) throw new Error("Path escapes permitted directory");
  if (relativePath.includes("\0") || /^[a-zA-Z]:/.test(relativePath) || relativePath.split(/[\\/]/).includes("..")) throw new Error("Unsafe path");
  return resolved;
}
