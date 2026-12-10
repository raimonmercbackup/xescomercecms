import { getCloudflareContext } from "@opennextjs/cloudflare";
import { sqliteD1Adapter } from "@payloadcms/db-d1-sqlite";
import { r2Storage } from "@payloadcms/storage-r2";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import path from "path";
import { buildConfig } from "payload";

import { Users } from "./collections/Users";
import { CloudflareMedia } from "./collections/Media";
import { Artworks } from "./collections/Artworks";
import { Categories } from "./collections/Categories";
import { News } from "./collections/News";
import { Videos } from "./collections/Videos";
import { Musica } from "./collections/Musica";
import { SiteSettings } from "./globals/SiteSettings";

const secret = process.env.PAYLOAD_SECRET;

if (!secret) {
  throw new Error("PAYLOAD_SECRET is required. Set it in the root .env file.");
}

const cloudflare = await getCloudflareContext({ async: true });

export default buildConfig({
  auth: {
    passwordHashIterations: 100000,
  },
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(process.cwd(), "src", "app", "(payload)"),
    },
  },
  collections: [Users, CloudflareMedia, Categories, Artworks, News, Videos, Musica],
  editor: lexicalEditor(),
  globals: [SiteSettings],
  localization: {
    defaultLocale: "cat",
    fallback: true,
    locales: ["cat", "es", "en", "fr"],
  },
  secret,
  typescript: {
    outputFile: path.resolve(process.cwd(), "src", "payload-types.ts"),
  },
  db: sqliteD1Adapter({ binding: cloudflare.env.DB, push: false }),
  plugins: [
    r2Storage({
      bucket: cloudflare.env.R2,
      collections: { media: true },
    }),
  ],
});
