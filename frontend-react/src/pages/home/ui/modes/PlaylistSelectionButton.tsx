import { useState } from 'react'
import { IconWithSubtitle } from '@/shared/ui'
import { PlaylistSelectionModal } from './PlaylistSelectionModal'

interface Props {
  playlistTitle: string
  playlistDescription: string
  playlistActive: boolean
  setActive: (bool: boolean) => void
}

export const PlaylistSelectionButton = (props: Props) => {
  const [open, setOpen] = useState(false)

  const handleClickOpen = () => {
    setOpen(true)
  }

  const handleClose = () => {
    setOpen(false)
  }

  return (
    <div>
      <PlaylistSelectionModal
        handleClickOpen={handleClickOpen}
        handleClose={handleClose}
        open={open}
      />

      <IconWithSubtitle
        title={props.playlistTitle}
        subtitle={props.playlistDescription}
        icon={'queue_music'}
        active={props.playlistActive}
        setActive={props.setActive}
        onClick={handleClickOpen}
      />
    </div>
  )
}
