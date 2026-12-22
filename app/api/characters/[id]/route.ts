import { NextRequest, NextResponse } from "next/server";
import db from "@/db";

export async function GET(_request:NextRequest,{params}:{params:Promise<{id:string}>}) {
  const {id}=await params;
  const row=db.prepare("SELECT * FROM characters WHERE id=?").get(id);
  return row ? NextResponse.json(row) : NextResponse.json({error:"Character not found"},{status:404});
}
export async function PATCH(request:NextRequest,{params}:{params:Promise<{id:string}>}) {
  const {id}=await params;
  const body=await request.json();
  const fields=Object.keys(body).filter((key)=>!["id","created_at","external_id","source"].includes(key));
  if (!fields.length) return NextResponse.json({ok:true});
  const jsonFields=new Set(["alternate_greetings","group_only_greetings","tags","assets","extensions","character_book"]);
  const set=fields.map((key)=>`${key}=?`).join(",");
  db.prepare(`UPDATE characters SET ${set} WHERE id=?`).run(...fields.map((key)=>jsonFields.has(key)?(body[key]==null?body[key]:JSON.stringify(body[key])):body[key]),id);
  return NextResponse.json({ok:true});
}
export async function DELETE(_request:NextRequest,{params}:{params:Promise<{id:string}>}) {
  const {id}=await params;
  db.prepare("DELETE FROM characters WHERE id=?").run(id);
  return NextResponse.json({ok:true});
}
// james if you don't stop fucking with my code i will fucking kill you - alex
// why dont you fuck me instead - james

// could yall please stop fucking in the comments please im going insane if i have to read one more comment about you two fucking each other i will fucking kill you both - andy