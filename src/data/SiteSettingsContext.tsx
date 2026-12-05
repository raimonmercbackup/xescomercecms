'use client'

import { createContext, useContext, type ReactNode } from 'react'
import type { SiteSettingsData } from '../types'

const SiteSettingsContext = createContext<SiteSettingsData | null>(null)

export function SiteSettingsProvider({
  children,
  settings,
}: {
  children: ReactNode
  settings: SiteSettingsData
}) {
  return (
    <SiteSettingsContext.Provider value={settings}>
      {children}
    </SiteSettingsContext.Provider>
  )
}

export function useSiteSettings(): SiteSettingsData {
  const settings = useContext(SiteSettingsContext)
  if (!settings) {
    throw new Error('Site settings are unavailable outside SiteSettingsProvider.')
  }
  return settings
}
