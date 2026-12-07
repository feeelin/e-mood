import Fab from '@mui/material/Fab'
import Icon from '@mui/material/Icon'
import classes from './PlayerControlButtons.module.css'

interface Props {
  isPlaying: boolean
  setIsPlaying: (bool: boolean) => void
}

export const PlayerControlButtons = (props: Props) => {
  return (
    <div className={classes.container}>
      <Fab
        aria-label={'Предыдущий трек'}
        sx={{ width: '8vh', height: '8vh' }}
      >
        <Icon fontSize={'large'}>skip_previous</Icon>
      </Fab>
      <Fab
        onClick={() => props.setIsPlaying(!props.isPlaying)}
        aria-label={props.isPlaying ? 'pause' : 'play'}
        sx={{ width: '12vh', height: '12vh' }}
      >
        <Icon fontSize={'large'}>
          {props.isPlaying ? 'pause' : 'play_arrow'}
        </Icon>
      </Fab>
      <Fab aria-label={'Следующий трек'} sx={{ width: '8vh', height: '8vh' }}>
        <Icon fontSize={'large'}>skip_next</Icon>
      </Fab>
    </div>
  )
}
