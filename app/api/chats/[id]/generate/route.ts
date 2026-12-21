import { NextRequest } from "next/server";
import db from "@/db";
import crypto from "node:crypto";
import { validateLlmUrl } from "@/lib/security";

export async function POST(request: NextRequest, {params}:{params:Promise<{id:string}>}) {
  const {id}=await params;
  const body=await request.json().catch(()=>({}));
  const chat=db.prepare("SELECT * FROM chats WHERE id=?").get(id) as Record<string,unknown>|undefined;
  if(!chat)return new Response(`data: ${JSON.stringify({type:"error",error:"Chat not found"})}\n\n`,{status:404,headers:{"content-type":"text/event-stream"}});
  const characterIds=JSON.parse(chat.character_ids as string) as string[];
  const character=db.prepare("SELECT * FROM characters WHERE id=?").get(characterIds[0]) as Record<string,unknown>|undefined;
  const history=db.prepare("SELECT * FROM messages WHERE chat_id=? ORDER BY created_at").all(id) as Array<Record<string,unknown>>;
  const messages=[
    {role:"system",content:String(character?.system_prompt||"You are a helpful roleplay character.")},
    ...history.map((m)=>({role:String(m.role),content:(JSON.parse(String(m.swipes||"[]")) as string[])[Number(m.active_swipe_index||0)]||""})),
    {role:"user",content:String(body.prompt||"Continue the scene.")},
  ];
  const row=db.prepare("SELECT value_json FROM app_settings WHERE key='llm'").get() as {value_json:string}|undefined;
  const settings=row?JSON.parse(row.value_json):{provider:"ollama",baseUrl:"http://localhost:11434",model:""};
  const validation=await validateLlmUrl(settings.baseUrl);
  if (!validation.ok) return new Response(`data: ${JSON.stringify({type:"error",error:validation.error})}\n\n`,{status:400,headers:{"content-type":"text/event-stream"}});
  const base=validation.url.toString().replace(/\/$/,"");
  const upstream=settings.provider==="ollama"?`${base}/api/chat`:`${base}/chat/completions`;
  const messageId=crypto.randomUUID();
  const encoder=new TextEncoder();
  const stream=new ReadableStream({
    async start(controller){
      controller.enqueue(encoder.encode(`data: ${JSON.stringify({type:"meta",messageId,speakerId:characterIds[0]||null,snapshot:{}})}\n\n`));
      try{
        const headers:Record<string,string>= {"content-type":"application/json"};
        if (settings.provider==="openai_compat" && settings.apiKey) headers.authorization=`Bearer ${settings.apiKey}`;
        const response=await fetch(upstream,{method:"POST",headers,body:JSON.stringify({model:settings.model,messages,stream:true}),signal:request.signal,redirect:"error"});
        if(!response.ok||!response.body)throw new Error(`LLM returned ${response.status}`);
        const reader=response.body.getReader();
        const decoder=new TextDecoder();
        let buffer="",full="";
        while(true){
          const {done,value}=await reader.read(); if(done)break;
          buffer+=decoder.decode(value,{stream:true});
          const lines=buffer.split("\n");buffer=lines.pop()||"";
          for(const line of lines){if(!line.trim())continue;const payload=line.startsWith("data:")?line.slice(5).trim():line;if(payload==="[DONE]")continue;try{const data=JSON.parse(payload);const text=settings.provider==="ollama"?data.message?.content:data.choices?.[0]?.delta?.content;if(text){full+=text;controller.enqueue(encoder.encode(`data: ${JSON.stringify({type:"token",text})}\n\n`));}}catch{}}
        }
        db.prepare(`INSERT INTO messages (id,chat_id,role,character_id,swipes,active_swipe_index,active_scenario_snapshot,created_at) VALUES(?,?,?,?,?,?,?,?)`).run(messageId,id,"assistant",characterIds[0]||null,JSON.stringify([full]),0,null,Date.now());
        db.prepare("UPDATE chats SET updated_at=? WHERE id=?").run(Date.now(),id);
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({type:"done",swipeIndex:0})}\n\n`));
      }catch(error){controller.enqueue(encoder.encode(`data: ${JSON.stringify({type:"error",error:error instanceof Error?error.message:"Generation failed"})}\n\n`));}
      finally{controller.close();}
    },
  });
  return new Response(stream,{headers:{"content-type":"text/event-stream","cache-control":"no-cache","connection":"keep-alive"}});
}
