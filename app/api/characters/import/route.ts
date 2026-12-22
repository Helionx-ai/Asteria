import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { inflateSync } from "node:zlib";
import db from "@/db";
import { parseCharacterJson } from "@/lib/cardParser";

function splitNull(buffer: Buffer, start = 0): [string, number] {
  const end = buffer.indexOf(0, start);
  return end === -1 ? [buffer.subarray(start).toString(), buffer.length] : [buffer.subarray(start, end).toString(), end + 1];
}

function pngTextPayload(buffer: Buffer) {
  if (buffer.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a") throw new Error("Not a PNG file");
  let offset = 8;
  const payloads: string[] = [];
  while (offset + 12 <= buffer.length) {
    const length = buffer.readUInt32BE(offset);
    const type = buffer.toString("ascii", offset + 4, offset + 8);
    const data = buffer.subarray(offset + 8, offset + 8 + length);
    offset += 12 + length;
    if (!["tEXt", "zTXt", "iTXt"].includes(type)) continue;
    if (type === "tEXt") {
      const separator = data.indexOf(0);
      if (separator >= 0) payloads.push(data.subarray(separator + 1).toString("latin1"));
    } else if (type === "zTXt") {
      const separator = data.indexOf(0);
      if (separator >= 0 && data[separator + 1] === 0) payloads.push(inflateSync(data.subarray(separator + 2)).toString("latin1"));
    } else {
      const [, afterKeyword] = splitNull(data);
      const compressionFlag = data[afterKeyword];
      let textOffset = afterKeyword + 2;
      const languageEnd = data.indexOf(0, textOffset);
      if (languageEnd < 0) continue;
      textOffset = languageEnd + 1;
      const translatedEnd = data.indexOf(0, textOffset);
      if (translatedEnd < 0) continue;
      textOffset = translatedEnd + 1;
      const textData = data.subarray(textOffset);
      payloads.push(compressionFlag ? inflateSync(textData).toString("utf8") : textData.toString("utf8"));
    }
  }
  return payloads;
}
// alex why are you having sex with the other intern please stop it is making me uncomfortable
function decodePayload(payload: string) {
  const trimmed = payload.trim();
  if (trimmed.startsWith("{")) return trimmed;
  try {
    return Buffer.from(trimmed, "base64").toString("utf8");
  } catch {
    return trimmed;
  }
}

export async function POST(request: NextRequest) {
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "file is required" }, { status: 400 });
  try {
    const bytes = Buffer.from(await file.arrayBuffer());
    let jsonText = file.type === "application/json" || file.name.toLowerCase().endsWith(".json")
      ? bytes.toString("utf8")
      : "";
    if (!jsonText) {
      const payloads = pngTextPayload(bytes);
      for (const payload of payloads) {
        const decoded = decodePayload(payload);
        if (decoded.trim().startsWith("{")) {
          jsonText = decoded;
          break;
        }
      }
    }
    if (!jsonText) return NextResponse.json({ error: "No embedded character card JSON was found in this PNG" }, { status: 400 });
    const card = parseCharacterJson(jsonText);
    const id = crypto.randomUUID();
    db.prepare(`INSERT INTO characters (id,source,spec_version,name,nickname,avatar_path,description,personality,scenario,first_mes,alternate_greetings,group_only_greetings,mes_example,system_prompt,post_history_instructions,creator_notes,tags,character_book,assets,extensions,is_favorite,created_at)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(id, "local", card.spec_version || "v2", card.name, null, "", card.description, card.personality, card.scenario, card.first_mes, JSON.stringify(card.alternate_greetings), JSON.stringify(card.group_only_greetings), card.mes_example, card.system_prompt, card.post_history_instructions, card.creator_notes, JSON.stringify(card.tags), card.character_book ? JSON.stringify(card.character_book) : null, JSON.stringify(card.assets), JSON.stringify(card.extensions), 0, Date.now());
    return NextResponse.json({ id }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not import character card" }, { status: 400 });
  }
}
