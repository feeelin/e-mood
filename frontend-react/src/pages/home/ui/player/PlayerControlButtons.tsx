import { NextButton, PauseButton, PlayButton, PreviousButton } from '@/shared/ui'
import classes from './PlayerControlButtons.module.css'

interface Props {
  isPlaying: boolean
  setIsPlaying: (bool: boolean) => void
}

export const PlayerControlButtons = (props: Props) => {
  return (
    <div className={classes.container}>
      <PreviousButton />
      {props.isPlaying ? (
        <PauseButton setIsPlaying={props.setIsPlaying} />
      ) : (
        <PlayButton setIsPlaying={props.setIsPlaying} />
      )}
      <NextButton />
    </div>
  )
}
