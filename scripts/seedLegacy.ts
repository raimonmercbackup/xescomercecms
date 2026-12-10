import { getPayload } from 'payload'
import artworks from '../src/data/GalleryData'
import news from '../src/data/NewsData'
import videos from '../src/data/VideoData'
import music from '../src/data/MusicData'
import { categoryPhotos } from '../src/data/StaticSiteData'
import catTranslations from '../public/locales/cat/translation.json'
import esTranslations from '../public/locales/es/translation.json'
import enTranslations from '../public/locales/en/translation.json'
import frTranslations from '../public/locales/fr/translation.json'
import { existsSync } from 'node:fs'
import path from 'node:path'

const locales = ['cat', 'es', 'en', 'fr'] as const
type Locale = (typeof locales)[number]

const translations = {
  cat: catTranslations,
  es: esTranslations,
  en: enTranslations,
  fr: frTranslations,
}

type R2BucketHead = {
  head: (key: string) => Promise<unknown>
}

let remoteMediaBucket: R2BucketHead | undefined

const staticMedia = {
  aboutImage: '/src/assets/photos/about/xescomerce_sobremi_03.jpg',
  landingBackground: '/src/assets/taller.jpg',
  heartImage: '/src/assets/heart.png',
  cvFile: '/src/assets/cv/XescoMercéCV2025.pdf',
}

async function getSeedConfig() {
  if (process.env.SEED_CLOUDFLARE_LOCAL === 'true') {
    if (process.env.CLOUDFLARE_REMOTE_BINDINGS === 'true') {
      throw new Error('Local Cloudflare seeding cannot use remote bindings.')
    }

    console.info('Seeding local Cloudflare D1 and R2.')
    const cloudflareConfig = await import('../src/payload.config.cloudflare')
    remoteMediaBucket = cloudflareConfig.cloudflare.env.R2
    return cloudflareConfig.default
  }

  if (process.env.SEED_CLOUDFLARE_REMOTE === 'true') {
    if (process.env.CLOUDFLARE_REMOTE_BINDINGS !== 'true') {
      throw new Error('Remote Cloudflare seeding requires CLOUDFLARE_REMOTE_BINDINGS=true.')
    }

    console.info('Seeding remote Cloudflare D1 and R2.')
    const cloudflareConfig = await import('../src/payload.config.cloudflare')
    remoteMediaBucket = cloudflareConfig.cloudflare.env.R2
    return cloudflareConfig.default
  }

  return (await import('../src/payload.config')).default
}

function isTranslationKey(value: unknown): value is string {
  return typeof value === 'string' && /^(assets|newsletter|thumbnails|metadata)\./.test(value)
}

function translate(value: string | undefined, locale: Locale): string {
  if (!value) return ''
  if (!isTranslationKey(value)) return value

  const resolve = (currentLocale: Locale) =>
    value.split('.').reduce<unknown>((current, key) => {
      if (typeof current !== 'object' || current === null || !(key in current)) {
        return undefined
      }
      return (current as Record<string, unknown>)[key]
    }, translations[currentLocale])

  const translated = resolve(locale)
  if (typeof translated === 'string') return translated

  const fallback = resolve('cat')
  return typeof fallback === 'string' ? fallback : value
}

function sourcePath(assetPath: string): string {
  const relativePath = assetPath.replace(/^\/+/, '')
  if (!relativePath.startsWith('src/assets/')) {
    throw new Error(`Unexpected legacy asset path: ${assetPath}`)
  }

  const absolutePath = path.resolve(process.cwd(), relativePath)
  if (!existsSync(absolutePath)) {
    throw new Error(`Legacy asset is missing: ${absolutePath}`)
  }
  return absolutePath
}

async function findDocument(payload: Awaited<ReturnType<typeof getPayload>>, collection: string, slug: string) {
  const result = await payload.find({
    collection,
    depth: 0,
    limit: 1,
    overrideAccess: true,
    where: {
      slug: {
        equals: slug,
      },
    },
  })
  return result.docs[0]
}

function createMediaResolver(
  payload: Awaited<ReturnType<typeof getPayload>>,
): (assetPath: string, alt: string) => Promise<number | string> {
  const mediaIds = new Map<string, number | string>()

  return async (assetPath: string, alt: string) => {
    const existing = mediaIds.get(assetPath)
    if (existing) return existing
    const id = await ensureMedia(payload, assetPath, alt)
    mediaIds.set(assetPath, id)
    return id
  }
}

