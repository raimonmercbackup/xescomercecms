import { useSyncExternalStore } from 'react'
import type { News } from '../types'

export type NewsLoadStatus = 'loading' | 'ready' | 'error'

export interface NewsSnapshot {
    items: Record<string, News>
    status: NewsLoadStatus
}

export class NewsManager {
    private static instance: NewsManager | null = null;
    private snapshot: NewsSnapshot = { items: {}, status: 'loading' }
    private listeners = new Set<() => void>()

    private constructor() {}

    public static getInstance(): NewsManager {
        if (this.instance === null) {
            this.instance = new NewsManager();
        }
        return this.instance;
    }

    subscribe = (listener: () => void): (() => void) => {
        this.listeners.add(listener)
        return () => this.listeners.delete(listener)
    }

    getSnapshot = (): NewsSnapshot => this.snapshot

    setData(news: Record<string, News>, status: NewsLoadStatus = 'ready'): void {
        this.snapshot = { items: news, status }
        this.listeners.forEach((listener) => listener())
    }

    getById(id: string): News | null {
        return this.snapshot.items[id] || null;
    }

    /**
     * Returns all available news item IDs.
     */
    public getAllNewsIDs(): string[] {
        return Object.keys(this.snapshot.items);
    }
}

export function useNewsSnapshot(): NewsSnapshot {
    const manager = NewsManager.getInstance()
    return useSyncExternalStore(manager.subscribe, manager.getSnapshot, manager.getSnapshot)
}