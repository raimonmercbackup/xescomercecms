import React from 'react'
import ReactMarkdown from 'react-markdown'
import rehypeRaw from 'rehype-raw'
import rehypeSanitize from 'rehype-sanitize'
import { useTranslation } from 'react-i18next'
import { useGallerySnapshot } from '../../data/GalleryManager'
import { getYouTubeEmbedUrl } from '../../utils/youtubeUrl'

interface MusicPeaceProps {
  id: string
}

const MusicPeace: React.FC<MusicPeaceProps> = ({ id }) => {
  const { music } = useGallerySnapshot()
  const { t } = useTranslation()
  const item = music[id] ?? null
  const embedUrl = item ? getYouTubeEmbedUrl(item.url) : null

  if (!item) return null

  return (
    <article className="mx-auto flex max-w-5xl flex-col gap-6 text-left leading-relaxed text-gray-900">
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
        <p role="alert">{t('music.videoUnavailable')}</p>
      )}
      <div>
        <ReactMarkdown rehypePlugins={[rehypeRaw, rehypeSanitize]}>
          {item.description}
        </ReactMarkdown>
      </div>
    </article>
  )
}

export default MusicPeace
