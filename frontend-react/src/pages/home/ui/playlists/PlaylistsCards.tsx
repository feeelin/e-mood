import { useEffect, useState } from 'react'
import type { IPlaylist } from '@/shared/api'
import { fetchPlaylists } from '@/shared/api'
import { PlaylistCard } from './PlaylistCard'

interface Props {
  onCardsClick: (card: IPlaylist) => void
}

export const PlaylistsCards = (props: Props) => {
  const [cardsContent, setCardsContent] = useState<IPlaylist[]>([])
  const [hasError, setHasError] = useState(false)

  useEffect(() => {
    let active = true
    const controller = new AbortController()

    void fetchPlaylists(controller.signal)
      .then((data) => {
        if (active) {
          setCardsContent(data)
        }
      })
      .catch(() => {
        if (active) {
          setHasError(true)
        }
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [])

  if (hasError) {
    return (
      <p role={'alert'}>Не удалось загрузить плейлисты</p>
    )
  }

  return (
    <div>
      {cardsContent.map((card, index) => (
        <PlaylistCard
          key={card.id ?? `playlist-${index}`}
          card={card}
          click={props.onCardsClick}
        />
      ))}
    </div>
  )
}
