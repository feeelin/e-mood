import { Typography } from '@mui/material'
import { ModeSelection } from '../modes/ModeSelection'
import { PlayerControlButtons } from './PlayerControlButtons'
import classes from './PlayerControl.module.css'

interface Props {
  isPlaying: boolean
  setIsPlaying: (bool: boolean) => void
}

export const PlayerControl = (props: Props) => {
  return (
    <div>
      <Typography className={classes.h} variant={'h4'} component={'h4'}>
        Какой сегодня муд?
      </Typography>
      <PlayerControlButtons
        isPlaying={props.isPlaying}
        setIsPlaying={props.setIsPlaying}
      />
      <ModeSelection playlistTitle={'Rock Classic super beautiful'} />
    </div>
  )
}
