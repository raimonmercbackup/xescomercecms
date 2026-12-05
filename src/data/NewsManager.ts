import { News } from '../types';

export class NewsManager {
    private static instance: NewsManager | null = null;
    private news: Record<string, News> = {};

    private constructor() {}

    public static getInstance(): NewsManager {
        if (this.instance === null) {
            this.instance = new NewsManager();
        }
        return this.instance;
    }

    setData(news: Record<string, News>): void {
        this.news = news;
    }

    getById(id: string): News | null {
        return this.news[id] || null;
    }

    /**
     * Returns all available news item IDs.
     */
    public getAllNewsIDs(): string[] {
        return Object.keys(this.news);
    }
}