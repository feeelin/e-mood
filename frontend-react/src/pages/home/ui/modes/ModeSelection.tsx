import { useState } from 'react'
import { NeuroSelectionButton } from './NeuroSelectionButton'
import { PlaylistSelectionButton } from './PlaylistSelectionButton'
import classes from './ModeSelection.module.css'

interface Props {
  playlistTitle: string
}

type ActiveMode = 'none' | 'playlist' | 'neuro'
type ButtonDescription = 'Сейчас играет' | 'Выключено' | 'Скоро появится!'

export const ModeSelection = (props: Props) => {
  const [activeMode, setActiveMode] = useState<ActiveMode>('none')

  const playlistActive = activeMode === 'playlist'
  const neuroActive = activeMode === 'neuro'

  const playlistDescription: ButtonDescription = playlistActive
    ? 'Сейчас играет'
    : 'Выключено'
  const neuroDescription: ButtonDescription = neuroActive
    ? 'Сейчас играет'
    : 'Скоро появится!'

  return (
    <div className={classes.container}>
      <div className={classes.button}>
        <PlaylistSelectionButton
          playlistTitle={props.playlistTitle}
          playlistDescription={playlistDescription}
          playlistActive={playlistActive}
          onActivate={() => setActiveMode('playlist')}
        />
      </div>

      <div className={classes.button}>
        <NeuroSelectionButton
          neuroSubtitle={neuroDescription}
          active={neuroActive}
          onActivate={() => setActiveMode('neuro')}
        />
      </div>
    </div>
  )
}
