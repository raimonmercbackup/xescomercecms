import Image from 'next/image'
import Link from 'next/link'
import { findPublicMusic } from '@/data/publicContent'
import type { Media, Musica } from '@/payload-types'
import type { SiteLocale } from '@/utils/siteLocale'

interface AliciaPageProps {
  locale: SiteLocale
}

const labels = {
  cat: {
    back: 'Torna a l’inici',
    empty: 'Encara no hi ha música disponible.',
  },
  es: {
    back: 'Volver al inicio',
    empty: 'Todavía no hay música disponible.',
  },
  en: {
    back: 'Back to home',
    empty: 'No music is available yet.',
  },
  fr: {
    back: 'Retour à l’accueil',
    empty: 'Aucune musique n’est disponible pour le moment.',
  },
} satisfies Record<SiteLocale, Record<string, string>>

function getMediaUrl(value: number | Media): string | null {
  return typeof value === 'object' && typeof value.url === 'string' ? value.url : null
}

function MusicThumbnail({ item }: { item: Musica }) {
  const thumbnail = getMediaUrl(item.thumbnail)

  return (
    <Link
      href={`/musica/${encodeURIComponent(item.slug)}?from=alicia`}
      aria-label={item.name}
      className="group relative block aspect-square w-full max-w-[220px] flex-[0_1_220px] bg-[url('/assets/diapositiva.png')] bg-cover bg-center transition-transform duration-300 hover:-translate-y-1 hover:drop-shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
    >
      <div className="absolute left-1/2 top-[27%] aspect-[153/100] w-[70%] -translate-x-1/2 overflow-hidden">
        {thumbnail ? (
          <Image
            src={thumbnail}
            alt=""
            fill
            sizes="(max-width: 640px) 35vw, (max-width: 1024px) 23vw, 16vw"
            unoptimized
            className="object-cover object-center transition-all duration-300 group-hover:scale-[1.03] group-hover:brightness-105 group-hover:saturate-200"
          />
        ) : (
          <div className="h-full w-full bg-[#e1dbcf]" aria-hidden="true" />
        )}
      </div>
      <span className="absolute left-1/2 top-[74%] w-[90%] -translate-x-1/2 overflow-hidden text-ellipsis whitespace-nowrap text-center font-mono text-[15px] md:text-[20px]">
        {item.name}
      </span>
    </Link>
  )
}

export default async function AliciaPage({ locale }: AliciaPageProps) {
  const music = await findPublicMusic(locale)

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#444444]">
      <header className="bg-black px-5 py-5 text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <Link className="text-2xl font-bold md:text-4xl" href="/">
            Xesco Mercé
          </Link>
          <Link className="text-sm hover:text-gray-300 md:text-base" href="/">
            {labels[locale].back}
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 md:px-8 md:py-12">
        {music.length > 0 ? (
          <div className="mx-auto flex w-full max-w-[1184px] flex-wrap justify-center gap-4">
            {music.map((item) => (
              <MusicThumbnail key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-600">{labels[locale].empty}</p>
        )}
      </main>
    </div>
  )
}
