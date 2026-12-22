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

function isPrivateAddress(address: string) {
  if (isIP(address) === 4) {
    const [a,b] = address.split(".").map(Number);
    return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127) || a >= 224;
  }
  const host = address.toLowerCase();
  return host === "::1" || host === "::" || /^(fc|fd|fe[89ab]|ff)/.test(host);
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
  const allowed = configuredAllowlist
    ? configuredAllowlist.split(",").map(normalizeHost).filter(Boolean)
    : [];
  if (configuredAllowlist && !allowed.includes(hostname)) return { ok: false as const, error: "LLM host is not allowlisted" };
  const localNames = ["localhost", "127.0.0.1", "::1"];
  if (!isIP(hostname) && !localNames.includes(hostname)) {
    const addresses = await lookup(hostname, { all: true }).catch(() => []);
    if (!addresses.length) return { ok: false as const, error: "LLM host could not be resolved" };
    if (addresses.some(({address}) => isPrivateAddress(address))) {
      return { ok: false as const, error: "LLM host resolves to a private or reserved address" };
    }
  } else if (isIP(hostname) && isPrivateAddress(hostname) && !localNames.includes(hostname)) {
    return { ok: false as const, error: "LLM host is a private or reserved address" };
  }
  return { ok: true as const, url };
}
