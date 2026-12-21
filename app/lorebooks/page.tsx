import { BookMarked, Database, Network } from "lucide-react";

export default function Lorebooks() {
  return (
    <section className="content-page">
      <header className="content-page-header">
        <div>
          <span className="section-kicker">Knowledge layers</span>
          <h1>Lorebooks</h1>
        </div>
        <p>Organize contextual memory and world knowledge for precise retrieval.</p>
      </header>
      <div className="resource-grid">
        {[
          [Database, "Structured storage", "Lore entries stay local and are available through the API."],
          [Network, "Context routing", "Entries can respond to character, persona, and scene context."],
          [BookMarked, "World archives", "Keep canon, relationships, places, and unresolved mysteries organized."],
        ].map(([Icon, title, text]) => (
          <article className="resource-card" key={String(title)}>
            <div className="resource-icon">{typeof Icon === "function" ? <Icon size={20} /> : null}</div>
            <h2>{String(title)}</h2>
            <p>{String(text)}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
