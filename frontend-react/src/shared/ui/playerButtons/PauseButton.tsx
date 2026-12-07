import Icon from '@mui/material/Icon'
import Fab from '@mui/material/Fab'

interface Props {
  setIsPlaying: (bool: boolean) => void
}

export const PauseButton = (props: Props) => {
  return (
    <Fab
      onClick={() => props.setIsPlaying(false)}
      aria-label={'play'}
      sx={{ width: '12vh', height: '12vh' }}
    >
      <Icon fontSize={'large'}>pause</Icon>
    </Fab>
  )
}
