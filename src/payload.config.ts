import { sqliteAdapter } from "@payloadcms/db-sqlite";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import path from "path";
import { buildConfig } from "payload";
import sharp from "sharp";

import { Users } from "./collections/Users";
import { Media } from "./collections/Media";
import { Artworks } from "./collections/Artworks";
import { Categories } from "./collections/Categories";
import { News } from "./collections/News";
import { Videos } from "./collections/Videos";
import { SiteSettings } from "./globals/SiteSettings";

const secret = process.env.PAYLOAD_SECRET;
const databaseURL = process.env.DATABASE_URL;

if (!secret) {
  throw new Error("PAYLOAD_SECRET is required. Set it in the root .env file.");
}

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(process.cwd(), "src", "app", "(payload)"),
    },
  },
  collections: [Users, Media, Categories, Artworks, News, Videos],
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
  db: sqliteAdapter({
    client: {
      url: databaseURL || "file:./payload.db",
    },
  }),
  sharp,
  plugins: [],
});
