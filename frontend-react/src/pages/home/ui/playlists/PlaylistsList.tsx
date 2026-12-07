import { useState } from 'react'
import type { IPlaylist } from '@/shared/api'
import { PlaylistCardModal } from './PlaylistCardModal'
import { PlaylistsCards } from './PlaylistsCards'

export const PlaylistsList = () => {
  const [currentCard, setCurrentCard] = useState<IPlaylist>()
  const [open, setOpen] = useState(false)

  const handleDrawerClose = () => {
    setOpen(false)
  }

  const handleDrawerToggle = (card: IPlaylist) => {
    setOpen(true)
    setCurrentCard(card)
  }

  return (
    <div>
      <PlaylistCardModal
        playlist={currentCard}
        open={open}
        close={handleDrawerClose}
      />
      <PlaylistsCards onCardsClick={handleDrawerToggle} />
    </div>
  )
}
