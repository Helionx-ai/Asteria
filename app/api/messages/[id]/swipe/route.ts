import { NextRequest, NextResponse } from "next/server";
import db from "@/db";
export async function PATCH(request:NextRequest,{params}:{params:Promise<{id:string}>}){const {id}=await params;const b=await request.json();if(!Number.isInteger(b.active_swipe_index))return NextResponse.json({error:"active_swipe_index required"},{status:400});db.prepare("UPDATE messages SET active_swipe_index=? WHERE id=?").run(b.active_swipe_index,id);return NextResponse.json({ok:true});}
