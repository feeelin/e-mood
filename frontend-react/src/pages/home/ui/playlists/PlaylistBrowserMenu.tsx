import { useState } from 'react'
import type { ReactNode } from 'react'
import { PlaylistBrowserIcon } from './PlaylistBrowserIcon'
import { PlaylistBrowserModal } from './PlaylistBrowserModal'

interface Props {
  content: ReactNode
}

export const PlaylistBrowserMenu = (props: Props) => {
  const [open, setOpen] = useState(false)

  const handleOpen = () => {
    setOpen(true)
  }

  const handleClose = () => {
    setOpen(false)
  }

  return (
    <div>
      <PlaylistBrowserModal
        handleClose={handleClose}
        open={open}
        content={props.content}
      />

      <PlaylistBrowserIcon open={handleOpen} />
    </div>
  )
}
