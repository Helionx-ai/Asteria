import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import type { NextRequest } from "next/server";

export function requireAdmin(request: NextRequest) {
  const configured = process.env.ASTERIA_ADMIN_TOKEN;
  if (!configured) return { ok: false as const, status: 503, error: "Admin access is not configured" };
  const authorization = request.headers.get("authorization") || "";
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  if (!token || token !== configured) return { ok: false as const, status: 401, error: "Unauthorized" };
  return { ok: true as const };
}

export function redactSettings(settings: Record<string, unknown>) {
  const result = structuredClone(settings);
  const llm = result.llm;
  if (llm && typeof llm === "object" && "apiKey" in llm) {
    (llm as Record<string, unknown>).apiKey = "[redacted]";
  }
  return result;
}

function normalizeHost(hostname: string) {
  return hostname.toLowerCase().replace(/^\[/, "").replace(/\]$/, "").replace(/\.$/, "");
}

export async function validateLlmUrl(rawUrl: string) {
  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    return { ok: false as const, error: "Invalid LLM base URL" };
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    return { ok: false as const, error: "LLM URL must use HTTP or HTTPS" };
  }
  const hostname = normalizeHost(url.hostname);
  const configuredAllowlist = process.env.ASTERIA_LLM_ALLOWED_HOSTS;
  const allowed = (configuredAllowlist || "localhost,127.0.0.1,::1")
    .split(",")
    .map(normalizeHost)
    .filter(Boolean);
  if (!allowed.includes(hostname)) return { ok: false as const, error: "LLM host is not allowlisted" };

  if (!configuredAllowlist) {
    const localNames = ["localhost", "127.0.0.1", "::1"];
    if (!localNames.includes(hostname)) return { ok: false as const, error: "LLM host is not allowlisted" };
  } else if (!isIP(hostname)) {
    const addresses = await lookup(hostname, { all: true }).catch(() => []);
    if (!addresses.length) return { ok: false as const, error: "LLM host could not be resolved" };
  }
  return { ok: true as const, url };
}
