import { ArrowRight, FolderHeart } from "lucide-react";
import Link from "next/link";

export default function Library() {
  return (
    <section className="content-page">
      <header className="content-page-header">
        <div>
          <span className="section-kicker">Personal collection</span>
          <h1>My Library</h1>
        </div>
        <p>Characters cached locally are ready to continue whenever you are.</p>
      </header>
      <div className="resource-grid">
        <article className="resource-card">
          <div className="resource-icon"><FolderHeart size={20} /></div>
          <h2>Local characters</h2>
          <p>Your downloaded and imported characters appear on Discover.</p>
        </article>
      </div>
      <Link className="chat-button" href="/" style={{ width: 180, marginTop: 18 }}>
        Browse characters <ArrowRight className="button-arrow" size={17} />
      </Link>
    </section>
  );
}
