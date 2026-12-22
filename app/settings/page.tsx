"use client";

import { useEffect, useState } from "react";

export default function SettingsPage() {
  const [status, setStatus] = useState("Desktop updates");

  useEffect(() => {
    const desktop = window.asteriaDesktop;
    if (!desktop?.updater) {
      return;
    }
    desktop.updater.on("updater:progress", (payload) => {
      if (payload.state === "checking") setStatus("Checking for updates…");
    });
    desktop.updater.on("updater:not-available", () => setStatus("Asteria is up to date."));
    desktop.updater.on("updater:available", (payload) => setStatus(`Asteria ${payload.version || ""} is available.`));
    desktop.updater.on("updater:error", (payload) => setStatus(payload.message || "Update check failed."));
  }, []);

  function checkUpdates() {
    if (!window.asteriaDesktop?.updater) {
      setStatus("Updates are available in packaged desktop builds.");
      return;
    }
    setStatus("Checking for updates…");
    void window.asteriaDesktop.updater.check();
  }

  return (
    <section className="content-page">
      <header className="content-page-header">
        <div>
          <span className="section-kicker">Application</span>
          <h1>Settings</h1>
        </div>
      </header>
      <article className="resource-card" style={{ marginTop: 28 }}>
        <h2>Updates</h2>
        <p>{status}</p>
        <button className="chat-button" type="button" style={{ width: 180, marginTop: 16 }} onClick={checkUpdates}>
          Check for updates
        </button>
      </article>
    </section>
  );
}
