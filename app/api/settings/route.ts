import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import db from "@/db";
import { redactSettings, requireAdmin } from "@/lib/security";


const settingsSchema = z.record(z.string(), z.unknown());
export async function GET(request: NextRequest) {
  const authorization = requireAdmin(request);
  if (!authorization.ok) return NextResponse.json({error:authorization.error},{status:authorization.status});
  const rows = db.prepare("SELECT key,value_json FROM app_settings").all() as Array<{key:string,value_json:string}>;
  const settings:Record<string,unknown> = {};
  for (const row of rows) settings[row.key] = JSON.parse(row.value_json);
  return NextResponse.json(redactSettings(settings));
}
export async function PUT(request:NextRequest) {
  const authorization = requireAdmin(request);
  if (!authorization.ok) return NextResponse.json({error:authorization.error},{status:authorization.status});
  const parsed = settingsSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({error:"Invalid settings"},{status:400});
  const entries = Object.entries(parsed.data);
  for (const [key, value] of entries) {
    if (key === "llm" && value && typeof value === "object" && "apiKey" in value) {
      const llm = value as Record<string, unknown>;
      if (llm.apiKey === "[redacted]") {
        const existing = db.prepare("SELECT value_json FROM app_settings WHERE key='llm'").get() as {value_json:string}|undefined;
        if (existing) {
          const saved = JSON.parse(existing.value_json) as Record<string, unknown>;
          llm.apiKey = saved.apiKey;
        } else {
          delete llm.apiKey;
        }
      }
    }
  }
  const insert = db.prepare("INSERT INTO app_settings(key,value_json,updated_at) VALUES(?,?,?) ON CONFLICT(key) DO UPDATE SET value_json=excluded.value_json,updated_at=excluded.updated_at");
  const now=Date.now();
  const tx=db.transaction((entries:[string,unknown][])=>entries.forEach(([key,value])=>insert.run(key,JSON.stringify(value),now)));
  tx(entries);
  return NextResponse.json({ok:true});
}