async function resolveMediaIds(
  mediaId: (assetPath: string, alt: string) => Promise<number | string>,
  assetPaths: string[],
  alt: string,
) {
  const ids: (number | string)[] = []
  for (const assetPath of assetPaths) {
    ids.push(await mediaId(assetPath, alt))
  }
  return ids
}

async function ensureMedia(
  payload: Awaited<ReturnType<typeof getPayload>>,
  assetPath: string,
  alt: string,
) {
  const absolutePath = sourcePath(assetPath)
  const legacyPath = path.relative(process.cwd(), absolutePath).replace(/\\/g, '/')
  const result = await payload.find({
    collection: 'media',
    depth: 0,
    limit: 1,
    overrideAccess: true,
    where: {
      legacyPath: {
        equals: legacyPath,
      },
    },
  })

  const existingMedia = result.docs[0]
  if (existingMedia) {
    if (
      remoteMediaBucket &&
      typeof existingMedia.filename === 'string' &&
      !(await remoteMediaBucket.head(existingMedia.filename))
    ) {
      await payload.update({
        collection: 'media',
        data: {
          alt,
          legacyPath,
        },
        filePath: absolutePath,
        id: existingMedia.id,
        overrideAccess: true,
        overwriteExistingFiles: true,
      })
      console.info(`Restored missing R2 media object: ${existingMedia.filename}`)
    }

    return existingMedia.id
  }

  const media = await payload.create({
    collection: 'media',
    data: {
      alt,
      legacyPath,
    },
    filePath: absolutePath,
    overrideAccess: true,
  })
  return media.id
}

async function createLocalizedDocument(
  payload: Awaited<ReturnType<typeof getPayload>>,
  collection: 'categories' | 'artworks' | 'news' | 'videos' | 'musica',
  slug: string,
  sharedData: Record<string, unknown>,
  localizedData: Record<Locale, Record<string, unknown>>,
) {
  let existing = await findDocument(payload, collection, slug)
  if (!existing) {
    existing = await payload.create({
      collection,
      data: {
        ...sharedData,
        ...localizedData.cat,
        slug,
      },
      locale: 'cat',
      overrideAccess: true,
    })
  }

  for (const locale of locales) {
    if (locale === 'cat') continue
    const localizedResult = await payload.find({
      collection,
      depth: 0,
      fallbackLocale: false,
      limit: 1,
      locale,
      overrideAccess: true,
      where: {
        slug: {
          equals: slug,
        },
      },
    })
    const localizedRecord = localizedResult.docs[0] as Record<string, unknown> | undefined
    const needsMigration =
      !localizedRecord?.name ||
      Object.keys(localizedData[locale]).some((field) =>
        isTranslationKey(localizedRecord?.[field]),
      )
    if (!needsMigration) continue

    await payload.update({
      collection,
      data: localizedData[locale],
      id: existing.id,
      locale,
      overrideAccess: true,
    })
  }
}

export async function seedLegacy() {
  const payload = await getPayload({ config: await getSeedConfig() })
  try {
    await seedAll(payload)
  } finally {
    await payload.destroy()
  }
}

export async function seedNewsOnly() {
  const payload = await getPayload({ config: await getSeedConfig() })
  try {
    const mediaId = createMediaResolver(payload)
    const imported = await seedNewsItems(payload, mediaId, true)
    console.info(
      `News import complete: ${imported} imported, ${Object.keys(news).length - imported} existing items left unchanged.`,
    )
  } finally {
    await payload.destroy()
  }
}

export async function seedGalleryOnly() {
  const payload = await getPayload({ config: await getSeedConfig() })
  try {
    const mediaId = createMediaResolver(payload)
    const { categoryIds, imported: importedCategories } = await seedCategories(
      payload,
      mediaId,
      true,
    )
    const importedArtworks = await seedArtworks(payload, mediaId, categoryIds, true)

    console.info(
      `Gallery import complete: ${importedCategories} categories and ${importedArtworks} artworks imported; existing entries left unchanged.`,
    )
  } finally {
    await payload.destroy()
  }
}

export async function seedMusicOnly() {
  const payload = await getPayload({ config: await getSeedConfig() })
  try {
    const mediaId = createMediaResolver(payload)
    await seedCategories(payload, mediaId, true, ['musica'])
    const { imported, updated } = await seedMusicItems(payload, mediaId, true)
    console.info(
      `Music import complete: ${imported} imported, ${updated} existing entries completed with thumbnails, ${Object.keys(music).length - imported - updated} existing items left unchanged.`,
    )
  } finally {
    await payload.destroy()
  }
}

