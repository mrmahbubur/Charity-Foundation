# M R S Charity Foundation

**A Future Project of M R S** — Phase 1 Online Fund-Collection portal building charitable reserves for future healthcare, education, and essential necessities through zero-cost sponsor visits.

## Project Structure

```text
public/              Static assets (logo, photos, robots.txt, sitemap.xml)
src/
  components/        UI sections, modals, navigation, and owner vault console
  context/           Shared real-time sync state
  hooks/             Custom React hooks
  pages/             Dedicated routes (Transparency, Donate, Privacy, Terms, 404)
  services/          API client and sponsor link rotation logic
server/
  config.ts          Centralized environment variable and path configuration
  validation.ts      Zod request schemas and URL/image sanitization
  data/              Runtime-only state files (ignored by Git)
server.ts            Express server (Helmet, strict CORS, rate limits, auth, SSE)
site.config.ts       Single source of truth for copy, routes, and SEO metadata
.env.example         Required environment variable names (no secret values)
render.yaml          Render deployment specification
```

## Local Development

1. Copy `.env.example` to `.env` (optional locally; `.env` is ignored by Git).
2. Install dependencies:
   ```bash
   npm install --include=dev
   ```
3. Run typecheck & start development server on port `3000`:
   ```bash
   npm run lint
   npm run dev
   ```
4. If `MRS_ADMIN_KEY` is not set in `.env`, open `#mrs-vault` on first run to claim an initial owner access key (minimum 8 characters, stored hashed on the server with `scrypt`). Setting `MRS_ADMIN_KEY` in the server environment always overrides any claimed fallback key.

## Environment Variables

Configure these only in your local `.env` or hosting provider Environment settings (never commit values):

- `MRS_ADMIN_KEY` — Private owner access key for the `#mrs-vault` control console
- `APP_URL` — Public HTTPS URL of your deployed site (e.g. Render URL or custom domain)
- `CORS_ORIGIN` — Optional comma-separated list of additional allowed browser origins

## Build & Deployment (GitHub + Render)

- **Workflow**: Develop and verify changes on `dev`, then merge tested commits into `main` for deployment.
- **Security Audit**: Run `npm audit` (or `bun audit`) before pushing and confirm zero high-severity issues.
- **Build & Start**:
  ```bash
  npm install --include=dev && npm run build
  npm start
  ```
- On Render, set `MRS_ADMIN_KEY` and `APP_URL` in the service's **Environment** tab and verify HTTPS is active (`https://...`).
