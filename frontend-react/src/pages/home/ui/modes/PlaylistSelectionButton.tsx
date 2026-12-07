import { useState } from 'react'
import { IconWithSubtitle } from './IconWithSubtitle'
import { PlaylistSelectionModal } from './PlaylistSelectionModal'

interface Props {
  playlistTitle: string
  playlistDescription: string
  playlistActive: boolean
  onActivate: () => void
}

export const PlaylistSelectionButton = (props: Props) => {
  const [open, setOpen] = useState(false)

  const handleOpen = () => {
    setOpen(true)
  }

  const handleClose = () => {
    setOpen(false)
  }

  return (
    <div>
      <PlaylistSelectionModal
        handleClose={handleClose}
        onSelect={props.onActivate}
        open={open}
      />

      <IconWithSubtitle
        title={props.playlistTitle}
        subtitle={props.playlistDescription}
        icon={'queue_music'}
        active={props.playlistActive}
        expanded={open}
        onClick={handleOpen}
      />
    </div>
  )
}