async function seedAll(payload: Awaited<ReturnType<typeof getPayload>>) {
  const mediaId = createMediaResolver(payload)
  const { categoryIds } = await seedCategories(payload, mediaId)
  await seedArtworks(payload, mediaId, categoryIds)

  await seedNewsItems(payload, mediaId)

  for (const [order, [slug, item]] of Object.entries(videos).entries()) {
    const thumbnailId = await mediaId(item.thumbnail, item.name)
    await createLocalizedDocument(
      payload,
      'videos',
      slug,
      {
        order,
        thumbnail: thumbnailId,
        url: item.url,
      },
      Object.fromEntries(
        locales.map((locale) => [
          locale,
          {
            name: translate(item.name, locale),
            subtitle: translate(item.subtitle, locale),
          },
        ]),
      ) as Record<Locale, Record<string, unknown>>,
    )
  }

  await seedMusicItems(payload, mediaId)

  const settingsMedia = {
    aboutImage: await mediaId(staticMedia.aboutImage, 'Xesco Mercé portrait'),
    landingBackground: await mediaId(staticMedia.landingBackground, 'Artist studio'),
    heartImage: await mediaId(staticMedia.heartImage, 'Red heart'),
    cvFile: await mediaId(staticMedia.cvFile, 'Xesco Mercé CV'),
  }

  for (const locale of locales) {
    const currentSettings = await payload.findGlobal({
      depth: 0,
      fallbackLocale: false,
      locale,
      overrideAccess: true,
      slug: 'siteSettings',
    })
    if (currentSettings.translations) continue

    await payload.updateGlobal({
      data: {
        ...settingsMedia,
        email: 'xescomb@gmail.com',
        locationOne: 'Esplugues de Llobregat',
        locationTwo: "Ivars d'Urgell",
        locationOneUrl:
          'https://www.google.com/maps/place/Esplugues+de+Llobregat,+Barcelona/@41.3780025,2.0686802,14z',
        locationTwoUrl:
          "https://www.google.com/maps/place/25260+Ivars+d'Urgell,+Lleida/@41.6789734,0.9773378,15z",
        socialLinks: [
          {
            label: 'LinkedIn',
            url: 'https://www.linkedin.com/in/xesco-merce-0b266610b',
          },
          {
            label: 'Instagram',
            url: 'https://www.instagram.com/xescomerce/',
          },
          {
            label: 'Facebook',
            url: 'https://www.facebook.com/xesco.merce/',
          },
        ],
        metaDescription: translate('metadata.description', locale),
        translations: translations[locale],
      },
      locale,
      slug: 'siteSettings',
    })
  }

  console.info(
    `Legacy content imported: ${Object.keys(artworks).length} artworks, ${Object.keys(news).length} news items, ${Object.keys(videos).length} videos, ${Object.keys(music).length} music items, and ${categoryIds.size} categories.`,
  )
}

async function seedNewsItems(
  payload: Awaited<ReturnType<typeof getPayload>>,
  mediaId: (assetPath: string, alt: string) => Promise<number | string>,
  skipExisting = false,
) {
  let imported = 0

  for (const [order, [slug, item]] of Object.entries(news).entries()) {
    if (skipExisting && (await findDocument(payload, 'news', slug))) {
      await mediaId(item.thumbnail, item.name)
      await resolveMediaIds(mediaId, item.images ?? [], item.name)
      continue
    }

    const thumbnailId = await mediaId(item.thumbnail, item.name)
    const imageIds = await resolveMediaIds(mediaId, item.images ?? [], item.name)
    await createLocalizedDocument(
      payload,
      'news',
      slug,
      {
        date: item.date?.toISOString(),
        images: imageIds,
        location: item.location,
        order,
        published: true,
        space: item.space,
        thumbnail: thumbnailId,
      },
      Object.fromEntries(
        locales.map((locale) => [
          locale,
          {
            name: translate(item.name, locale),
            subtitle: translate(item.subtitle, locale),
            description: translate(item.description, locale),
            location: translate(item.location, locale),
            space: translate(item.space, locale),
          },
        ]),
      ) as Record<Locale, Record<string, unknown>>,
    )
    imported += 1
  }

  return imported
}

