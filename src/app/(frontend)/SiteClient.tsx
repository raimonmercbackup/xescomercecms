'use client'

import { useEffect, useState } from 'react'
import { BrowserRouter } from 'react-router-dom'
import '@/i18n/i18n'
import { useTranslation } from 'react-i18next'
import { Analytics } from '@/Analytics'
import { SiteSettingsProvider } from '@/data/SiteSettingsContext'
import { GalleryManager } from '@/data/GalleryManager'
import artworks from '@/data/GalleryData'
import { NewsManager } from '@/data/NewsManager'
import { VideoManager } from '@/data/VideoManager'
import videos from '@/data/VideoData'
import { staticCategories, staticSiteSettings } from '@/data/StaticSiteData'
import type { News } from '@/types'
import App from '@/App'

GalleryManager.getInstance().setData(artworks, staticCategories)
VideoManager.getInstance().setData(videos)

const supportedLocales = ['cat', 'es', 'en', 'fr'] as const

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

export default function SiteClient() {
  const [isMounted, setIsMounted] = useState(false)
  const { i18n } = useTranslation()

  useEffect(() => {
    setIsMounted(true)
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    const requestedLocale = i18n.language.split('-')[0]
    const locale = supportedLocales.includes(requestedLocale as (typeof supportedLocales)[number])
      ? requestedLocale
      : 'cat'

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
