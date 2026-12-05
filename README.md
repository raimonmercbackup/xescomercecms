# Xesco Mercé Website and CMS

The website now runs as a Next.js application with Payload CMS at the repository root.

## Local setup

1. Use Node.js `^22.23.5 || ^24.22.3 || >=26.13.1`.
2. Install dependencies with `npm install`.
3. Add `PAYLOAD_SECRET` and `DATABASE_URL` from `.env.example` to the existing root `.env` file. Do not replace existing local environment values.
4. Start the website and CMS with `npm run dev`.

The public website is available at `http://localhost:3000`; the CMS admin is at `http://localhost:3000/admin`. Create the first admin user when Payload prompts you. The website continues to use its original static content and supports Catalan, Spanish, English, and French. Payload collections are ready for a gradual migration, but no legacy content is imported by default.

Do not run `npm run seed:legacy` for this staged setup: it imports all legacy content into Payload at once. The importer remains available for a future full import.

The project now requires a Node.js host; the previous static GitHub Pages deployment script is no longer applicable. With the current SQLite and local-media setup, production hosting must provide persistent writable storage for the database and uploaded files; an ephemeral filesystem can lose CMS content. The standalone initial Payload experiment remains in [payload-poc](./payload-poc/).
