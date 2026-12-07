import { TrackInfo } from './TrackInfo'
import { TrackSlider } from './TrackSlider'
import classes from './Player.module.css'

interface Props {
  duration: number | null
}

export const Player = (props: Props) => {
  return (
    <div className={classes.container}>
      <TrackSlider duration={props.duration} />
      <TrackInfo title={'Something in the way'} performer={'Nirvana'} />
    </div>
  )
}
