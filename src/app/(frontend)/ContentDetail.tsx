import ReactMarkdown from 'react-markdown'
import rehypeRaw from 'rehype-raw'
import rehypeSanitize from 'rehype-sanitize'
import ContentMedia from '@/components/artwork/ContentMedia'
import type { PublicDetail } from '@/data/publicContent'
import type { SiteLocale } from '@/utils/siteLocale'
import type { Media } from '@/payload-types'
import { getYouTubeEmbedUrl } from '@/utils/youtubeUrl'

interface ContentDetailProps {
  content: PublicDetail
  locale: SiteLocale
  fromAlicia?: boolean
}

const labels = {
  cat: {
    backToGallery: 'Torna a la galeria',
    backToNews: 'Torna a les notícies',
    date: 'Data',
    dimensions: 'Dimensions',
    editor: 'Editor',
    location: 'Lloc',
    space: 'Espai',
    technique: 'Tècnica',
    videoUnavailable: 'No s’ha pogut carregar el vídeo.',
    year: 'Any',
  },
  es: {
    backToGallery: 'Volver a la galería',
    backToNews: 'Volver a las noticias',
    date: 'Fecha',
    dimensions: 'Dimensiones',
    editor: 'Editor',
    location: 'Lugar',
    space: 'Espacio',
    technique: 'Técnica',
    videoUnavailable: 'No se pudo cargar el vídeo.',
    year: 'Año',
  },
  en: {
    backToGallery: 'Back to gallery',
    backToNews: 'Back to news',
    date: 'Date',
    dimensions: 'Dimensions',
    editor: 'Editor',
    location: 'Location',
    space: 'Venue',
    technique: 'Technique',
    videoUnavailable: 'The video could not be loaded.',
    year: 'Year',
  },
  fr: {
    backToGallery: 'Retour à la galerie',
    backToNews: 'Retour aux actualités',
    date: 'Date',
    dimensions: 'Dimensions',
    editor: 'Éditeur',
    location: 'Lieu',
    space: 'Espace',
    technique: 'Technique',
    videoUnavailable: 'La vidéo n’a pas pu être chargée.',
    year: 'Année',
  },
} satisfies Record<SiteLocale, Record<string, string>>

const dateLocales: Record<SiteLocale, string> = {
  cat: 'ca-ES',
  es: 'es-ES',
  en: 'en-GB',
  fr: 'fr-FR',
}

function getMediaUrl(value: number | Media): string | null {
  return typeof value === 'object' && typeof value.url === 'string' ? value.url : null
}

function formatDate(value: string | null | undefined, locale: SiteLocale): string | null {
  if (!value) return null

  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat(dateLocales[locale], { dateStyle: 'long' }).format(date)
}

export default function ContentDetail({ content, locale, fromAlicia = false }: ContentDetailProps) {
  const isNews = content.kind === 'news'
  const isMusic = content.kind === 'music'
  const item = content.item
  const text = labels[locale]
  const images =
    content.kind === 'music'
      ? []
      : (content.item.images ?? [])
          .map(getMediaUrl)
          .filter((image): image is string => image !== null)
  const thumbnail = getMediaUrl(item.thumbnail)
  const displayedImages = images.length > 0 ? images : thumbnail ? [thumbnail] : []
  const embedUrl =
    content.kind === 'music' ? getYouTubeEmbedUrl(content.item.url) : null
  const backHref =
    isMusic && fromAlicia
      ? '/alicia'
      : isNews
        ? '/news'
        : isMusic
          ? '/musica'
          : `/${content.category.slug}`
  const backLabel = isNews ? text.backToNews : text.backToGallery

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#444444]">
      <header className="bg-black px-5 py-5 text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <a className="text-2xl font-bold md:text-4xl" href="/">
            Xesco Mercé
          </a>
          <a className="text-sm hover:text-gray-300 md:text-base" href={backHref}>
            {backLabel}
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 md:px-8 md:py-12">
        <article className="rounded-lg bg-white p-5 shadow-sm md:p-10">
          {content.kind === 'artwork' && (
            <p className="mb-2 text-sm uppercase tracking-wide text-gray-600">
              {content.category.name}
            </p>
          )}
          <h1 className="mb-6 text-center text-2xl font-medium italic md:text-4xl">
            {item.name}
          </h1>

          {content.kind === 'news' && content.item.subtitle && (
            <p className="mb-6 text-center text-lg text-gray-700">{content.item.subtitle}</p>
          )}

          {isMusic ? (
            <div className="mx-auto flex max-w-5xl flex-col gap-6">
              {embedUrl ? (
                <div className="aspect-video w-full overflow-hidden rounded-md bg-black">
                  <iframe
                    className="h-full w-full"
                    src={embedUrl}
                    title={item.name}
                    loading="lazy"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                </div>
              ) : (
                <p role="alert">{text.videoUnavailable}</p>
              )}
              <div className="text-left leading-relaxed text-gray-900">
                <ReactMarkdown rehypePlugins={[rehypeRaw, rehypeSanitize]}>
                  {item.description}
                </ReactMarkdown>
              </div>
            </div>
          ) : (
            <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-10">
              <div className="order-2 min-w-0 text-left leading-relaxed text-gray-900 lg:order-1">
                {content.kind === 'news' ? (
                  <>
                    {content.item.subtitle && (
                      <p className="mb-4 text-lg italic text-gray-700">{content.item.subtitle}</p>
                    )}
                    <div className="mb-5 flex flex-wrap gap-x-6 gap-y-2 border-b border-[#e1dbcf] pb-4 text-sm text-gray-700">
                      {content.item.date && (
                        <p>
                          <strong>{text.date}:</strong> {formatDate(content.item.date, locale)}
                        </p>
                      )}
                      {content.item.location && (
                        <p>
                          <strong>{text.location}:</strong> {content.item.location}
                        </p>
                      )}
                      {content.item.space && (
                        <p>
                          <strong>{text.space}:</strong> {content.item.space}
                        </p>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="mb-5 flex flex-wrap gap-x-6 gap-y-2 border-b border-[#e1dbcf] pb-4 text-sm text-gray-700">
                    {content.item.editor && (
                      <p>
                        <strong>{text.editor}:</strong> {content.item.editor}
                      </p>
                    )}
                    {content.item.technique && (
                      <p>
                        <strong>{text.technique}:</strong> {content.item.technique}
                      </p>
                    )}
                    {content.item.dimensions && (
                      <p>
                        <strong>{text.dimensions}:</strong> {content.item.dimensions}
                      </p>
                    )}
                    {content.item.location && (
                      <p>
                        <strong>{text.location}:</strong> {content.item.location}
                      </p>
                    )}
                    <p>
                      <strong>{text.year}:</strong> {content.item.year}
                    </p>
                  </div>
                )}

                <ReactMarkdown rehypePlugins={[rehypeRaw, rehypeSanitize]}>
                  {item.description}
                </ReactMarkdown>
              </div>
              {displayedImages.length > 0 && (
                <div className="order-1 min-w-0 lg:order-2">
                  <ContentMedia images={displayedImages} alt={item.name} />
                </div>
              )}
            </div>
          )}
        </article>
      </main>
    </div>
  )
}
