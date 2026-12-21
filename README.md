# Asteria

_By [Helionx](https://github.com/Helionx-ai)_

A local-first Next.js character chat foundation backed by SQLite and configurable Ollama or OpenAI-compatible LLM endpoints.

## Run locally

1. Copy `.env.local.example` to `.env.local`, if present.
2. Run `npm install`.
3. Run `npm run dev`.
4. Open `http://localhost:3000`.

The first boot creates `data/local.db`, seeds one persona, one sample character, and three scenario cards, and creates media directories.

## LLM

Configure settings in the `llm` app setting or through `PUT /api/settings`. Ollama defaults to `http://localhost:11434`; OpenAI-compatible base URLs should include `/v1` when required.

## Safety and security

Asteria is intended for a trusted local environment. The current settings and LLM routes should not be treated as a public or multi-user security boundary until the hardening work below is complete.

- Bind development and preview servers to loopback (`localhost`) unless remote access is deliberately required.
- Do not expose `/api/settings`, LLM routes, or the SQLite-backed application to the public internet.
- Use a trusted local network only; do not share provider API keys or `.env.local`.
- Treat imported character cards and lorebooks as untrusted content. Review them before use and add limits before rendering or processing large or active content.
- Keep dependencies and Node.js updated, and run `npm audit` as part of release checks.
- Add authentication and authorization before any deployment that has more than one trusted local operator.
- Never return provider secrets from APIs. Store them in server-only environment or secret-management systems and expose only redacted configuration state.
- Restrict configured LLM endpoints to approved schemes and hosts. Validate DNS results and block loopback, private, link-local, multicast, and reserved destinations to prevent SSRF.
- Add request-size limits, rate limits, safe logging, and CSRF protections for settings mutations.
- Run content and provider output through appropriate safety and abuse controls; this application does not add an external safety model.

## Project ownership and Discord

- Project owner: Andre de silva santos
- Discord user ID: `1248686377483370556`

Set `DISCORD_OWNER_USER_ID=1248686377483370556` in `.env.local` when adding owner-only Discord integration features. This repository does not currently ship a Discord bot or webhook integration; the identifier is reserved for future owner allowlisting and attribution.

A Discord user ID is not authentication. Future Discord integrations should verify signed Discord interaction requests or OAuth identity server-side, use least-privilege bot permissions, keep bot tokens server-only, and allow owner-only actions only after Discord identity and guild authorization checks succeed.

### Hardening status

Initial hardening is implemented for settings authorization, API-key redaction, and LLM endpoint allowlisting. Set `ASTERIA_ADMIN_TOKEN` and send it as `Authorization: Bearer <token>` for settings administration. `ASTERIA_LLM_ALLOWED_HOSTS` controls approved LLM hosts; the default allowlist covers local Ollama/OpenAI-compatible development endpoints.

A security review also identified settings/LLM route weaknesses that require continuing remediation before non-local deployment. This README documents the risk and mitigations; it does not claim that the application is production-hardened or immune to DNS rebinding and other advanced egress attacks.

### Completed

- Settings administration requires `ASTERIA_ADMIN_TOKEN`.
- API keys are redacted from settings responses.
- LLM base URLs are restricted by `ASTERIA_LLM_ALLOWED_HOSTS`.

### Remaining near-term priorities

- Strengthen DNS rebinding and private/reserved-address protections.
- Add CSRF protections and request-size/rate limits for settings mutations.
- Add automated API tests for authorization, secret redaction, invalid endpoints, request limits, and malformed JSON.
- Improve first-run setup and `.env.local.example` documentation.
- Add operational health details without revealing credentials or internal topology.

See [ROADMAP.md](ROADMAP.md) for product and engineering plans.

## Verification

- `npm run build`
- `npm test`
- `npm run lint`
- `npm audit`
- Start Ollama and call `GET /api/llm/models`.
- Open a character and verify `/api/chats/[id]/generate` streams SSE tokens.
