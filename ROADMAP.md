# Asteria Roadmap

Asteria is a local-first character chat application built with Next.js, SQLite, and Electron, supporting Ollama and OpenAI-compatible endpoints across Windows (`.exe`), Debian-based Linux (`.deb`), and macOS (`.dmg`). It is designed for trusted local use rather than public or multi-user exposure.

## Completed hardening

- [x] **Admin auth on settings:** `PUT /api/settings` requires `Authorization: Bearer <ASTERIA_ADMIN_TOKEN>`.
- [x] **Secret redaction:** API keys and provider credentials are kept server-side and redacted from settings responses.
- [x] **Outbound host allowlisting:** LLM base URLs are restricted by `ASTERIA_LLM_ALLOWED_HOSTS`.
- [x] **Desktop loopback binding:** Packaged Electron servers bind to `127.0.0.1`.
- [x] **Redirect-resistant LLM calls:** Outbound LLM fetches reject redirects.
- [x] **Writable desktop storage:** Packaged Electron builds use per-user SQLite and media locations.

## Completed product and release work

- [x] Frameless Asteria desktop shell with platform window controls.
- [x] Character-first Discover workspace with recent chats, search, and quick actions.
- [x] New Character and JSON card import actions.
- [x] LLM connection status/checking control.
- [x] Asteria brand artwork reused in the application shell and public README.
- [x] Cross-platform tagged desktop release workflow for Windows, Linux, and macOS.

## Near term (pre-`v0.1.0` / loopback hardening)

- [ ] **Network & SSRF defenses:** Strengthen DNS rebinding checks and private/reserved-address validation on outbound LLM and media fetches.
- [ ] **Mutation guards:** Add CSRF protection plus request-size and rate limits on `PUT /api/settings` and other state-changing routes.
- [ ] **API security test suite:** Automate tests covering bearer auth failures, secret redaction, invalid endpoints, body-size limits, and malformed JSON.
- [ ] **Bootstrap & config docs:** Improve first-run initialization notes and document every variable in `.env.local.example` (`DATABASE_URL`, `OLLAMA_BASE_URL`, `OPENAI_COMPAT_BASE_URL`, `ASTERIA_ADMIN_TOKEN`, `ASTERIA_LLM_ALLOWED_HOSTS`, `MEDIA_ROOT`).
- [ ] **Sanitized health checks:** Expose operational health details (DB/media readiness, LLM reachability) without leaking credentials, paths, or internal topology.

## Product quality

- [ ] **End-to-end UI workflows:** Finish responsive screens for characters, chats, personas, lorebooks, scenarios, and libraries so core flows do not rely on API-only calls.
- [ ] **Card & scenario validation:** Add schema/import/export checks and safe parsing for untrusted character cards and lorebooks.
- [ ] **Scalable lists:** Add search, pagination, and virtualization for large SQLite-backed collections to keep RAM and CPU usage low.
- [ ] **Encrypted optional sync:** Keep SQLite and `MEDIA_ROOT` local-first by default; make any sync explicit, opt-in, and end-to-end encrypted.
- [ ] **Provider diagnostics:** Surface Ollama and OpenAI-compatible connection status, model availability, and recoverable errors in the UI.
- [ ] **Accessibility:** Add automated a11y checks, keyboard navigation, and reduced-motion support.

## Engineering and release

- [ ] **CI gates:** Enforce lint, `npm test`, production builds, dependency audits, and secret scanning on PRs and tags.
- [ ] **Observability:** Adopt structured logging with secret redaction and request/IPC correlation IDs.
- [ ] **Config boundaries:** Separate server-only secrets (including CI/Discord webhook tokens) from public client configuration.
- [ ] **Runtime & release docs:** Document supported Node.js 20+ versions, Electron native rebuild expectations, loopback vs. remote deployment boundaries, and signing/publishing steps for `v*` GitHub Releases.
- [ ] **SQLite lifecycle:** Add backup/restore tooling and versioned migrations prior to schema changes (aligned with `npm run verify`).
- [ ] **Security governance:** Publish a threat model, coordinated vulnerability-disclosure process for Helionx, and license terms ahead of external distribution.