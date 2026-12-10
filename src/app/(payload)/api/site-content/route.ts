import config from '@payload-config'
import { getPayload } from 'payload'

const locales = ['cat', 'es', 'en', 'fr'] as const
type Locale = (typeof locales)[number]

function getText(value: unknown): string {
  return typeof value === 'string' ? value : value == null ? '' : String(value)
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
  const requestedLocale = new URL(request.url).searchParams.get('locale')
  const locale: Locale = locales.includes(requestedLocale as Locale)
    ? (requestedLocale as Locale)
    : 'cat'

  const payload = await getPayload({ config })
  const [artworks, categories, news, videos, music, settings] = await Promise.all([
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
      collection: 'news',
      depth: 1,
      limit: 1000,
      locale,
      overrideAccess: false,
      sort: '-date',
    }),
    payload.find({
      collection: 'videos',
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
    payload.findGlobal({
      depth: 1,
      locale,
      overrideAccess: false,
      slug: 'siteSettings',
    }),
  ])

  return Response.json({
    locale,
    artworks: Object.fromEntries(
      artworks.docs.map((artwork) => [
        artwork.slug,
        {
          name: artwork.name,
          description: artwork.description,
          thumbnail: getMediaUrl(artwork.thumbnail),
          images: Array.isArray(artwork.images)
            ? artwork.images.map(getMediaUrl).filter(Boolean)
            : [],
          year: artwork.year,
          type: getRelationSlug(artwork.category),
          location: artwork.location ?? undefined,
          technique: artwork.technique ?? undefined,
          dimensions: artwork.dimensions ?? undefined,
          editor: artwork.editor ?? undefined,
        },
      ]),
    ),
    categories: categories.docs.map((category) => ({
      slug: category.slug,
      name: category.name,
      thumbnail: getMediaUrl(category.thumbnail),
      order: category.order,
    })),
    news: Object.fromEntries(
      news.docs.map((item) => [
        item.slug,
        {
          name: item.name,
          description: item.description,
          subtitle: item.subtitle ?? undefined,
          thumbnail: getMediaUrl(item.thumbnail),
          images: Array.isArray(item.images)
            ? item.images.map(getMediaUrl).filter(Boolean)
            : [],
          date: item.date ?? undefined,
          location: item.location ?? undefined,
          space: item.space ?? undefined,
        },
      ]),
    ),
    videos: Object.fromEntries(
      videos.docs.map((video) => [
        video.slug,
        {
          name: video.name,
          url: video.url,
          thumbnail: getMediaUrl(video.thumbnail),
          subtitle: video.subtitle ?? undefined,
        },
      ]),
    ),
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
    settings: {
      aboutImage: getMediaUrl(settings.aboutImage),
      landingBackground: getMediaUrl(settings.landingBackground),
      heartImage: getMediaUrl(settings.heartImage),
      cvFile: getMediaUrl(settings.cvFile),
      email: getText(settings.email),
      locationOne: getText(settings.locationOne),
      locationTwo: getText(settings.locationTwo),
      locationOneUrl: getText(settings.locationOneUrl),
      locationTwoUrl: getText(settings.locationTwoUrl),
      socialLinks: Array.isArray(settings.socialLinks)
        ? settings.socialLinks.map((link) => ({
            label: getText(link.label),
            url: getText(link.url),
          }))
        : [],
      metaDescription: getText(settings.metaDescription),
      translations:
        typeof settings.translations === 'object' && settings.translations !== null
          ? settings.translations
          : {},
    },
  })
}
