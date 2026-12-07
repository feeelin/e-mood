import { useEffect, useRef, useState } from 'react'
import useSound from 'use-sound'
import { TRACK_URL } from '@/shared/config'
import { Header } from './header/Header'
import { Player } from './player/Player'
import { PlayerControl } from './player/PlayerControl'
import classes from './HomePage.module.css'

export const HomePage = () => {
  const [currentDuration] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [play, { pause, duration }] = useSound(TRACK_URL)
  const playback = useRef({ play, pause })

  useEffect(() => {
    playback.current = { play, pause }
  })

  useEffect(() => {
    if (isPlaying) {
      playback.current.play()
    } else {
      playback.current.pause()
    }
  }, [isPlaying])

  return (
    <div className={classes.app}>
      <Header />
      <div className={classes.contentContainer}>
        <PlayerControl isPlaying={isPlaying} setIsPlaying={setIsPlaying} />
        <Player duration={duration} currentDuration={currentDuration} />
      </div>
    </div>
  )
}
