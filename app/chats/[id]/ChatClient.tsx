"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";

type Message = { id: string; role: string; swipes: string; active_swipe_index: number };

function activeSwipe(message: Message) {
  try {
    const swipes = JSON.parse(message.swipes) as string[];
    return swipes[message.active_swipe_index || 0] || "";
  } catch {
    return "";
  }
}

export default function ChatClient({ id }: { id: string }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [streamingText, setStreamingText] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    const response = await fetch(`/api/chats/${id}`);
    if (!response.ok) throw new Error("Conversation unavailable");
    const data = await response.json();
    setMessages(data.messages || []);
  }, [id]);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/chats/${id}`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Conversation unavailable");
        const data = await response.json();
        setMessages(data.messages || []);
      })
      .catch((reason) => {
        if (reason instanceof DOMException && reason.name === "AbortError") return;
        setError(reason instanceof Error ? reason.message : "Conversation unavailable");
      });
    return () => controller.abort();
  }, [id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [messages, streamingText]);

  async function send() {
    const prompt = input.trim();
    if (!prompt || streaming) return;
    setError("");
    setStreaming(true);
    setStreamingText("");
    setInput("");

    const optimisticUser: Message = {
      id: `local-${Date.now()}`,
      role: "user",
      swipes: JSON.stringify([prompt]),
      active_swipe_index: 0,
    };
    setMessages((current) => [...current, optimisticUser]);

    try {
      const response = await fetch(`/api/chats/${id}/generate`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      if (!response.ok || !response.body) throw new Error("The model could not be reached");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let assistantText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const chunks = buffer.split("\n\n");
        buffer = chunks.pop() || "";
        for (const chunk of chunks) {
          if (!chunk.startsWith("data: ")) continue;
          try {
            const event = JSON.parse(chunk.slice(6));
            if (event.type === "token" && typeof event.text === "string") {
              assistantText += event.text;
              setStreamingText(assistantText);
            }
            if (event.type === "error") throw new Error(event.error || "Generation failed");
          } catch (reason) {
            if (reason instanceof Error) throw reason;
          }
        }
      }
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "The response could not be completed");
    } finally {
      setStreamingText("");
      setStreaming(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-[calc(100vh-68px)] max-w-4xl flex-col px-4 py-5 sm:px-6">
      <header className="flex items-center justify-between border-b border-white/10 pb-4">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-pink-300/70">Private conversation</p>
          <h1 className="mt-1 font-serif text-2xl">Conversation</h1>
        </div>
        <span className="rounded-full border border-emerald-300/20 bg-emerald-300/5 px-3 py-1 text-xs text-emerald-200">Local</span>
      </header>

      <div className="flex-1 space-y-5 overflow-y-auto py-7">
        {messages.map((message) => {
          const human = activeSwipe(message);
          const user = message.role === "user";
          return (
            <div key={message.id} className={`flex ${user ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[84%] rounded-2xl px-4 py-3 text-[15px] leading-7 ${user ? "rounded-br-md bg-pink-500/90 text-white" : "rounded-bl-md border border-white/10 bg-white/[0.045] text-zinc-100"}`}>
                {!user && <div className="mb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-pink-300/70">Character</div>}
                <div className="whitespace-pre-wrap">{human}</div>
              </div>
            </div>
          );
        })}

        {streamingText && (
          <div className="flex justify-start">
            <div className="max-w-[84%] rounded-2xl rounded-bl-md border border-white/10 bg-white/[0.045] px-4 py-3 text-[15px] leading-7 text-zinc-100">
              <div className="mb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-pink-300/70">Character</div>
              <div className="whitespace-pre-wrap">{streamingText}<span className="ml-1 inline-block h-4 w-px animate-pulse bg-pink-300" /></div>
            </div>
          </div>
        )}

        {streaming && !streamingText && (
          <div className="text-sm text-zinc-500">Thinking with the local model…</div>
        )}
        {error && <div className="rounded-xl border border-red-400/20 bg-red-400/5 px-4 py-3 text-sm text-red-200">{error}</div>}
        <div ref={bottomRef} />
      </div>

      <form
        className="sticky bottom-0 flex gap-3 border-t border-white/10 bg-[#0c0c11]/95 py-4 backdrop-blur"
        onSubmit={(event) => { event.preventDefault(); void send(); }}
      >
        <textarea
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              void send();
            }
          }}
          className="max-h-32 min-h-12 flex-1 resize-none rounded-xl border border-white/10 bg-white/[0.045] px-4 py-3 text-sm outline-none transition focus:border-pink-300/40"
          rows={1}
          placeholder="Write a message…"
        />
        <button type="submit" disabled={streaming || !input.trim()} className="grid h-12 w-12 place-items-center rounded-xl bg-pink-500 text-white transition hover:bg-pink-400 disabled:cursor-not-allowed disabled:opacity-40" aria-label="Send message">
          <Send size={18} />
        </button>
      </form>
    </main>
  );
}
