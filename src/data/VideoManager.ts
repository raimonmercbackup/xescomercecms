import { Video } from '../types';

export class VideoManager {
    private static instance: VideoManager | null = null;
    private videos: Record<string, Video> = {};

    private constructor() {}

    public static getInstance(): VideoManager {
        if (this.instance === null) {
            this.instance = new VideoManager();
        }
        return this.instance;
    }

    setData(videos: Record<string, Video>): void {
        this.videos = videos;
    }

    getById(id: string): Video | null {
        return this.videos[id] || null;
    }

    /**
     * Returns all available news item IDs.
     */
    public getAllVideosIDs(): string[] {
        return Object.keys(this.videos);
    }
}