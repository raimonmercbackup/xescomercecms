import React from 'react'
import { cookies, headers } from 'next/headers'
import './styles.css'
import '@/App.css'
import '@/styles/variables.css'
import 'slick-carousel/slick/slick.css'
import 'slick-carousel/slick/slick-theme.css'
import { normalizeSiteLocale, toHtmlLanguage } from '@/utils/siteLocale'

export const metadata = {
  metadataBase: new URL('https://www.xescomerce.com'),
  description: 'The art and work of Xesco Mercé.',
  title: 'Xesco Mercé',
  openGraph: {
    description: 'The art and work of Xesco Mercé.',
    images: ['/thumbnail.jpg'],
    siteName: 'Xesco Mercé',
    title: 'Xesco Mercé',
    type: 'website',
    url: '/',
  },
  twitter: {
    card: 'summary_large_image',
    description: 'The art and work of Xesco Mercé.',
    images: ['/thumbnail.jpg'],
    title: 'Xesco Mercé',
  },
}

export default async function RootLayout(props: { children: React.ReactNode }) {
  const { children } = props
  const cookieStore = await cookies()
  const requestHeaders = await headers()
  const locale = normalizeSiteLocale(
    cookieStore.get('site-locale')?.value ?? requestHeaders.get('accept-language'),
  )

  return (
    <html lang={toHtmlLanguage(locale)}>
      <body>
        {children}
      </body>
    </html>
  )
}
