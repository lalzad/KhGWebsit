# System patterns

Document **architecture** and **recurring patterns** so Copilot stays aligned.

- **High-level layout**: React/Vite frontend, Express backend, PostgreSQL schema, shared admin API helpers, `LanguageProvider` for global language state.
- **Data flow**: Admin modules call `/api/admin/modules/:module`; public pages call published-only `/api/*` endpoints; language inputs are normalized to `fa` or `en` at both frontend and backend boundaries.
- **Patterns to follow**: Use canonical language helpers in `frontend/src/utils/language.ts` and `backend/src/language.ts`; additive migrations only; preserve existing fields; `fa` uses RTL and `en` uses LTR.
- **Patterns to avoid**: Dari language labels/translations, mock API responses, destructive seeds, unvalidated language columns, hardcoded single-language admin UI.

_Link to key files or packages when it saves repetition._
