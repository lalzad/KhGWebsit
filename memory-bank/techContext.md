# Tech context

**Stack**

- Language / runtime: TypeScript, Node.js
- Framework: React/Vite frontend, Express backend
- Package manager: npm
- Major dependencies: React Router, Tailwind CSS, Tiptap, Lucide, PostgreSQL, multer, helmet, express-rate-limit

**Environment**

- Node / Python / etc. versions: Node.js
- Required env vars (names only; no secrets): `DATABASE_URL`, `JWT_SECRET`, `INITIAL_ADMIN_EMAIL`, `INITIAL_ADMIN_PASSWORD`, `CLIENT_ORIGIN`, `UPLOAD_DIR`

**Build & test**

- Commands: `npm run build` and `npm run lint` in `frontend`; `npm run build` in `backend`; live API smoke tests through temporary Node scripts.

**Constraints**

- Hosting, browser support, API limits: browser SPA with API backend; only Persian/English language codes; no destructive migrations.

