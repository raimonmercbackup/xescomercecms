import config from '@payload-config'
import { getPayload } from 'payload'

const locales = ['cat', 'es', 'en', 'fr'] as const
type Locale = (typeof locales)[number]

function getText(value: unknown): string {
  return typeof value === 'string' || typeof value === 'number' ? String(value) : ''
}

function getMediaUrl(value: unknown): string {
  if (typeof value !== 'object' || value === null || !('url' in value)) {
    return ''
  }

  return getText(value.url)
}

function getRelationSlug(value: unknown): string {
  if (typeof value !== 'object' || value === null || !('slug' in value)) {
    return ''
  }

  return getText(value.slug)
}

export async function GET(request: Request) {
  const requestedLocale = new URL(request.url).searchParams.get('locale') ?? 'cat'
  if (!locales.includes(requestedLocale as Locale)) {
    return Response.json({ error: 'Unsupported locale.' }, { status: 400 })
  }

  const locale = requestedLocale as Locale
  const payload = await getPayload({ config })
  const [artworks, categories, music] = await Promise.all([
    payload.find({
      collection: 'artworks',
      depth: 1,
      limit: 1000,
      locale,
      overrideAccess: false,
      sort: 'order',
    }),
    payload.find({
      collection: 'categories',
      depth: 1,
      limit: 100,
      locale,
      overrideAccess: false,
      sort: 'order',
    }),
    payload.find({
      collection: 'musica',
      depth: 1,
      limit: 1000,
      locale,
      overrideAccess: false,
      sort: 'order',
    }),
  ])

  return Response.json(
    {
      artworks: Object.fromEntries(
        artworks.docs.map((artwork) => [
          artwork.slug,
          {
            name: getText(artwork.name),
            description: getText(artwork.description),
            thumbnail: getMediaUrl(artwork.thumbnail),
            images: Array.isArray(artwork.images)
              ? artwork.images.map(getMediaUrl).filter(Boolean)
              : [],
            year: getText(artwork.year),
            type: getRelationSlug(artwork.category),
            location: getText(artwork.location) || undefined,
            technique: getText(artwork.technique) || undefined,
            dimensions: getText(artwork.dimensions) || undefined,
            editor: getText(artwork.editor) || undefined,
          },
        ]),
      ),
      categories: categories.docs.map((category) => ({
        slug: category.slug,
        name: getText(category.name),
        thumbnail: getMediaUrl(category.thumbnail),
        order: category.order,
      })),
      music: Object.fromEntries(
        music.docs.map((item) => [
          item.slug,
          {
            name: getText(item.name),
            description: getText(item.description),
            thumbnail: getMediaUrl(item.thumbnail),
            url: getText(item.url),
          },
        ]),
      ),
    },
    {
      headers: {
        'Cache-Control': 'no-store',
      },
    },
  )
}
