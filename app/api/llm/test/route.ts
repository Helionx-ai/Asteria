import { NextRequest, NextResponse } from "next/server";
import db from "@/db";
import { validateLlmUrl } from "@/lib/security";
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const row = db.prepare("SELECT value_json FROM app_settings WHERE key='llm'").get() as { value_json:string } | undefined;
  const saved = row ? JSON.parse(row.value_json) : {};
  const s = { provider:"ollama", baseUrl:"http://localhost:11434", model:"", ...saved, ...body };
  if (s.apiKey === "[redacted]") s.apiKey = saved.apiKey || "";
  const validation = await validateLlmUrl(s.baseUrl);
  if (!validation.ok) return NextResponse.json({ok:false,error:validation.error},{status:400});
  const base = validation.url.toString().replace(/\/$/,"");
  const url = s.provider === "ollama" ? `${base}/api/chat` : `${base}/chat/completions`;
  try {
    const headers:Record<string,string>={"content-type":"application/json"};
    if (s.provider !== "ollama" && s.apiKey) headers.authorization=`Bearer ${s.apiKey}`;
    const r = await fetch(url,{
      method:"POST",
      headers,
      body:JSON.stringify({model:s.model,messages:[{role:"user",content:"Reply OK"}],stream:false}),
      redirect:"error",
    });
    return NextResponse.json({ok:r.ok,status:r.status});
  } catch {
    return NextResponse.json({ok:false,error:"LLM unavailable"},{status:503});
  }
}
