"use client";

import { useEffect,useState } from "react";

type Message={id:string;role:string;swipes:string;active_swipe_index:number};
export default function ChatClient({id}:{id:string}) {
 const [messages,setMessages]=useState<Message[]>([]); const [input,setInput]=useState(""); const [streaming,setStreaming]=useState(false);
 async function load(){const r=await fetch(`/api/chats/${id}`);const d=await r.json();setMessages(d.messages||[]);}
 useEffect(() => {
  let cancelled=false;
  fetch(`/api/chats/${id}`)
   .then(r=>r.json())
   .then(d=>{if(!cancelled)setMessages(d.messages||[]);})
   .catch(()=>{});
  return ()=>{cancelled=true;};
 },[id]);
 async function send(){
  if(!input.trim())return; setStreaming(true); const prompt=input;setInput("");
  const r=await fetch(`/api/chats/${id}/generate`,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({prompt})});
  if(!r.body){setStreaming(false);return;}
  const reader=r.body.getReader();const decoder=new TextDecoder();
  while(true){const {done,value}=await reader.read();if(done)break;const chunks=decoder.decode(value,{stream:true}).split("\n\n");for(const chunk of chunks){if(!chunk.startsWith("data: "))continue;try{const data=JSON.parse(chunk.slice(6));if(data.type==="done")await load();}catch{}}}
  setStreaming(false);
 }
 return <main className="mx-auto flex min-h-screen max-w-4xl flex-col px-5 py-8">
  <h1 className="text-xl font-semibold">Conversation</h1>
  <div className="flex-1 space-y-4 py-8">{messages.map(m=>{let swipes=[] as string[];try{swipes=JSON.parse(m.swipes)}catch{}return <div key={m.id} className={`max-w-[80%] rounded-xl px-4 py-3 ${m.role==="user"?"ml-auto bg-pink-600":"bg-[#14161f]"}`}><b className="mr-2 text-xs uppercase text-zinc-400">{m.role}</b>{swipes[m.active_swipe_index||0]||""}</div>})}{streaming&&<div className="text-sm text-zinc-400">Generating…</div>}</div>
  <div className="flex gap-3 border-t border-white/10 pt-4"><textarea value={input} onChange={e=>setInput(e.target.value)} className="flex-1 resize-none rounded-lg border border-white/10 bg-[#14161f] p-3 outline-none" rows={2}/><button disabled={streaming} onClick={send} className="rounded-lg bg-pink-500 px-5 font-semibold disabled:opacity-50">Send</button></div>
 </main>;
}
