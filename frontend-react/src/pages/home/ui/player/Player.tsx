import { TrackSlider } from '@/shared/ui'
import { TrackInfo } from './TrackInfo'
import classes from './Player.module.css'

interface Props {
  duration: number | null
  currentDuration: number
}

export const Player = (props: Props) => {
  return (
    <div className={classes.container}>
      <TrackSlider
        duration={props.duration}
        currentDuration={props.currentDuration}
      />
      <TrackInfo title={'Something in the way'} performer={'Nirvana'} />
    </div>
  )
}
