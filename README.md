# Asteria

_By [Helionx](https://github.com/Helionx-ai)_

A local-first Next.js character chat foundation backed by SQLite, with configurable Ollama or OpenAI-compatible LLM endpoints.

## Local development

1. Copy `.env.local.example` to `.env.local`, if present.
2. Set a strong `ASTERIA_ADMIN_TOKEN`.
3. Run `npm install`.
4. Run `npm run dev`.
5. Open `http://localhost:3000`.

The first boot creates `data/local.db`, seeds a persona, a sample character, and three scenario cards, and creates media directories.

## LLM configuration

Configure settings in the `llm` app setting or through `PUT /api/settings`. Ollama defaults to `http://localhost:11434`; OpenAI-compatible base URLs should include `/v1` when required.

Settings administration requires `Authorization: Bearer <ASTERIA_ADMIN_TOKEN>`. Keep `ASTERIA_ADMIN_TOKEN`, LLM credentials, and `.env.local` server-side and out of source control.

## Project ownership and Discord

- Project owner: Andre de silva santos
- Discord user ID: `1248686377483370556`

Set `DISCORD_OWNER_USER_ID=1248686377483370556` only for future owner allowlisting or attribution. The repository does not currently include a Discord bot or webhook integration. A Discord user ID is not authentication; future integrations must verify signed interactions or OAuth identity server-side.

## Safety and security

Asteria is intended for a trusted local environment and is not yet a public or multi-user security boundary. Bind development/preview servers to loopback unless remote access is deliberately required, and do not expose settings or SQLite-backed routes publicly.

Current hardening includes settings-route authorization, API-key redaction, and LLM host allowlisting. Remaining work includes DNS rebinding/private-address protection, CSRF and request limits, and expanded API security tests. See [ROADMAP.md](ROADMAP.md).

Do not share `.env.local`, provider credentials, or imported untrusted content. Keep dependencies and Node.js updated and run `npm audit` as part of release checks.

## Cross-platform builds

A GitHub Actions workflow builds Asteria on Windows, Linux, and macOS for tagged releases. These are **platform-specific Node.js application packages**, not native desktop installers.

- `asteria-windows-<tag>.tar.gz`
- `asteria-linux-<tag>.tar.gz`
- `asteria-macos-<tag>.tar.gz`

To publish them:

1. Push a version tag, for example `git tag v0.1.0 && git push origin v0.1.0`.
2. GitHub Actions creates the GitHub Release and attaches each platform archive.

Native `.exe`, `.dmg`, `.AppImage`, or `.deb` installers require adding and configuring a desktop wrapper such as Electron or Tauri.

## Verification

- `npm run build`
- `npm test`
- `npm run lint`
- `npm audit`
- Start Ollama and call `GET /api/llm/models`.
- Open a character and verify `/api/chats/[id]/generate` streams SSE tokens.
