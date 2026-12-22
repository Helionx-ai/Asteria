# Asteria

<p align="left"><img src="./public/asteria-horizontal.png" alt="Asteria" width="260"></p>

[Helionx](https://github.com/Helionx-ai) · Local-first character chat software

Asteria is a private, local-first character chat application built with Next.js, SQLite, and Electron. It supports Ollama and OpenAI-compatible language model endpoints so users can manage characters and conversations on their own systems.

## Platform support

| Platform | Distribution | Status |
| --- | --- | --- |
| Windows | NSIS installer (`.exe`) | Desktop release |
| Debian-based Linux | Debian package (`.deb`) | Desktop release |
| macOS | Disk image (`.dmg`) | Desktop release |

Desktop binaries are distributed through GitHub Releases. Release artifacts are unsigned unless signing credentials are configured.

## Features

- Local character discovery and conversation workflows
- SQLite-backed personas, chats, characters, lorebooks, and scenarios
- Ollama and OpenAI-compatible LLM endpoint support
- Local-first desktop packaging for Windows, Linux, and macOS
- Electron desktop shell with Next.js application services
- Desktop workspace with character library, recent chats, card import, and LLM status
- Frameless desktop window with Asteria branding

## Getting started

### Prerequisites

- Node.js 20 or later
- npm
- Ollama or an OpenAI-compatible LLM endpoint, if LLM access is required

### Local development

```bash
npm ci
cp .env.local.example .env.local
npm run dev
```

Open `http://localhost:3000`. Bind development services to loopback unless remote access is explicitly intended.

The first application start initializes the local SQLite database and creates required local media directories.

### Desktop development

```bash
npm run build
npm run desktop
```

Native dependencies are rebuilt for Electron through the configured Electron Builder postinstall flow.

## Configuration

Copy `.env.local.example` to `.env.local` and configure the options required for the local environment.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | SQLite database path |
| `OLLAMA_BASE_URL` | Ollama endpoint |
| `OPENAI_COMPAT_BASE_URL` | OpenAI-compatible endpoint |
| `ASTERIA_ADMIN_TOKEN` | Settings administration bearer token |
| `ASTERIA_LLM_ALLOWED_HOSTS` | Approved LLM hosts |
| `MEDIA_ROOT` | Local media root |

Provider credentials and application secrets must remain in `.env.local` or an approved secret-management system and must not be committed.

LLM settings can be administered through `PUT /api/settings` using `Authorization: Bearer <ASTERIA_ADMIN_TOKEN>`. API keys should be treated as server-only secrets and redacted from settings responses.

## Security

Asteria is intended for trusted local use and should not be considered a public or multi-user security boundary without further hardening.

- Keep services bound to loopback unless remote access is deliberately designed and secured.
- Do not expose SQLite, settings, or LLM administration routes to untrusted networks.
- Restrict LLM destinations and validate outbound addresses.
- Review imported character cards and lorebooks as untrusted content.
- Report suspected vulnerabilities privately to Helionx rather than publishing an active exploit.

Current hardening, known remaining work, and future security priorities are tracked in [ROADMAP.md](ROADMAP.md).

## Desktop releases

Desktop installers are produced for `v*` tags by GitHub Actions. A tag should use semantic version format, for example:

```bash
git tag v0.1.0
git push origin v0.1.0
```

The workflow builds and publishes unsigned platform artifacts to the GitHub Release. macOS and Windows signing require organization-managed certificates and repository secrets.

### Verify release provenance

Windows build provenance can be verified from a GitHub CLI-authenticated environment:

```bash
gh attestation verify "Asteria-<version>-win-x64.exe" --repo Helionx-ai/Asteria
```

Release checksums are published as `SHA256SUMS.txt`. Verify a downloaded artifact before installation:

```bash
sha256sum -c SHA256SUMS.txt
```

Build provenance attestation establishes where and how an artifact was built. It is not a code-signature and does not bypass Microsoft SmartScreen.

## Development

### Quality checks

```bash
npm run verify
npm run lint
npm test
npm run build
```

### Contributing

Contributions should be focused, reproducible, and documented. Before opening a pull request:

- Run relevant tests and quality checks.
- Avoid committing `.env.local`, credentials, generated secrets, or local databases.
- Include release or migration considerations for schema changes.
- Follow the project [community guidelines](RULES.md).

Architecture and product plans are maintained in [ROADMAP.md](ROADMAP.md).

## Community and project operations

Community guidelines are documented in [RULES.md](RULES.md). Discord webhook credentials and other integration secrets must remain outside source control and be configured in GitHub Actions or local environment files.

## License

Asteria is licensed under the GNU Affero General Public License v3.0 (AGPL-3.0) for open-source and personal use. Commercial entities wishing to use, modify, or host Asteria without AGPL-3.0 obligations may obtain a commercial license from Helionx.
