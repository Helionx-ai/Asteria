import { NextRequest, NextResponse } from "next/server";
import db from "@/db";
import crypto from "node:crypto";


export async function GET() {
  const rows=db.prepare("SELECT * FROM characters ORDER BY created_at DESC").all();
  return NextResponse.json(rows);
}
export async function POST(request:NextRequest) {
  const body=await request.json();
  if (!body.name) return NextResponse.json({error:"name is required"},{status:400});
  const id=body.id || crypto.randomUUID();
  db.prepare(`INSERT INTO characters (id,source,spec_version,name,nickname,avatar_path,description,personality,scenario,first_mes,alternate_greetings,group_only_greetings,mes_example,system_prompt,post_history_instructions,creator_notes,tags,character_book,assets,extensions,is_favorite,created_at)
  VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(id,"local",body.spec_version||"v2",body.name,body.nickname||null,body.avatar_path||"",body.description||"",body.personality||"",body.scenario||"",body.first_mes||"",JSON.stringify(body.alternate_greetings||[]),JSON.stringify(body.group_only_greetings||[]),body.mes_example||"",body.system_prompt||"",body.post_history_instructions||"",body.creator_notes||"",JSON.stringify(body.tags||[]),body.character_book?JSON.stringify(body.character_book):null,JSON.stringify(body.assets||[]),JSON.stringify(body.extensions||{}),body.is_favorite?1:0,Date.now());
  return NextResponse.json({id},{status:201});
}
