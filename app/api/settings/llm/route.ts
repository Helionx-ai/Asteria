import { NextRequest, NextResponse } from "next/server";
import db from "@/db";

const defaults = {
  provider: "ollama",
  baseUrl: "http://localhost:11434",
  model: "",
  apiKey: "",
};

export async function GET() {
  const row = db.prepare("SELECT value_json FROM app_settings WHERE key='llm'").get() as { value_json:string } | undefined;
  if (!row) return NextResponse.json(defaults);
  const saved = JSON.parse(row.value_json);
  return NextResponse.json({ ...defaults, ...saved, apiKey: saved.apiKey ? "[redacted]" : "" });
}

export async function PUT(request: NextRequest) {
  const body = await request.json();
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid settings" }, { status: 400 });
  const provider = ["ollama", "openai_compat", "kobold", "ooba"].includes(body.provider) ? body.provider : "ollama";
  const baseUrl = typeof body.baseUrl === "string" ? body.baseUrl.trim().replace(/\/+$/, "") : "";
  const model = typeof body.model === "string" ? body.model.trim() : "";
  if (!baseUrl) return NextResponse.json({ error: "Base URL is required" }, { status: 400 });
  let apiKey = typeof body.apiKey === "string" ? body.apiKey : "";
  if (apiKey === "[redacted]") {
    const existing = db.prepare("SELECT value_json FROM app_settings WHERE key='llm'").get() as { value_json:string } | undefined;
    apiKey = existing ? (JSON.parse(existing.value_json).apiKey || "") : "";
  }
  db.prepare("INSERT INTO app_settings(key,value_json,updated_at) VALUES(?,?,?) ON CONFLICT(key) DO UPDATE SET value_json=excluded.value_json,updated_at=excluded.updated_at")
    .run("llm", JSON.stringify({ provider, baseUrl, model, apiKey }), Date.now());
  return NextResponse.json({ ok: true });
}
