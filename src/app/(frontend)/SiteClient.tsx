'use client'

import { useEffect, useState } from 'react'
import { BrowserRouter } from 'react-router-dom'
import '@/i18n/i18n'
import { useTranslation } from 'react-i18next'
import { Analytics } from '@/Analytics'
import { SiteSettingsProvider } from '@/data/SiteSettingsContext'
import { GalleryManager } from '@/data/GalleryManager'
import { NewsManager } from '@/data/NewsManager'
import { VideoManager } from '@/data/VideoManager'
import videos from '@/data/VideoData'
import { staticSiteSettings } from '@/data/StaticSiteData'
import type { Artwork, GalleryCategory, MusicEntry, News } from '@/types'
import {
  normalizeSiteLocale,
  toHtmlLanguage,
  writeSiteLocaleCookie,
} from '@/utils/siteLocale'
import App from '@/App'

VideoManager.getInstance().setData(videos)

function isNewsResponse(value: unknown): value is { news: Record<string, News> } {
  return (
    typeof value === 'object' &&
    value !== null &&
    'news' in value &&
    typeof value.news === 'object' &&
    value.news !== null &&
    !Array.isArray(value.news)
  )
}

function isGalleryResponse(
  value: unknown,
): value is {
  artworks: Record<string, Artwork>
  categories: GalleryCategory[]
  music: Record<string, MusicEntry>
} {
  return (
    typeof value === 'object' &&
    value !== null &&
    'artworks' in value &&
    typeof value.artworks === 'object' &&
    value.artworks !== null &&
    !Array.isArray(value.artworks) &&
    'categories' in value &&
    Array.isArray(value.categories) &&
    'music' in value &&
    typeof value.music === 'object' &&
    value.music !== null &&
    !Array.isArray(value.music)
  )
}

export default function SiteClient() {
  const [isMounted, setIsMounted] = useState(false)
  const { i18n } = useTranslation()

  useEffect(() => {
    setIsMounted(true)
  }, [])

  useEffect(() => {
    const locale = normalizeSiteLocale(i18n.language)
    document.documentElement.lang = toHtmlLanguage(locale)
    writeSiteLocaleCookie(i18n.language)
  }, [i18n.language])

  useEffect(() => {
    const controller = new AbortController()
    const locale = normalizeSiteLocale(i18n.language)

    fetch(`/api/news-content?locale=${locale}`, {
      cache: 'no-store',
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`CMS news request failed with status ${response.status}.`)
        }

        const result: unknown = await response.json()
        if (!isNewsResponse(result)) {
          throw new Error('CMS news endpoint returned an invalid response.')
        }

        NewsManager.getInstance().setData(result.news)
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return

        console.error(`Could not load CMS news for locale "${locale}".`, error)
        NewsManager.getInstance().setData({}, 'error')
      })

    return () => controller.abort()
  }, [i18n, i18n.language])

  useEffect(() => {
    const controller = new AbortController()
    const locale = normalizeSiteLocale(i18n.language)

    fetch(`/api/gallery-content?locale=${locale}`, {
      cache: 'no-store',
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`CMS gallery request failed with status ${response.status}.`)
        }

        const result: unknown = await response.json()
        if (!isGalleryResponse(result)) {
          throw new Error('CMS gallery endpoint returned an invalid response.')
        }

        GalleryManager.getInstance().setData(result.artworks, result.categories, result.music)
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return

        console.error(`Could not load CMS gallery for locale "${locale}".`, error)
        GalleryManager.getInstance().setData({}, [], {}, 'error')
      })

    return () => controller.abort()
  }, [i18n, i18n.language])

  if (!isMounted) {
    return (
      <main className="p-8 text-center" aria-live="polite">
        Loading website...
      </main>
    )
  }

  return (
    <SiteSettingsProvider settings={staticSiteSettings}>
      <BrowserRouter>
        <Analytics />
        <App />
      </BrowserRouter>
    </SiteSettingsProvider>
  )
}
