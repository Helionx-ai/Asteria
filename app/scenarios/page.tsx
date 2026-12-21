import { Layers3, MoonStar, Radio } from "lucide-react";

const resources = [
  { icon: MoonStar, title: "The Sunken Neon Black Market", text: "Cyberpunk subterranean bazaar." },
  { icon: Radio, title: "Moonlight Cathedral", text: "A hallowed ruined abbey beneath a lunar rift." },
  { icon: Layers3, title: "Clockwork Conservatory", text: "A shifting glass observatory at midnight." },
];

export default function Scenarios() {
  return (
    <section className="content-page">
      <header className="content-page-header">
        <div>
          <span className="section-kicker">World cards</span>
          <h1>Scenarios</h1>
        </div>
        <p>Five-sense environments and deterministic rule sets for richer scenes.</p>
      </header>
      <div className="resource-grid">
        {resources.map((resource) => {
          const Icon = resource.icon;
          return (
            <article className="resource-card" key={resource.title}>
              <div className="resource-icon"><Icon size={20} /></div>
              <h2>{resource.title}</h2>
              <p>{resource.text}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
