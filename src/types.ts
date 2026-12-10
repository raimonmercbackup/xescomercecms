import type { StaticImageData } from 'next/image'

export type ArtworkType = 
    "accions" |
    "cartells" |
    "escultures" |
    "experiments" |
    "gransformats" |
    "instalacions" | 
    "murals" |
    "publicacions" |  
    "series";

export type ImageSource = string | StaticImageData

export interface Artwork {
    name: string;
    description: string;
    thumbnail: ImageSource;
    year: number | string;
    type: string;

    // Optional properties (specific to certain types)
    images?: ImageSource[];
    subtitol?: string;  
    technique?: string;
    dimensions?: string;
    location?: string;
    editor?: string;
}

export interface News  {
    name: string;
    description: string;
    subtitle?: string;
    thumbnail: ImageSource;
    images?: ImageSource[];
    date?: Date | string;
    location?: string;
    space?: string;
}

export interface Thumbnail  {
    name: string;
    thumbnail: ImageSource;
}

export interface GalleryCategory {
    slug: string;
    name: string;
    thumbnail: ImageSource;
    order: number;
}

export interface Video  {
    name: string;
    url: string;
    thumbnail: ImageSource;
    subtitle?: string;
}

export interface MusicEntry {
    name: string;
    description: string;
    thumbnail: ImageSource;
    url: string;
}

export interface SiteSettingsData {
    aboutImage: string;
    landingBackground: string;
    heartImage: string;
    cvFile: string;
    email: string;
    locationOne: string;
    locationTwo: string;
    locationOneUrl: string;
    locationTwoUrl: string;
    socialLinks: { label: string; url: string }[];
    metaDescription: string;
    translations: Record<string, unknown>;
}

export interface SiteContentData {
    artworks: Record<string, Artwork>;
    categories: GalleryCategory[];
    news: Record<string, News>;
    videos: Record<string, Video>;
    music: Record<string, MusicEntry>;
    settings: SiteSettingsData;
}