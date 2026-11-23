# TokenWise

TokenWise is a React + Vite prompt optimization application deployed as a Cloudflare Worker with Workers Assets. The API runs in the Workers runtime and the existing SPA is served as static assets.

## Local development

```bash
npm ci
cp .dev.vars.example .dev.vars
npm run dev
```

Set `GEMINI_API_KEY` in `.dev.vars` to enable Gemini-backed optimization and generation. Without it, the deterministic rule engine remains available in demo mode.

## Verification

```bash
npm run typecheck
npm run build
npm run preview
```

`npm run preview` runs the built Worker and SPA locally through the Cloudflare Vite plugin. The API health check is available at `/api/health`.

## Cloudflare deployment

The project uses the Cloudflare Vite plugin, not Pages or a Next.js adapter. The repository is a Vite React SPA, so `vinext` and OpenNext are not applicable. `wrangler.jsonc` configures the Worker, SPA fallback, source maps, observability, and preview/production names.

Authenticate Wrangler, then configure the Gemini secret without putting it in Git:

```bash
npx wrangler login
npx wrangler secret put GEMINI_API_KEY --env production
npx wrangler secret put GEMINI_API_KEY --env preview
npm run deploy:preview
npm run deploy
```

The production Worker name is `tokenwise`; the preview Worker name is `tokenwise-preview`. Add a Cloudflare Custom Domain in the Worker dashboard for the chosen apex and `www` host. No domain is hardcoded in this repository.

## Environment variables

| Variable | Runtime | Purpose |
| --- | --- | --- |
| `GEMINI_API_KEY` | Worker secret | Optional server-side Gemini provider key |
| `APP_URL` | Worker variable | Optional public URL for integrations |
| `CLOUDFLARE_API_TOKEN` | GitHub secret | CI/CD deployment authentication |
| `CLOUDFLARE_ACCOUNT_ID` | GitHub secret | CI/CD target account |

## Data and authentication status

The current application uses the existing in-memory store (`src/lib/storage/mock-db.ts`) and has no authentication flow. Data is isolate-local and is not durable across Worker restarts. The Prisma PostgreSQL schema is retained for future persistence work but is not connected to the deployed Worker. Do not treat the current saved prompts, history, analytics, or settings as production-persistent user data until a database and authentication layer are implemented.

## CI/CD

`.github/workflows/cloudflare.yml` runs type-checking and the production build for pull requests and pushes to `main`. Pull requests deploy the preview Worker; pushes to `main` deploy production. Configure `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` as repository secrets.
