'use client'

import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'

function setMeta(attribute: 'name' | 'property', key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`)
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute, key)
    document.head.appendChild(element)
  }
  element.content = content
}

export default function SiteMetadata() {
  const { t } = useTranslation()
  const description = t('metadata.description')

  useEffect(() => {
    document.title = 'Xesco Mercé'
    setMeta('name', 'description', description)
    setMeta('property', 'og:title', 'Xesco Mercé')
    setMeta('property', 'og:description', description)
    setMeta('property', 'og:image', 'https://www.xescomerce.com/thumbnail.jpg')
    setMeta('property', 'og:url', 'https://www.xescomerce.com')
    setMeta('property', 'og:type', 'website')
    setMeta('name', 'twitter:card', 'summary_large_image')
    setMeta('name', 'twitter:title', 'Xesco Mercé')
    setMeta('name', 'twitter:description', description)
    setMeta('name', 'twitter:image', 'https://www.xescomerce.com/thumbnail.jpg')
  }, [description])

  return null
}