async function seedCategories(
  payload: Awaited<ReturnType<typeof getPayload>>,
  mediaId: (assetPath: string, alt: string) => Promise<number | string>,
  skipExisting = false,
  onlySlugs?: string[],
) {
  const categoryIds = new Map<string, number | string>()
  let imported = 0

  const categories = Object.entries(categoryPhotos)
    .map(([slug, thumbnail], order) => ({ slug, thumbnail, order }))
    .filter(({ slug }) => !onlySlugs || onlySlugs.includes(slug))

  for (const { order, slug, thumbnail } of categories) {
    const thumbnailUrl = typeof thumbnail === 'string' ? thumbnail : thumbnail.src
    const existing = await findDocument(payload, 'categories', slug)
    if (skipExisting && existing) {
      await mediaId(thumbnailUrl, `${slug} category`)
      categoryIds.set(slug, existing.id)
      continue
    }

    const imageId = await mediaId(thumbnailUrl, `${slug} category`)
    await createLocalizedDocument(
      payload,
      'categories',
      slug,
      {
        order,
        thumbnail: imageId,
      },
      Object.fromEntries(
        locales.map((locale) => [
          locale,
          {
            name: translate(`thumbnails.${slug}`, locale),
          },
        ]),
      ) as Record<Locale, Record<string, unknown>>,
    )
    const categoryId = (await findDocument(payload, 'categories', slug))?.id
    if (categoryId === undefined) {
      throw new Error(`Could not create category ${slug}.`)
    }
    categoryIds.set(slug, categoryId)
    imported += 1
  }

  return { categoryIds, imported }
}

async function seedMusicItems(
  payload: Awaited<ReturnType<typeof getPayload>>,
  mediaId: (assetPath: string, alt: string) => Promise<number | string>,
  skipExisting = false,
) {
  let imported = 0
  let updated = 0

  for (const [order, [slug, item]] of Object.entries(music).entries()) {
    const existing = skipExisting ? await findDocument(payload, 'musica', slug) : null
    if (existing) {
      if (!existing.thumbnail) {
        const thumbnailPath =
          typeof item.thumbnail === 'string' ? item.thumbnail : item.thumbnail.src
        const thumbnailId = await mediaId(thumbnailPath, item.name)
        await payload.update({
          collection: 'musica',
          id: existing.id,
          data: { thumbnail: thumbnailId },
          overrideAccess: true,
        })
        updated += 1
      }
      continue
    }

    const thumbnailPath =
      typeof item.thumbnail === 'string' ? item.thumbnail : item.thumbnail.src
    const thumbnailId = await mediaId(thumbnailPath, item.name)

    await createLocalizedDocument(
      payload,
      'musica',
      slug,
      {
        order,
        thumbnail: thumbnailId,
        url: item.url,
      },
      Object.fromEntries(
        locales.map((locale) => [
          locale,
          {
            name: translate(item.name, locale),
            description: translate(item.description, locale),
          },
        ]),
      ) as Record<Locale, Record<string, unknown>>,
    )
    imported += 1
  }

  return { imported, updated }
}

async function seedArtworks(
  payload: Awaited<ReturnType<typeof getPayload>>,
  mediaId: (assetPath: string, alt: string) => Promise<number | string>,
  categoryIds: Map<string, number | string>,
  skipExisting = false,
) {
  let imported = 0

  for (const [order, [slug, artwork]] of Object.entries(artworks).entries()) {
    if (skipExisting && (await findDocument(payload, 'artworks', slug))) {
      await mediaId(artwork.thumbnail, artwork.name)
      await resolveMediaIds(mediaId, artwork.images ?? [], artwork.name)
      continue
    }

    const thumbnailId = await mediaId(artwork.thumbnail, artwork.name)
    const imageIds = await resolveMediaIds(mediaId, artwork.images ?? [], artwork.name)
    const categoryId = categoryIds.get(artwork.type)
    if (categoryId === undefined) {
      throw new Error(`Artwork ${slug} refers to unknown category ${artwork.type}.`)
    }

    await createLocalizedDocument(
      payload,
      'artworks',
      slug,
      {
        category: categoryId,
        dimensions: artwork.dimensions,
        editor: artwork.editor,
        images: imageIds,
        location: artwork.location,
        order,
        published: true,
        technique: artwork.technique,
        thumbnail: thumbnailId,
        year: String(artwork.year),
      },
      Object.fromEntries(
        locales.map((locale) => [
          locale,
          {
            name: translate(artwork.name, locale),
            description: translate(artwork.description, locale),
            dimensions: translate(artwork.dimensions, locale),
            editor: translate(artwork.editor, locale),
            location: translate(artwork.location, locale),
            technique: translate(artwork.technique, locale),
          },
        ]),
      ) as Record<Locale, Record<string, unknown>>,
    )
    imported += 1
  }

  return imported
}
