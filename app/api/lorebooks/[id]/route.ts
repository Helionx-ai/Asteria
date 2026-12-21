import { NextRequest, NextResponse } from "next/server";
import db from "@/db";
export async function GET(_r:NextRequest,{params}:{params:Promise<{id:string}>}){const {id}=await params;const r=db.prepare("SELECT * FROM lorebooks WHERE id=?").get(id);return r?NextResponse.json(r):NextResponse.json({error:"Lorebook not found"},{status:404});}
export async function PATCH(request:NextRequest,{params}:{params:Promise<{id:string}>}){const {id}=await params;const b=await request.json();const fields=Object.keys(b);db.prepare(`UPDATE lorebooks SET ${fields.map(k=>`${k}=?`).join(",")} WHERE id=?`).run(...fields.map(k=>k==="entries"?JSON.stringify(b[k]):b[k]),id);return NextResponse.json({ok:true});}
export async function DELETE(_r:NextRequest,{params}:{params:Promise<{id:string}>}){const {id}=await params;db.prepare("DELETE FROM lorebooks WHERE id=?").run(id);return NextResponse.json({ok:true});}
