"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowRight, Import, MessageCircle, Plus, Search, SlidersHorizontal, X } from "lucide-react";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";

type Character = {
  id: string;
  name: string;
  description: string;
  personality: string;
  tags: string;
  avatar_path: string;
};

function tagsFrom(value: string) {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((tag): tag is string => typeof tag === "string") : [];
  } catch {
    return [];
  }
}

export default function Home() {
  const router = useRouter();
  const importRef = useRef<HTMLInputElement>(null);
  const [characters, setCharacters] = useState<Character[]>([]);
  const [query, setQuery] = useState("");
  const [activeTag, setActiveTag] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [startingId, setStartingId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function refreshCharacters() {
    const response = await fetch("/api/characters");
    if (!response.ok) throw new Error("Could not load characters");
    setCharacters(await response.json());
  }

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/characters", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Could not load characters");
        return response.json() as Promise<Character[]>;
      })
      .then((data) => setCharacters(data))
      .catch((reason) => {
        if (reason instanceof DOMException && reason.name === "AbortError") return;
        setError(reason instanceof Error ? reason.message : "Could not load characters");
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);

  const allTags = useMemo(() => {
    const tags = characters.flatMap((character) => tagsFrom(character.tags));
    return [...new Set(tags)].slice(0, 12);
  }, [characters]);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return characters.filter((character) => {
      const tags = tagsFrom(character.tags);
      const matchesText = !needle || [character.name, character.description, character.personality, ...tags].join(" ").toLowerCase().includes(needle);
      const matchesTag = !activeTag || tags.some((tag) => tag.toLowerCase() === activeTag.toLowerCase());
      return matchesText && matchesTag;
    });
  }, [characters, query, activeTag]);

  async function startChat(characterId: string) {
    setStartingId(characterId);
    setError("");
    try {
      const response = await fetch("/api/chats", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ title: "New conversation", character_ids: [characterId] }),
      });
      const result = await response.json();
      if (!response.ok || !result.id) throw new Error("Could not create chat");
      router.push(`/chats/${result.id}`);
    } catch {
      setError("Could not start the conversation.");
      setStartingId("");
    }
  }

  async function createCharacter(event: FormEvent) {
    event.preventDefault();
    if (!newName.trim()) return;
    const response = await fetch("/api/characters", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: newName.trim(), description: newDescription.trim(), personality: "", tags: [] }),
    });
    if (!response.ok) {
      setError("Could not create character.");
      return;
    }
    setNewName("");
    setNewDescription("");
    setCreateOpen(false);
    await refreshCharacters();
  }

  async function importCard(file: File) {
    setError("");
    try {
      const form = new FormData();
      form.set("file", file);
      const response = await fetch("/api/characters/import", { method: "POST", body: form });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not import character card");
      await refreshCharacters();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not import character card");
    }
  }

  return (
    <div className="discover-page">
      <section className="discover-hero">
        <div className="discover-hero-copy">
          <span className="eyebrow"><i /> Private local roleplay</span>
          <h1>Characters for every <em>story.</em></h1>
          <p>Discover, create, and talk to characters powered by a model running on your own machine.</p>
        </div>
        <div className="discover-hero-actions">
          <button type="button" className="hero-primary" onClick={() => setCreateOpen(true)}><Plus size={17} /> Create character</button>
          <button type="button" onClick={() => importRef.current?.click()}><Import size={17} /> Import card</button>
          <input ref={importRef} hidden type="file" accept=".json,.png,.charx,image/png,application/json" onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void importCard(file);
            event.currentTarget.value = "";
          }} />
        </div>
      </section>

      <section className="library-section">
        <div className="library-heading">
          <div>
            <span className="section-kicker">Local library</span>
            <h2>{activeTag ? `${activeTag} characters` : "Explore characters"}</h2>
          </div>
          <div className="library-controls">
            <label className="search-field"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search characters…" /></label>
            <button className={`filter-button${filtersOpen ? " active" : ""}`} type="button" aria-label="Toggle filters" aria-expanded={filtersOpen} onClick={() => setFiltersOpen((open) => !open)}><SlidersHorizontal size={18} /></button>
          </div>
        </div>

        {filtersOpen && (
          <div className="tag-filters">
            <button type="button" className={!activeTag ? "active" : ""} onClick={() => setActiveTag("")}>All</button>
            {allTags.map((tag) => <button type="button" key={tag} className={activeTag === tag ? "active" : ""} onClick={() => setActiveTag(tag)}>{tag}</button>)}
          </div>
        )}

        {error && <div className="inline-alert" role="alert">{error}</div>}

        {loading ? (
          <div className="character-grid">{[0, 1, 2].map((item) => <div className="character-card skeleton-card" key={item}><div /><div /></div>)}</div>
        ) : visible.length ? (
          <div className="character-grid">
            {visible.map((character, index) => {
              const tags = tagsFrom(character.tags).slice(0, 3);
              return (
                <article className="character-card" key={character.id}>
                  <button type="button" className={`portrait portrait-${["", "one", "two", "three"][index % 4]}`} onClick={() => startChat(character.id)} aria-label={`Open ${character.name}`}>
                    {character.avatar_path ? <Image src={character.avatar_path} alt="" fill sizes="(max-width: 700px) 100vw, (max-width: 900px) 50vw, 33vw" /> : <div className="portrait-monogram">{character.name.slice(0, 1).toUpperCase()}</div>}
                    <div className="portrait-glow" />
                    <span className="portrait-status">Chat</span>
                  </button>
                  <div className="character-info">
                    <h3>{character.name}</h3>
                    {tags.length > 0 && <div className="tag-row">{tags.map((tag) => <span key={tag}>{tag}</span>)}</div>}
                    <p>{character.description || character.personality || "A new character with a story waiting to unfold."}</p>
                    <button className="chat-button" type="button" onClick={() => startChat(character.id)} disabled={startingId === character.id}>
                      <MessageCircle size={17} />
                      {startingId === character.id ? "Opening…" : "Start conversation"}
                      <ArrowRight className="button-arrow" size={17} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="empty-state">
            <Search size={28} /><h3>No characters found</h3><p>Try another name, trait, or tag.</p>
            {(query || activeTag) && <button type="button" onClick={() => { setQuery(""); setActiveTag(""); }}>Clear filters</button>}
          </div>
        )}
      </section>

      {createOpen && (
        <div className="asteria-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setCreateOpen(false); }}>
          <form className="asteria-modal" onSubmit={createCharacter}>
            <div className="asteria-modal-title"><div><span className="section-kicker">New character</span><h2>Create locally</h2></div><button type="button" onClick={() => setCreateOpen(false)} aria-label="Close"><X size={18} /></button></div>
            <label>Name<input autoFocus value={newName} onChange={(event) => setNewName(event.target.value)} required /></label>
            <label>Description<textarea value={newDescription} onChange={(event) => setNewDescription(event.target.value)} rows={5} /></label>
            <div className="asteria-modal-actions"><button type="button" onClick={() => setCreateOpen(false)}>Cancel</button><button className="primary" type="submit">Create character</button></div>
          </form>
        </div>
      )}
    </div>
  );
}
