import 'dotenv/config'
import { build } from 'esbuild'
import { existsSync } from 'node:fs'
import { rm } from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

if (!process.env.PAYLOAD_SECRET) {
  throw new Error('PAYLOAD_SECRET is required. Set it in the root .env file before seeding.')
}

const bundlePath = path.resolve(process.cwd(), '.payload-seed.mjs')

try {
  await build({
    absWorkingDir: process.cwd(),
    bundle: true,
    entryPoints: ['scripts/seedLegacy.ts'],
    format: 'esm',
    outfile: bundlePath,
    packages: 'external',
    platform: 'node',
    plugins: [
      {
        name: 'legacy-media-paths',
        setup(buildContext) {
          buildContext.onResolve(
            { filter: /\.(?:png|jpe?g|gif|webp|svg|pdf|tiff?)$/i },
            (args) => ({
              namespace: 'legacy-media',
              path: path.resolve(args.resolveDir, args.path),
            }),
          )
          buildContext.onLoad({ filter: /.*/, namespace: 'legacy-media' }, (args) => {
            const relativePath = path.relative(process.cwd(), args.path).replace(/\\/g, '/')
            return {
              contents: `export default ${JSON.stringify(`/${relativePath}`)}`,
              loader: 'js',
            }
          })
        },
      },
    ],
    target: 'node22',
  })

  const { seedGalleryOnly, seedLegacy, seedMusicOnly, seedNewsOnly } = await import(
    `${pathToFileURL(bundlePath).href}?t=${Date.now()}`
  )
  const seed = process.argv.includes('--gallery-only')
    ? seedGalleryOnly
    : process.argv.includes('--news-only')
      ? seedNewsOnly
      : process.argv.includes('--music-only')
        ? seedMusicOnly
        : seedLegacy
  await seed()
} finally {
  if (existsSync(bundlePath)) {
    await rm(bundlePath)
  }
}

process.exit(0)
