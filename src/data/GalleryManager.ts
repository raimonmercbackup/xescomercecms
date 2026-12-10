import { useSyncExternalStore } from 'react'
import type { Artwork, GalleryCategory, MusicEntry } from '../types'

export type GalleryLoadStatus = 'loading' | 'ready' | 'error'

export interface GallerySnapshot {
    artworks: Record<string, Artwork>
    categories: GalleryCategory[]
    music: Record<string, MusicEntry>
    status: GalleryLoadStatus
}

export class GalleryManager {
    private static instance: GalleryManager | null = null;
    private snapshot: GallerySnapshot = { artworks: {}, categories: [], music: {}, status: 'loading' }
    private listeners = new Set<() => void>()

    private constructor() {}

    public static getInstance(): GalleryManager {
        if (this.instance === null) {
            this.instance = new GalleryManager();
        }
        return this.instance;
    }

    subscribe = (listener: () => void): (() => void) => {
        this.listeners.add(listener)
        return () => this.listeners.delete(listener)
    }

    getSnapshot = (): GallerySnapshot => this.snapshot

    setData(
        artworks: Record<string, Artwork>,
        categories: GalleryCategory[],
        music: Record<string, MusicEntry>,
        status: GalleryLoadStatus = 'ready',
    ): void {
        this.snapshot = { artworks, categories, music, status }
        this.listeners.forEach((listener) => listener())
    }

    getCategories(): GalleryCategory[] {
        return this.snapshot.categories;
    }

    getById(id: string): Artwork | null {
        return this.snapshot.artworks[id] || null;
    }

    getIdByName(name: string): string | null {
        const foundEntry = Object.entries(this.snapshot.artworks).find(
            ([, artwork]) => artwork.name.toLowerCase() === name.toLowerCase()
        );
        return foundEntry ? foundEntry[0] : null;
    }
    
    getIdsByType(type: string): string[] {
        return Object.entries(this.snapshot.artworks)
            .filter(([, artwork]) => artwork.type.toLowerCase() === type.toLowerCase())
            .map(([id]) => id);
    }
    
    getIdsByYear(year: number): string[] {
        return Object.entries(this.snapshot.artworks)
            .filter(([, artwork]) => artwork.year === year)
            .map(([id]) => id);
    }
    
    getAllArtworkIds(): string[] {
        return Object.keys(this.snapshot.artworks);
    }

    getRandomArtworkKey(): string | null {
        const keys = Object.keys(this.snapshot.artworks);
        if (keys.length === 0) return null;
        const randomIndex = Math.floor(Math.random() * keys.length);
        return keys[randomIndex];
    }

    getRandomArtworkByTypeKey(type: string): string | null {
        const keysByType = Object.entries(this.snapshot.artworks)
            .filter(([, artwork]) => artwork.type.toLowerCase() === type.toLowerCase())
            .map(([key]) => key);
        
        if (keysByType.length === 0) return null;
        const randomIndex = Math.floor(Math.random() * keysByType.length);
        return keysByType[randomIndex];
    }
}

export function useGallerySnapshot(): GallerySnapshot {
    const manager = GalleryManager.getInstance()
    return useSyncExternalStore(manager.subscribe, manager.getSnapshot, manager.getSnapshot)
}
