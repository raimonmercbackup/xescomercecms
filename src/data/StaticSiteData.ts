import { photos } from '../assets/photos/photos'
import type { GalleryCategory, ImageSource, SiteSettingsData } from '../types'

export const categoryPhotos: Record<string, ImageSource> = {
  accions: photos.accions.samurais.samurais1,
  cartells: photos.cartells.cartell2,
  escultures: photos.escultura.m.m1,
  experiments: photos.experiments.totes.totes1,
  gransformats: photos.gransFormats.gf6.gf6,
  instalacions: photos.instalacions.boig.boig1,
  murals: photos.murals.pilota.pilota1,
  publicacions: photos.publicacions.pub1,
  series: photos.series.diccionari.diccionari1,
  videos: photos.videos.videoPortada,
  musica: photos.instalacions.records.records1,
}

export const staticCategories: GalleryCategory[] = Object.entries(categoryPhotos).map(
  ([slug, thumbnail], order) => ({
    slug,
    name: `thumbnails.${slug}`,
    thumbnail,
    order,
  }),
)

export const staticSiteSettings: SiteSettingsData = {
  aboutImage: '/assets/site/about.jpg',
  landingBackground: '/assets/site/landing-background.jpg',
  heartImage: '/assets/site/heart.png',
  cvFile: '/assets/site/XescoMercéCV2025.pdf',
  email: 'xescomb@gmail.com',
  locationOne: 'Esplugues de Llobregat',
  locationTwo: "Ivars d'Urgell",
  locationOneUrl:
    'https://www.google.com/maps/place/Esplugues+de+Llobregat,+Barcelona/@41.3780025,2.0686802,14z',
  locationTwoUrl:
    "https://www.google.com/maps/place/25260+Ivars+d'Urgell,+Lleida/@41.6789734,0.9773378,15z",
  socialLinks: [
    {
      label: 'LinkedIn',
      url: 'https://www.linkedin.com/in/xesco-merce-0b266610b',
    },
    {
      label: 'Instagram',
      url: 'https://www.instagram.com/xescomerce/',
    },
    {
      label: 'Facebook',
      url: 'https://www.facebook.com/xesco.merce/',
    },
  ],
  metaDescription: '',
  translations: {},
}
