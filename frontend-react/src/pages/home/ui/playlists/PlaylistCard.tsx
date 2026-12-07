import { Avatar } from '@mui/material'
import Icon from '@mui/material/Icon'
import Typography from '@mui/material/Typography'
import type { IPlaylist } from '@/shared/api'
import classes from './PlaylistCard.module.css'

interface Props {
  card: IPlaylist
  click: (card: IPlaylist) => void
}

export const PlaylistCard = (props: Props) => {
  return (
    <div className={classes.container} onClick={() => props.click(props.card)}>
      <Avatar
        alt={props.card?.name}
        src={props.card?.coverUrl}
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
