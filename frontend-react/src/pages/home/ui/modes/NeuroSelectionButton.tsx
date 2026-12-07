import { useState } from 'react'
import { IconWithSubtitle } from './IconWithSubtitle'
import { NeuroSelectionModal } from './NeuroSelectionModal'

interface Props {
  neuroSubtitle: string
  active: boolean
  onActivate: () => void
}

export const NeuroSelectionButton = (props: Props) => {
  const [open, setOpen] = useState(false)

  const handleOpen = () => {
    setOpen(true)
  }

  const handleClose = () => {
    setOpen(false)
  }

  return (
    <>
      <NeuroSelectionModal
        handleClose={handleClose}
        onSubmit={props.onActivate}
        open={open}
      />

      <IconWithSubtitle
        title={'Нейрорежим'}
        subtitle={props.neuroSubtitle}
        icon={'smart_toy'}
        active={props.active}
        expanded={open}
        onClick={handleOpen}
      />
    </>
  )
}
