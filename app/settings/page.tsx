"use client";

import { useEffect, useState } from "react";

export default function SettingsPage() {
  const [status, setStatus] = useState("Desktop updates");
  const [llmStatus, setLlmStatus] = useState("");
  const [llm, setLlm] = useState({ provider: "ollama", baseUrl: "http://localhost:11434", model: "", apiKey: "" });

  useEffect(() => {
    void fetch("/api/settings/llm")
      .then((response) => response.ok ? response.json() : null)
      .then((settings) => {
        if (settings) setLlm((current) => ({ ...current, ...settings }));
      })
      .catch(() => setLlmStatus("Could not load LLM settings."));
  }, []);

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

  async function saveLlm() {
    setLlmStatus("Saving…");
    const response = await fetch("/api/settings/llm", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(llm),
    });
    if (!response.ok) {
      setLlmStatus((await response.json()).error || "Could not save LLM settings.");
      return;
    }
    setLlmStatus("Saved.");
  }

  async function testLlm() {
    setLlmStatus("Testing…");
    const response = await fetch("/api/llm/test", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(llm),
    });
    const result = await response.json();
    setLlmStatus(response.ok ? "Connection works." : (result.error || "Connection failed."));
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
        <h2>LLM connection</h2>
        <p>Configure Ollama, KoboldCpp/Ooba, or another OpenAI-compatible endpoint.</p>
        <div style={{ display: "grid", gap: 12, maxWidth: 520, marginTop: 16 }}>
          <label>
            Provider
            <select value={llm.provider} onChange={(event) => setLlm({ ...llm, provider: event.target.value })}>
              <option value="ollama">Ollama</option>
              <option value="kobold">KoboldCpp / Kobold (OpenAI-compatible)</option>
              <option value="ooba">Oobabooga / Text Generation WebUI (OpenAI-compatible)</option>
              <option value="openai_compat">Other OpenAI-compatible API</option>
            </select>
          </label>
          <label>
            Base URL
            <input value={llm.baseUrl} onChange={(event) => setLlm({ ...llm, baseUrl: event.target.value })} placeholder="http://localhost:5001/v1" />
          </label>
          <label>
            Model
            <input value={llm.model} onChange={(event) => setLlm({ ...llm, model: event.target.value })} placeholder="Model ID (required for some servers)" />
          </label>
          {llm.provider !== "ollama" && (
            <label>
              API key (optional)
              <input type="password" value={llm.apiKey} onChange={(event) => setLlm({ ...llm, apiKey: event.target.value })} />
            </label>
          )}
          <div style={{ display: "flex", gap: 10 }}>
            <button className="chat-button" type="button" onClick={() => void saveLlm()}>Save connection</button>
            <button className="chat-button" type="button" onClick={() => void testLlm()}>Test connection</button>
          </div>
          {llmStatus && <p role="status">{llmStatus}</p>}
        </div>
      </article>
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
