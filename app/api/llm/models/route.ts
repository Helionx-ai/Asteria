import { NextResponse } from "next/server";
import db from "@/db";
import { validateLlmUrl } from "@/lib/security";


export async function GET() {
  const row = db.prepare("SELECT value_json FROM app_settings WHERE key='llm'").get() as {value_json:string}|undefined;
  let settings = {provider:"ollama", baseUrl:"http://localhost:11434", model:"", apiKey:""} as Record<string,string>;
  if (row) settings = {...settings,...JSON.parse(row.value_json)};
  const validation = await validateLlmUrl(settings.baseUrl);
  if (!validation.ok) return NextResponse.json({models:[],error:validation.error},{status:400});
  const base = validation.url.toString().replace(/\/$/, "");
  const url = settings.provider === "ollama" ? `${base}/api/tags` : `${base}/models`;
  try {
    const headers:Record<string,string> = {};
    if (settings.provider !== "ollama" && settings.apiKey && settings.apiKey !== "[redacted]") headers.authorization = `Bearer ${settings.apiKey}`;
    const response = await fetch(url,{headers,redirect:"error"});
    if (!response.ok) return NextResponse.json({models:[],error:`LLM returned ${response.status}`},{status:502});
    const data = await response.json();
    return NextResponse.json({models:data.models?.map((m:{name:string})=>m.name)||data.data?.map((m:{id:string})=>m.id)||[]});
  } catch {
    return NextResponse.json({models:[],error:"LLM unavailable"},{status:503});
  }
}
