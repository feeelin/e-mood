import { useState } from 'react'
import type { ReactNode } from 'react'
import { PlaylistBrowserIcon } from '@/shared/ui'
import { PlaylistBrowserModal } from './PlaylistBrowserModal'

interface Props {
  content: ReactNode
}

export const PlaylistBrowserMenu = (props: Props) => {
  const [open, setOpen] = useState(false)

  const handleClickOpen = () => {
    setOpen(true)
  }

  const handleClose = () => {
    setOpen(false)
  }

  return (
    <div>
      <PlaylistBrowserModal
        handleClickOpen={handleClickOpen}
        handleClose={handleClose}
        open={open}
        content={props.content}
      />

      <PlaylistBrowserIcon open={handleClickOpen} />
    </div>
  )
}
