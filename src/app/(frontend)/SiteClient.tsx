'use client'

import { useEffect, useState } from 'react'
import { BrowserRouter } from 'react-router-dom'
import '@/i18n/i18n'
import { Analytics } from '@/Analytics'
import { SiteSettingsProvider } from '@/data/SiteSettingsContext'
import { GalleryManager } from '@/data/GalleryManager'
import artworks from '@/data/GalleryData'
import { NewsManager } from '@/data/NewsManager'
import news from '@/data/NewsData'
import { VideoManager } from '@/data/VideoManager'
import videos from '@/data/VideoData'
import { staticCategories, staticSiteSettings } from '@/data/StaticSiteData'
import App from '@/App'

GalleryManager.getInstance().setData(artworks, staticCategories)
NewsManager.getInstance().setData(news)
VideoManager.getInstance().setData(videos)

export default function SiteClient() {
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
  }, [])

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
