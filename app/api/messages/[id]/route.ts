import { NextRequest, NextResponse } from "next/server";
import db from "@/db";
export async function PATCH(request:NextRequest,{params}:{params:Promise<{id:string}>}){const {id}=await params;const b=await request.json();if(!Array.isArray(b.swipes))return NextResponse.json({error:"swipes required"},{status:400});db.prepare("UPDATE messages SET swipes=? WHERE id=?").run(JSON.stringify(b.swipes),id);return NextResponse.json({ok:true});}
export async function DELETE(_r:NextRequest,{params}:{params:Promise<{id:string}>}){const {id}=await params;db.prepare("DELETE FROM messages WHERE id=?").run(id);return NextResponse.json({ok:true});}
