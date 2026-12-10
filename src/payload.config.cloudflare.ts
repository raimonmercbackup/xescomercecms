import fs from 'fs'
import path from 'path'
import { getCloudflareContext, type CloudflareContext } from '@opennextjs/cloudflare'
import { sqliteD1Adapter } from '@payloadcms/db-d1-sqlite'
import { r2Storage } from '@payloadcms/storage-r2'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { buildConfig, type PayloadLogger } from 'payload'
import { fileURLToPath } from 'url'
import type { GetPlatformProxyOptions } from 'wrangler'

import { Users } from './collections/Users'
import { CloudflareMedia } from './collections/Media'
import { Artworks } from './collections/Artworks'
import { Categories } from './collections/Categories'
import { News } from './collections/News'
import { Videos } from './collections/Videos'
import { Musica } from './collections/Musica'
import { SiteSettings } from './globals/SiteSettings'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)
const realpath = (value: string) => {
  try {
    return fs.existsSync(value) ? fs.realpathSync(value) : undefined
  } catch {
    return undefined
  }
}

const isCLI = process.argv.some((value) => {
  const resolved = realpath(value)
  if (!resolved) return false
  return (
    resolved.endsWith(path.join('payload', 'bin.js')) ||
    resolved.endsWith(path.join('next', 'dist', 'bin', 'next'))
  )
})
const isProduction = process.env.NODE_ENV === 'production'
const isCloudflareBuild = process.env.CLOUDFLARE_BUILD === 'true'
const useRemoteBindings = process.env.CLOUDFLARE_REMOTE_BINDINGS === 'true'
const isCloudflareSeed =
  process.env.SEED_CLOUDFLARE_LOCAL === 'true' ||
  process.env.SEED_CLOUDFLARE_REMOTE === 'true'

const createLog =
  (level: string, method: typeof console.log) => (objOrMsg: object | string, msg?: string) => {
    if (typeof objOrMsg === 'string') {
      method(JSON.stringify({ level, msg: objOrMsg }))
      return
    }

    method(
      JSON.stringify({
        level,
        ...objOrMsg,
        msg: msg ?? ('msg' in objOrMsg ? objOrMsg.msg : undefined),
      }),
    )
  }

const cloudflareLogger = {
  level: process.env.PAYLOAD_LOG_LEVEL || 'info',
  trace: createLog('trace', console.debug),
  debug: createLog('debug', console.debug),
  info: createLog('info', console.log),
  warn: createLog('warn', console.warn),
  error: createLog('error', console.error),
  fatal: createLog('fatal', console.error),
  silent: () => {},
} as unknown as PayloadLogger

export const cloudflare: CloudflareContext =
  isCLI || !isProduction || isCloudflareBuild || isCloudflareSeed
    ? await getCloudflareContextFromWrangler()
    : await getCloudflareContext({ async: true })

const secret = process.env.PAYLOAD_SECRET
if (!secret) {
  throw new Error('PAYLOAD_SECRET is required for the Cloudflare deployment.')
}

export default buildConfig({
  auth: {
    passwordHashIterations: 100000,
  },
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname, 'app', '(payload)'),
    },
  },
  collections: [Users, CloudflareMedia, Artworks, Categories, News, Videos, Musica],
  editor: lexicalEditor(),
  globals: [SiteSettings],
  localization: {
    defaultLocale: 'cat',
    fallback: true,
    locales: ['cat', 'es', 'en', 'fr'],
  },
  secret,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: sqliteD1Adapter({ binding: cloudflare.env.DB, push: !isProduction }),
  logger: isProduction ? cloudflareLogger : undefined,
  plugins: [
    r2Storage({
      bucket: cloudflare.env.R2,
      collections: { media: true },
    }),
  ],
})

async function getCloudflareContextFromWrangler(): Promise<CloudflareContext> {
  const { getPlatformProxy } = await import(
    /* webpackIgnore: true */ `${'__wrangler'.replaceAll('_', '')}`
  )

  return getPlatformProxy({
    configPath: process.env.CLOUDFLARE_CONFIG_PATH,
    environment: process.env.CLOUDFLARE_ENV,
    remoteBindings: useRemoteBindings,
  } satisfies GetPlatformProxyOptions)
}
