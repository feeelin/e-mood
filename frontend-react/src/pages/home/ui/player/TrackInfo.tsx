import { Typography } from '@mui/material'
import classes from './TrackInfo.module.css'

interface Props {
  title: string
  performer: string
}

export const TrackInfo = (props: Props) => {
  return (
    <div className={classes.container}>
      <Typography variant={'h6'} component={'h6'}>
        {props.title}
      </Typography>
      <Typography variant={'body2'} component={'p'}>
        {props.performer}
      </Typography>
    </div>
  )
}
