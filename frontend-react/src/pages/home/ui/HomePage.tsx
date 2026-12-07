import { useEffect, useState } from 'react'
import useSound from 'use-sound'
import { TRACK_URL } from '@/shared/config'
import { Header } from './header/Header'
import { Player } from './player/Player'
import { PlayerControl } from './player/PlayerControl'
import classes from './HomePage.module.css'

export const HomePage = () => {
  const [isPlaying, setIsPlaying] = useState(false)
  const [play, { pause, duration }] = useSound(TRACK_URL)

  useEffect(() => {
    if (isPlaying) {
      play()
    } else {
      pause()
    }
  }, [isPlaying, play, pause])

  return (
    <div className={classes.app}>
      <Header />
      <div className={classes.contentContainer}>
        <PlayerControl isPlaying={isPlaying} setIsPlaying={setIsPlaying} />
        <Player duration={duration} />
      </div>
    </div>
  )
}
