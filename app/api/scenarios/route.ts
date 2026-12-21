import { NextRequest, NextResponse } from "next/server";
import db from "@/db";
import crypto from "node:crypto";
export async function GET(){return NextResponse.json(db.prepare("SELECT * FROM scenario_cards").all());}
export async function POST(request:NextRequest){const b=await request.json();if(!b.name)return NextResponse.json({error:"name is required"},{status:400});const id=b.id||crypto.randomUUID();db.prepare(`INSERT INTO scenario_cards (id,name,author,summary,cover_image,sensory_profile,tag_modifiers,default_non_human_fallback,world_lorebook,recommended_samplers,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)`).run(id,b.name,b.author||"",b.summary||"",b.cover_image||null,JSON.stringify(b.sensory_profile||{}),JSON.stringify(b.tag_modifiers||[]),b.default_non_human_fallback||"",b.world_lorebook?JSON.stringify(b.world_lorebook):null,b.recommended_samplers?JSON.stringify(b.recommended_samplers):null,Date.now());return NextResponse.json({id},{status:201});}
