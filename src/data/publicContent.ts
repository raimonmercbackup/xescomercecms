import { cache } from 'react'
import { getPayload } from 'payload'
import config from '@payload-config'
import type { Artwork, Category, Musica, News } from '../payload-types'
import type { SiteLocale } from '../utils/siteLocale'

export type PublicDetail =
  | { kind: 'news'; item: News }
  | { kind: 'artwork'; item: Artwork; category: Category }
  | { kind: 'music'; item: Musica }

const getPayloadClient = cache(async () => getPayload({ config }))

export const findPublicDetail = cache(
  async (route: string, locale: SiteLocale): Promise<PublicDetail | null> => {
    const [section, slug, ...remainingSegments] = route.split('/').filter(Boolean)
    if (!section || !slug || remainingSegments.length > 0) return null

    const payload = await getPayloadClient()

    if (section === 'news') {
      const result = await payload.find({
        collection: 'news',
        depth: 1,
        limit: 1,
        locale,
        overrideAccess: false,
        where: {
          slug: {
            equals: slug,
          },
        },
      })

      const item = result.docs[0]
      return item ? { kind: 'news', item } : null
    }

    if (section === 'musica') {
      const result = await payload.find({
        collection: 'musica',
        depth: 1,
        limit: 1,
        locale,
        overrideAccess: false,
        where: {
          slug: {
            equals: slug,
          },
        },
      })

      const item = result.docs[0]
      return item ? { kind: 'music', item } : null
    }

    const result = await payload.find({
      collection: 'artworks',
      depth: 1,
      limit: 1,
      locale,
      overrideAccess: false,
      where: {
        slug: {
          equals: slug,
        },
      },
    })

    const item = result.docs[0]
    if (!item || typeof item.category !== 'object' || item.category.slug !== section) {
      return null
    }

    return { kind: 'artwork', item, category: item.category }
  },
)

export const findPublicMusic = cache(async (locale: SiteLocale): Promise<Musica[]> => {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'musica',
    depth: 1,
    limit: 1000,
    locale,
    overrideAccess: false,
    sort: 'order',
  })

  return result.docs
})

export const publicCategoryExists = cache(async (slug: string, locale: SiteLocale) => {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'categories',
    depth: 0,
    limit: 1,
    locale,
    overrideAccess: false,
    where: {
      slug: {
        equals: slug,
      },
    },
  })

  return result.docs.length > 0
})
