export default function Docs() {
  return (
    <section className="content-page">
      <header className="content-page-header">
        <div>
          <span className="section-kicker">Reference</span>
          <h1>Documentation</h1>
        </div>
        <p>Scenario card format and rule resolution in Asteria.</p>
      </header>
      <article className="docs-prose">
        <h2>Scenario card format</h2>
        <p>Scenario cards define a five-sense world, a default non-human fallback, and ordered tag rules. A card is identified by <code>scenario_card_v1</code>.</p>
        <h2>Rule precedence</h2>
        <p>Rules resolve in a deterministic baseline, additive, then override order. Snapshots record matching conflicts so scene behavior remains reproducible.</p>
      </article>
    </section>
  );
}
