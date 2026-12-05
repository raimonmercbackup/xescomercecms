# Payload CMS POC

A standalone local Payload CMS project. It does not change or connect to the existing Vite website.

## Requirements

- Node.js `22.23.5+` or `24.22.3+` (see [Payload's supported versions](https://payloadcms.com/docs/getting-started/installation))
- npm

## Run locally (PowerShell)

From the repository root:

```powershell
cd .\payload-poc
Copy-Item .env.example .env
```

Open `.env`, replace `PAYLOAD_SECRET` with a long random value, then run:

```powershell
npm install
npm run dev
```

If your installed Node version does not meet Payload's minimum, start the dev server with a supported runtime via `npx`:

```powershell
npx --yes --package=node@24.22.3 node .\node_modules\next\dist\bin\next dev
```

Open [http://localhost:3000/admin](http://localhost:3000/admin). On first visit, Payload asks you to create the first admin user and password. That account is stored in the local SQLite database; no password is committed to this repository.

## Try the POC

1. Sign in to the admin panel.
2. Create a **Post**. Try both `Draft` and `Published` statuses.
3. Open **Media** to upload an image and enter its alt text.
4. Visit [http://localhost:3000/api/posts](http://localhost:3000/api/posts). Unauthenticated API requests only return published posts.

The database file is `payload.db`; uploaded files are stored locally under `media/`. Both are ignored by Git.

## Useful commands

```powershell
npm run generate:types
npm run generate:importmap
npm run build
```

This is a local proof of concept, not a production deployment configuration. The SQLite adapter currently brings moderate npm audit findings through its Drizzle tooling dependency; review that dependency chain before deploying.
