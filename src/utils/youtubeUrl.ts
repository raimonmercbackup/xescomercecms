const youtubeHosts = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'music.youtube.com',
  'youtube-nocookie.com',
  'www.youtube-nocookie.com',
])

export function getYouTubeEmbedUrl(value: string): string | null {
  try {
    const url = new URL(value)
    if (!['http:', 'https:'].includes(url.protocol)) return null

    let videoId: string | null = null
    if (url.hostname === 'youtu.be') {
      videoId = url.pathname.split('/').filter(Boolean)[0] ?? null
    } else if (youtubeHosts.has(url.hostname.toLowerCase())) {
      if (url.pathname === '/watch') {
        videoId = url.searchParams.get('v')
      } else {
        videoId = url.pathname.match(/^\/(?:embed|live|shorts)\/([^/]+)\/?$/)?.[1] ?? null
      }
    }

    if (!videoId || !/^[\w-]{11}$/.test(videoId)) return null
    return `https://www.youtube.com/embed/${videoId}`
  } catch {
    return null
  }
}
