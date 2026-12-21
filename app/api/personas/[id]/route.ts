import { NextRequest, NextResponse } from "next/server";
import db from "@/db";
export async function PATCH(request:NextRequest,{params}:{params:Promise<{id:string}>}){const {id}=await params;const b=await request.json();const fields=Object.keys(b);if(!fields.length)return NextResponse.json({ok:true});db.prepare(`UPDATE personas SET ${fields.map(k=>`${k}=?`).join(",")} WHERE id=?`).run(...fields.map(k=>k==="is_default"?b[k]?1:0:b[k]),id);return NextResponse.json({ok:true});}
export async function DELETE(_r:NextRequest,{params}:{params:Promise<{id:string}>}){const {id}=await params;db.prepare("DELETE FROM personas WHERE id=?").run(id);return NextResponse.json({ok:true});}
