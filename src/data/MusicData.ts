import type { MusicEntry } from '../types'
import { photos } from '../assets/photos/photos'

const music: Record<string, MusicEntry> = {
  'music-example': {
    name: 'Exemple de música',
    description: "Entrada d'exemple per a la col·lecció Música. Substitueix aquest text i l'enllaç pel teu contingut.",
    thumbnail: photos.instalacions.records.records1,
    url: 'https://www.youtube.com/watch?v=jfKfPfyJRdk',
  },
}

export default music
