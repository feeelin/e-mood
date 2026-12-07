import { forwardRef } from 'react'
import type { ReactElement, Ref } from 'react'
import AppBar from '@mui/material/AppBar'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import Divider from '@mui/material/Divider'
import Icon from '@mui/material/Icon'
import IconButton from '@mui/material/IconButton'
import List from '@mui/material/List'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemText from '@mui/material/ListItemText'
import Slide from '@mui/material/Slide'
import Toolbar from '@mui/material/Toolbar'
import Typography from '@mui/material/Typography'
import type { TransitionProps } from '@mui/material/transitions'

const Transition = forwardRef(function Transition(
  props: TransitionProps & {
    children: ReactElement
  },
  ref: Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />
})

interface Props {
  handleClose: () => void
  onSelect: () => void
  open: boolean
}

export const PlaylistSelectionModal = (props: Props) => {
  const handleSelect = () => {
    props.onSelect()
    props.handleClose()
  }

  return (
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
          >
            <Icon>close</Icon>
          </IconButton>
          <Typography sx={{ ml: 2, flex: 1 }} variant="h6" component="div">
            Обзор плейлистов
          </Typography>
          <Button autoFocus color="inherit" onClick={props.handleClose}>
            Закрыть
          </Button>
        </Toolbar>
      </AppBar>
      <List>
        <ListItemButton onClick={handleSelect}>
          <ListItemText primary="Pop music" />
        </ListItemButton>
        <Divider />
        <ListItemButton onClick={handleSelect}>
          <ListItemText primary="Rock Classic" />
        </ListItemButton>
      </List>
    </Dialog>
  )
}
