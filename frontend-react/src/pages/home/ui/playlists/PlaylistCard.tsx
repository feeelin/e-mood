import type { KeyboardEvent } from 'react'
import Avatar from '@mui/material/Avatar'
import Icon from '@mui/material/Icon'
import Typography from '@mui/material/Typography'
import type { IPlaylist } from '@/shared/api'
import classes from './PlaylistCard.module.css'

interface Props {
  card: IPlaylist
  click: (card: IPlaylist) => void
}

export const PlaylistCard = (props: Props) => {
  const open = () => props.click(props.card)

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      open()
    }
  }

  return (
    <div
      className={classes.container}
      role={'button'}
      tabIndex={0}
      onClick={open}
      onKeyDown={handleKeyDown}
    >
      <Avatar
        alt={props.card.name}
        src={props.card.coverUrl}
        className={classes.avatar}
      />
      <div className={classes.textContainer}>
        <Typography variant={'h3'} component={'h3'}>
          {props.card.name}
        </Typography>
        <Typography variant={'body2'} component={'p'}>
          {props.card.description}
        </Typography>
      </div>
      <Icon fontSize={'large'} sx={{ fill: 'white' }}>
        play_arrow
      </Icon>
    </div>
  )
}
