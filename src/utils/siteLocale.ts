export const siteLocales = ['cat', 'es', 'en', 'fr'] as const

export type SiteLocale = (typeof siteLocales)[number]

export function normalizeSiteLocale(value: string | null | undefined): SiteLocale {
  const languages =
    value?.split(',').map((part) => part.split(';')[0].trim().toLowerCase().split('-')[0]) ?? []

  for (const language of languages) {
    if (language === 'ca' || language === 'cat') return 'cat'
    if (language === 'es' || language === 'en' || language === 'fr') return language
  }

  return 'cat'
}

export function toHtmlLanguage(locale: SiteLocale): string {
  return locale === 'cat' ? 'ca' : locale
}

export function writeSiteLocaleCookie(value: string): void {
  if (typeof document === 'undefined') return

  const locale = normalizeSiteLocale(value)
  const secure = window.location.protocol === 'https:' ? '; Secure' : ''
  document.cookie = `site-locale=${locale}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`
}
