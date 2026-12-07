import { useEffect, useState } from 'react'
import { NeuroSelectionButton } from './NeuroSelectionButton'
import { PlaylistSelectionButton } from './PlaylistSelectionButton'
import classes from './ModeSelection.module.css'

interface Props {
  playlistTitle: string
}

type ButtonDescription = 'Сейчас играет' | 'Выключено' | 'Скоро появится!'

export const ModeSelection = (props: Props) => {
  const [playlistActive, setPlaylistActive] = useState<boolean>(false)
  const [neuroActive, setNeuroActive] = useState<boolean>(false)
  const [playlistDescription, setPlaylistDescription] =
    useState<ButtonDescription>('Выключено')
  const [neuroDescription, setNeuroDescription] =
    useState<ButtonDescription>('Выключено')

  useEffect(() => {
    if (playlistActive) {
      setNeuroActive(false)
      setPlaylistDescription('Сейчас играет')
    } else {
      setPlaylistDescription('Выключено')
    }
  }, [playlistActive])

  useEffect(() => {
    if (neuroActive) {
      setPlaylistActive(false)
      setNeuroDescription('Сейчас играет')
    } else {
      setNeuroDescription('Скоро появится!')
    }
  }, [neuroActive])

  return (
    <div className={classes.container}>
      <div className={classes.button}>
        <PlaylistSelectionButton
          playlistTitle={props.playlistTitle}
          playlistDescription={playlistDescription}
          playlistActive={playlistActive}
          setActive={setPlaylistActive}
        />
      </div>

      <div className={classes.button}>
        <NeuroSelectionButton
          neuroSubtitle={neuroDescription}
          active={neuroActive}
          setActive={setNeuroActive}
        />
      </div>
    </div>
  )
}
