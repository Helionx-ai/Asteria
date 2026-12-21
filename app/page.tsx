"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { ArrowRight, MessageCircle, Search, SlidersHorizontal, Sparkles } from "lucide-react";

type Character = {
  id: string;
  name: string;
  description: string;
  personality: string;
  tags: string;
  avatar_path: string;
};

function parseTags(tags: string) {
  try {
    const parsed = JSON.parse(tags);
    return Array.isArray(parsed) ? parsed.filter((tag): tag is string => typeof tag === "string").slice(0, 3) : [];
  } catch {
    return [];
  }
}

export default function Home() {
  const router = useRouter();
  const [characters, setCharacters] = useState<Character[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [startingId, setStartingId] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/characters", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Could not load characters");
        return response.json();
      })
      .then((data: Character[]) => setCharacters(data))
      .catch((reason) => {
        if (reason instanceof DOMException && reason.name === "AbortError") return;
        setError("Character library unavailable");
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return characters;
    return characters.filter((character) =>
      [character.name, character.description, character.personality, character.tags]
        .join(" ")
        .toLowerCase()
        .includes(needle),
    );
  }, [characters, query]);

  async function startChat(characterId: string) {
    setStartingId(characterId);
    setError("");
    try {
      const response = await fetch("/api/chats", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ title: "New conversation", character_ids: [characterId] }),
      });
      const data = await response.json();
      if (!response.ok || !data.id) throw new Error("Could not create chat");
      router.push(`/chats/${data.id}`);
    } catch {
      setError("Could not start a conversation");
      setStartingId("");
    }
  }

  return (
    <div className="discover-page">
      <section className="discover-hero">
        <div className="hero-copy">
          <div className="eyebrow"><Sparkles size={14} /> Asteria collection / 001</div>
          <h1>Find someone<br />worth talking to.</h1>
          <p>Characters, worlds, and private conversations kept close to home. Browse the local collection or bring in your own.</p>
        </div>
        <div className="hero-index" aria-hidden="true">
          <span>LOCAL</span>
          <strong>{characters.length.toString().padStart(2, "0")}</strong>
          <small>characters indexed</small>
        </div>
      </section>

      <section className="library-section">
        <div className="library-heading">
          <div>
            <span className="section-kicker">Character library</span>
            <h2>{query ? "Search results" : "Discover characters"}</h2>
          </div>
          <div className="library-controls">
            <label className="search-field">
              <Search size={17} />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name, tag, personality…" />
            </label>
            <button className="filter-button" type="button" aria-label="Filters"><SlidersHorizontal size={18} /></button>
          </div>
        </div>

        {error && <div className="inline-alert" role="alert">{error}</div>}

        {loading ? (
          <div className="character-grid" aria-label="Loading characters">
            {[0, 1, 2].map((item) => <div className="character-card skeleton-card" key={item}><div /><div /></div>)}
          </div>
        ) : visible.length ? (
          <div className="character-grid">
            {visible.map((character, index) => {
              const tags = parseTags(character.tags);
              return (
                <article className="character-card" key={character.id}>
                  <div className={`portrait portrait-${index % 4}`}>
                    {character.avatar_path ? (
                      <Image src={character.avatar_path} alt="" fill sizes="(max-width: 700px) 100vw, (max-width: 900px) 50vw, 33vw" />
                    ) : (
                      <div className="portrait-monogram">{character.name.slice(0, 1).toUpperCase()}</div>
                    )}
                    <div className="portrait-glow" />
                    <span className="portrait-status">Available</span>
                  </div>
                  <div className="character-info">
                    <h3>{character.name}</h3>
                    {tags.length > 0 && (
                      <div className="tag-row">
                        {tags.map((tag) => <span key={tag}>{tag}</span>)}
                      </div>
                    )}
                    <p>{character.description || character.personality || "A new character with a story waiting to unfold."}</p>
                    <button
                      className="chat-button"
                      type="button"
                      onClick={() => startChat(character.id)}
                      disabled={startingId === character.id}
                    >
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
            <Search size={28} />
            <h3>No characters found</h3>
            <p>Try another name, trait, or tag.</p>
            {query && <button type="button" onClick={() => setQuery("")}>Clear search</button>}
          </div>
        )}
      </section>
    </div>
  );
}
