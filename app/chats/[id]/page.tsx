import { Suspense } from "react";
import ChatClient from "./ChatClient";

async function ChatParams({params}:{params:Promise<{id:string}>}) {
  const {id}=await params;
  return <ChatClient id={id}/>;
}

export default function ChatPage({params}:{params:Promise<{id:string}>}) {
  return <Suspense fallback={<main className="p-8">Loading conversation…</main>}><ChatParams params={params}/></Suspense>;
}
