# Asteria Roadmap

## Near term

- Strengthen DNS rebinding and private/reserved-address protections.
- Add CSRF protections and request-size/rate limits for settings mutations.
- Add automated API tests for authorization, secret redaction, invalid endpoints, request limits, and malformed JSON.
- Improve first-run setup and `.env.local.example` documentation.
- Add operational health details without revealing credentials or internal topology.

## Product quality

- Finish responsive character, chat, lorebook, scenario, and library workflows rather than API-only screens.
- Add import/export validation for character cards and scenario cards.
- Add searchable, paginated, and virtualized long lists for lower RAM and CPU usage.
- Preserve local-first behavior and make sync optional, explicit, and encrypted.
- Show clear provider status, model availability, and recoverable errors.
- Add accessibility checks, keyboard navigation, and reduced-motion support.

## Engineering and release

- Add CI for lint, tests, production build, dependency audit, and secret scanning.
- Use structured logging with redaction and correlation IDs.
- Split server-only secrets and public configuration.
- Document supported Node.js versions and deployment boundaries.
- Add backup/restore for SQLite data and migrations before schema changes.
- Establish threat-model and vulnerability-disclosure documentation.

## Completed hardening

- Settings administration requires `ASTERIA_ADMIN_TOKEN`.
- API keys are redacted from settings responses.
- LLM base URLs are restricted by `ASTERIA_LLM_ALLOWED_HOSTS`.
