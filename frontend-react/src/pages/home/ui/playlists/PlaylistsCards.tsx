import { useEffect, useState } from 'react'
import type { IPlaylist } from '@/shared/api'
import { PLAYLISTS_URL } from '@/shared/config'
import { PlaylistCard } from './PlaylistCard'

interface Props {
  onCardsClick: (card: IPlaylist) => void
}

export const PlaylistsCards = (props: Props) => {
  const [cardsContent, setCardsContent] = useState<IPlaylist[]>([])

  useEffect(() => {
    fetch(PLAYLISTS_URL)
      .then((response) => response.json())
      .then((data) => setCardsContent(data))
      .catch((err) => console.log(err))
  }, [])

  return (
    <div>
      {cardsContent.map((card) => (
        <PlaylistCard key={card.id} card={card} click={props.onCardsClick} />
      ))}
    </div>
  )
}
