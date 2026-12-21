import { NextRequest, NextResponse } from "next/server";
import db from "@/db";
import crypto from "node:crypto";
export async function GET(){return NextResponse.json(db.prepare("SELECT * FROM personas").all());}
export async function POST(request:NextRequest){const b=await request.json(); if(!b.name)return NextResponse.json({error:"name is required"},{status:400}); const id=b.id||crypto.randomUUID(); db.prepare("INSERT INTO personas (id,name,avatar_path,description,is_default) VALUES(?,?,?,?,?)").run(id,b.name,b.avatar_path||null,b.description||"",b.is_default?1:0); return NextResponse.json({id},{status:201});}
