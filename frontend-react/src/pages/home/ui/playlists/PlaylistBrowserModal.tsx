import { forwardRef, Fragment } from 'react'
import type { ReactElement, ReactNode, Ref } from 'react'
import AppBar from '@mui/material/AppBar'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import IconButton from '@mui/material/IconButton'
import Slide from '@mui/material/Slide'
import Toolbar from '@mui/material/Toolbar'
import Typography from '@mui/material/Typography'
import type { TransitionProps } from '@mui/material/transitions'
import { FileUpload } from './FileUpload'

const Transition = forwardRef(function Transition(
  props: TransitionProps & {
    children: ReactElement
  },
  ref: Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />
})

interface Props {
  handleClickOpen: () => void
  handleClose: () => void
  open: boolean
  content: ReactNode
}

export const PlaylistBrowserModal = (props: Props) => {
  return (
    <Fragment>
      <Dialog
        fullScreen
        open={props.open}
        onClose={props.handleClose}
        TransitionComponent={Transition}
      >
        <AppBar sx={{ position: 'relative', backgroundColor: '#004f4e' }}>
          <Toolbar>
            <IconButton
              edge="start"
              color="inherit"
              onClick={props.handleClose}
              aria-label="close"
            ></IconButton>
            <Typography sx={{ ml: 2, flex: 1 }} variant="h6" component="div">
              Обзор плейлистов
            </Typography>

            <FileUpload />

            <Button autoFocus color="inherit" onClick={props.handleClose}>
              Закрыть
            </Button>
          </Toolbar>
        </AppBar>
        {props.content}
      </Dialog>
    </Fragment>
  )
}
