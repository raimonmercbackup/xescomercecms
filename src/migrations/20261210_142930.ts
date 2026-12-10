import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-d1-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`musica\` ADD \`thumbnail_id\` integer REFERENCES media(id);`)
  await db.run(sql`CREATE INDEX \`musica_thumbnail_idx\` ON \`musica\` (\`thumbnail_id\`);`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`PRAGMA foreign_keys=OFF;`)
  await db.run(sql`CREATE TABLE \`__new_musica\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`slug\` text NOT NULL,
  	\`url\` text NOT NULL,
  	\`order\` numeric DEFAULT 0 NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
  );
  `)
  await db.run(sql`INSERT INTO \`__new_musica\`("id", "slug", "url", "order", "updated_at", "created_at") SELECT "id", "slug", "url", "order", "updated_at", "created_at" FROM \`musica\`;`)
  await db.run(sql`DROP TABLE \`musica\`;`)
  await db.run(sql`ALTER TABLE \`__new_musica\` RENAME TO \`musica\`;`)
  await db.run(sql`PRAGMA foreign_keys=ON;`)
  await db.run(sql`CREATE UNIQUE INDEX \`musica_slug_idx\` ON \`musica\` (\`slug\`);`)
  await db.run(sql`CREATE INDEX \`musica_updated_at_idx\` ON \`musica\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`musica_created_at_idx\` ON \`musica\` (\`created_at\`);`)
}
