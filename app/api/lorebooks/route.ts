import { NextRequest, NextResponse } from "next/server";
import db from "@/db";
import crypto from "node:crypto";
export async function GET(){return NextResponse.json(db.prepare("SELECT * FROM lorebooks").all());}
export async function POST(request:NextRequest){const b=await request.json();if(!b.name)return NextResponse.json({error:"name is required"},{status:400});const id=b.id||crypto.randomUUID();db.prepare("INSERT INTO lorebooks (id,name,description,scan_depth,token_budget,entries,created_at) VALUES(?,?,?,?,?,?,?)").run(id,b.name,b.description||"",b.scan_depth??4,b.token_budget??1024,JSON.stringify(b.entries||[]),Date.now());return NextResponse.json({id},{status:201});}
