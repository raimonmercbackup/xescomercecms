# Xesco Mercé Website and CMS

The website now runs as a Next.js application with Payload CMS at the repository root.

## Local setup

1. Use Node.js `^22.23.5 || ^24.22.3 || >=26.13.1`.
2. Install dependencies with `npm install`.
3. Add `PAYLOAD_SECRET` and `DATABASE_URL` from `.env.example` to the existing root `.env` file. Do not replace existing local environment values.
4. Start the website and CMS with `npm run dev`.

The public website is available at `http://localhost:3000`; the CMS admin is at `http://localhost:3000/admin`. Create the first admin user when Payload prompts you. News, categorized artwork, and Musica entries are managed in Payload and support Catalan, Spanish, English, and French; the other website sections continue to use their original static content. Musica entries use a cover image and a YouTube URL, and open in a popup with the embedded video and description. The `/alicia` page displays the Musica thumbnails in a grid, with links to each entry’s detail page. News, artworks, and Musica entries are displayed by their `Order` value (ascending, so lower numbers appear first); news dates do not determine display order. Use unique `Order` values in Payload to choose the sequence.

Stop the dev server before running `npm run seed:news` or `npm run seed:gallery`, then restart it. These commands target the local SQLite database. `seed:news` imports the current news and images; `seed:gallery` imports the current categories, artworks, and images. Both commands only create missing entries, so rerunning them leaves existing CMS entries and edits unchanged. New news and artworks are drafts until published in the admin. Do not run `npm run seed:legacy` for this staged setup: it imports all legacy content into Payload at once.

The previous static GitHub Pages deployment script is no longer applicable. The normal local setup continues to use SQLite and the local `media/` directory. A Node.js production host must provide persistent writable storage for both.

## Cloudflare Workers deployment

The Cloudflare deployment uses a separate Payload configuration: Workers runs the Next.js app, D1 stores CMS records, and R2 stores uploaded media. The normal `npm run dev` workflow and local SQLite database remain unchanged.

1. Install dependencies with `npm install`.
2. Authenticate Wrangler with `npx wrangler login`.
3. Create a D1 database with `npx wrangler d1 create xescomercecms`, then replace `REPLACE_WITH_D1_DATABASE_ID` in `wrangler.jsonc` with the returned ID.
4. Create the R2 bucket with `npx wrangler r2 bucket create xescomercecms-media`.
5. Copy `.dev.vars.example` to `.dev.vars` and set a private `PAYLOAD_SECRET`. Do not commit `.dev.vars`.
6. Generate and commit the Payload schema migration with `npm run cf:migrate:create`.
7. Test the Worker locally with `npm run cf:preview`.
8. Add the production secret with `npx wrangler secret put PAYLOAD_SECRET`, then deploy with `npm run cf:deploy`.

`cf:deploy` applies Payload migrations to the remote D1 database before deploying the Worker. Cloudflare configuration and local preview use the `DB` and `R2` bindings in `wrangler.jsonc`. The Worker aliases native `sharp` to `sharp-stub.js`, and Cloudflare media disables crop, focal-point editing, and image-size generation because image processing is not available in the Worker runtime. Use a Workers-compatible image-processing service if resizing is needed.

To populate the local Worker preview with the repository's news, artwork, music, and media assets, run `npm run cf:seed:news:local`, `npm run cf:seed:gallery:local`, and `npm run cf:seed:music:local`. These commands write only to local D1/R2 state; they do not copy production records or objects.

For Cloudflare Workers Builds, set the repository root as the root directory, use `npm run cf:build` as the build command, and `npm run cf:deploy:workers-builds` as the deploy command. The deploy command applies Payload migrations to remote D1 before publishing. `npm run build` only creates the regular Next.js output; the deploy command requires the `.open-next/` output created by `cf:build`. Payload migrations are TypeScript migrations; do not use `wrangler d1 migrations apply` for this database.

To import the current static-site news, gallery, and sample music entry into Cloudflare, run `npm run cf:seed:news:remote`, `npm run cf:seed:gallery:remote`, and `npm run cf:seed:music:remote` from the repository root. These commands use the source data in `src/data` and assets in `src/assets`, write records to remote D1, and upload media to R2. They only create missing news, artwork, categories, music, and media entries, leaving matching existing entries unchanged. They do not copy records from local `payload.db`, create an admin user, or import videos/site settings. Use the local `seed:news` and `seed:gallery` commands only for the local SQLite database.

This setup does **not** copy existing records from `payload.db` or files from `media/` into D1/R2. Keep the current site and database unchanged until that content has been migrated and verified on the Cloudflare preview deployment. Do not change the live domain's DNS as part of these setup steps.
