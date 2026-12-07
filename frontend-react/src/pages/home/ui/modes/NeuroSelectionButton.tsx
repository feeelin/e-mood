import { Fragment, useState } from 'react'
import { IconWithSubtitle } from '@/shared/ui'
import { NeuroSelectionModal } from './NeuroSelectionModal'

interface Props {
  neuroSubtitle: string
  active: boolean
  setActive: (bool: boolean) => void
}

export const NeuroSelectionButton = (props: Props) => {
  const [open, setOpen] = useState(false)

  const handleClickOpen = () => {
    setOpen(false)
  }

  return (
    <Fragment>
      <NeuroSelectionModal open={open} />

      <IconWithSubtitle
        title={'Нейрорежим'}
        subtitle={props.neuroSubtitle}
        icon={'smart_toy'}
        active={props.active}
        setActive={props.setActive}
        onClick={handleClickOpen}
      />
    </Fragment>
  )
}
