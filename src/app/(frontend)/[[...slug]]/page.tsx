import type { Metadata } from 'next'
import { cookies, headers } from 'next/headers'
import { notFound } from 'next/navigation'
import AliciaPage from '../AliciaPage'
import ContentDetail from '../ContentDetail'
import SiteClient from '../SiteClient'
import { findPublicDetail, publicCategoryExists } from '@/data/publicContent'
import { normalizeSiteLocale, type SiteLocale } from '@/utils/siteLocale'
import type { Media } from '@/payload-types'

export const dynamic = 'force-dynamic'

interface PageProps {
  params: Promise<{ slug?: string[] }>
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

async function getRequestLocale(): Promise<SiteLocale> {
  const cookieStore = await cookies()
  if (cookieStore.has('site-locale')) {
    return normalizeSiteLocale(cookieStore.get('site-locale')?.value)
  }

  const requestHeaders = await headers()
  return normalizeSiteLocale(requestHeaders.get('accept-language'))
}

function getMediaUrl(value: number | Media): string | undefined {
  return typeof value === 'object' && typeof value.url === 'string' ? value.url : undefined
}

function getMetaDescription(value: string): string {
  return value
    .replace(/<[^>]*>/g, ' ')
    .replace(/[#*_~`[\]()>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 200)
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const segments = ((await params).slug ?? []).map((segment) => segment.toLowerCase())
  if (segments.length === 1 && segments[0] === 'alicia') {
    return {
      alternates: {
        canonical: '/alicia',
      },
      title: 'Alícia | Xesco Mercé',
    }
  }

  if (segments.length !== 2) return {}

  const locale = await getRequestLocale()
  const route = segments.join('/')
  const content = await findPublicDetail(route, locale)
  if (!content) {
    return {
      robots: {
        index: false,
      },
      title: 'Not Found',
    }
  }

  const title = `${content.item.name} | Xesco Mercé`
  const description = getMetaDescription(content.item.description)
  const image = getMediaUrl(content.item.thumbnail)
  const canonicalUrl = `/${route}`

  return {
    alternates: {
      canonical: canonicalUrl,
    },
    description,
    openGraph: {
      description,
      images: image ? [image] : undefined,
      siteName: 'Xesco Mercé',
      title,
      type: 'article',
      url: canonicalUrl,
    },
    robots: {
      index: true,
    },
    title,
    twitter: {
      card: image ? 'summary_large_image' : 'summary',
      description,
      images: image ? [image] : undefined,
      title,
    },
  }
}

export default async function Page({ params, searchParams }: PageProps) {
  const segments = ((await params).slug ?? []).map((segment) => segment.toLowerCase())

  if (segments.length === 0 || (segments.length === 1 && segments[0] === 'news')) {
    return <SiteClient />
  }

  const locale = await getRequestLocale()
  if (segments.length === 1 && segments[0] === 'alicia') {
    return <AliciaPage locale={locale} />
  }

  if (segments.length === 1 && (await publicCategoryExists(segments[0], locale))) {
    return <SiteClient />
  }

  if (segments.length === 2) {
    const content = await findPublicDetail(segments.join('/'), locale)
    if (content) {
      const { from } = await searchParams
      return (
        <ContentDetail
          content={content}
          locale={locale}
          fromAlicia={content.kind === 'music' && from === 'alicia'}
        />
      )
    }
  }

  notFound()
}
