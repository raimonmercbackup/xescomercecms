import config from '@payload-config'
import { getPayload } from 'payload'

const locales = ['cat', 'es', 'en', 'fr'] as const
type Locale = (typeof locales)[number]

function getText(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

function getMediaUrl(value: unknown): string {
  if (typeof value !== 'object' || value === null || !('url' in value)) {
    return ''
  }

  return getText(value.url)
}

export async function GET(request: Request) {
  const requestedLocale = new URL(request.url).searchParams.get('locale') ?? 'cat'
  if (!locales.includes(requestedLocale as Locale)) {
    return Response.json({ error: 'Unsupported locale.' }, { status: 400 })
  }

  const locale = requestedLocale as Locale
  const payload = await getPayload({ config })
  const result = await payload.find({
    collection: 'news',
    depth: 1,
    limit: 1000,
    locale,
    overrideAccess: false,
    sort: '-date',
  })

  return Response.json(
    {
      news: Object.fromEntries(
        result.docs.map((item) => [
          item.slug,
          {
            name: getText(item.name),
            description: getText(item.description),
            subtitle: getText(item.subtitle) || undefined,
            thumbnail: getMediaUrl(item.thumbnail),
            images: Array.isArray(item.images)
              ? item.images.map(getMediaUrl).filter(Boolean)
              : [],
            date: item.date || undefined,
            location: getText(item.location) || undefined,
            space: getText(item.space) || undefined,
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
