# Xesco Mercé Website and CMS

The website now runs as a Next.js application with Payload CMS at the repository root.

## Local setup

1. Use Node.js `^22.23.5 || ^24.22.3 || >=26.13.1`.
2. Install dependencies with `npm install`.
3. Add `PAYLOAD_SECRET` and `DATABASE_URL` from `.env.example` to the existing root `.env` file. Do not replace existing local environment values.
4. Start the website and CMS with `npm run dev`.

The public website is available at `http://localhost:3000`; the CMS admin is at `http://localhost:3000/admin`. Create the first admin user when Payload prompts you. News and categorized artwork are managed in Payload and support Catalan, Spanish, English, and French; the other website sections continue to use their original static content.

Stop the dev server before running `npm run seed:news` or `npm run seed:gallery`, then restart it. `seed:news` imports the current news and images; `seed:gallery` imports the current categories, artworks, and images. Both commands only create missing entries, so rerunning them leaves existing CMS entries and edits unchanged. New news and artworks are drafts until published in the admin. Do not run `npm run seed:legacy` for this staged setup: it imports all legacy content into Payload at once.

The project now requires a Node.js host; the previous static GitHub Pages deployment script is no longer applicable. With the current SQLite and local-media setup, production hosting must provide persistent writable storage for the database and uploaded files; an ephemeral filesystem can lose CMS content. The standalone initial Payload experiment remains in [payload-poc](./payload-poc/).
