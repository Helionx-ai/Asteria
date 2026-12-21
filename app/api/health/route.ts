import { NextResponse } from "next/server";
import db from "@/db";
import "@/db/seed";

export async function GET() {
  try {
    db.prepare("SELECT 1").get();
    return NextResponse.json({ok:true,database:"connected"});
  } catch (error) {
    return NextResponse.json({ok:false,error:"Database unavailable"}, {status:503});
  }
}
